import crypto from 'node:crypto';
import { PRESET_STICKERS, createSeedDatabase } from './seed.mjs';
import {
  getRuntimeConfig,
  saveLocalEnvUpdates,
  loadDatabase,
  saveDatabase,
  maskSecret
} from './store.mjs';
import {
  searchExternalMedia,
  aiParseMediaText,
  aiBuildTasteProfile,
  aiPartyRecommend,
  aiGenerateMonthlyDigest,
  callLLM
} from './ai.mjs';

function uid(prefix) {
  return `${prefix}_${crypto.randomBytes(5).toString('hex')}`;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 8 * 1024 * 1024) {
      throw new Error('上传数据过大（请控制在 8MB 以内）');
    }
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  const raw = Buffer.concat(chunks).toString('utf-8');
  return raw ? JSON.parse(raw) : {};
}

function sanitizeUser(u) {
  if (!u) return null;
  const { pin, ...safe } = u;
  return safe;
}

function computeMonthlyStats(db, monthKey) {
  const filterByMonth = monthKey && monthKey !== 'all';
  const periodReviews = db.reviews.filter((r) => {
    if (!filterByMonth) return true;
    const ts = r.updatedAt || r.createdAt || '';
    return ts.startsWith(monthKey);
  });

  const mediaMap = new Map(db.mediaItems.map((m) => [m.id, m]));
  const userMap = new Map(db.users.map((u) => [u.id, u]));

  // 按作品聚合评价
  const byMedia = new Map();
  for (const rev of periodReviews) {
    if (!byMedia.has(rev.mediaId)) byMedia.set(rev.mediaId, []);
    byMedia.get(rev.mediaId).push(rev);
  }

  const itemSummaries = [];
  for (const [mediaId, revs] of byMedia.entries()) {
    const media = mediaMap.get(mediaId);
    if (!media) continue;
    const rated = revs.filter((r) => typeof r.rating === 'number' && r.rating > 0);
    const ratings = rated.map((r) => r.rating);
    const avgRating = ratings.length
      ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2))
      : 0;
    const maxR = ratings.length ? Math.max(...ratings) : 0;
    const minR = ratings.length ? Math.min(...ratings) : 0;
    const spread = ratings.length >= 2 ? maxR - minR : 0;
    const recommendCount = revs.filter((r) => r.attitude === 'recommend').length;
    const skipCount = revs.filter((r) => r.attitude === 'skip' || r.watchStatus === 'dropped').length;

    itemSummaries.push({
      mediaId,
      title: media.title,
      category: media.category,
      coverUrl: media.coverUrl,
      paletteIndex: media.paletteIndex || 0,
      reviewCount: revs.length,
      ratedCount: ratings.length,
      avgRating,
      spread,
      recommendCount,
      skipCount,
      reviewers: revs.map((r) => ({
        nickname: userMap.get(r.userId)?.nickname || '友邻',
        rating: r.rating,
        attitude: r.attitude,
        watchStatus: r.watchStatus
      }))
    });
  }

  // 1. 共识神作榜（综合评分与好评人数）
  const consensusTop = [...itemSummaries]
    .filter((i) => i.avgRating >= 3.8 || i.recommendCount >= 1)
    .sort((a, b) => {
      const scoreA = a.avgRating + Math.min(a.recommendCount, 4) * 0.35 - a.skipCount * 0.4;
      const scoreB = b.avgRating + Math.min(b.recommendCount, 4) * 0.35 - b.skipCount * 0.4;
      return scoreB - scoreA || b.reviewCount - a.reviewCount;
    })
    .slice(0, 5);

  // 2. 最大分歧争议榜（至少 2 人评分且存在分差）
  const controversyTop = [...itemSummaries]
    .filter((i) => i.ratedCount >= 2 && i.spread >= 1)
    .sort((a, b) => b.spread - a.spread || b.reviewCount - a.reviewCount)
    .slice(0, 3);

  // 3. 阅片/读书劳模榜
  const userCounts = new Map();
  for (const rev of periodReviews) {
    if (rev.watchStatus === 'wish') continue;
    userCounts.set(rev.userId, (userCounts.get(rev.userId) || 0) + 1);
  }
  const activeUsers = [...userCounts.entries()]
    .map(([userId, count]) => {
      const u = userMap.get(userId);
      return {
        userId,
        nickname: u?.nickname || '友邻',
        avatarColor: u?.avatarColor || '#2E6F4E',
        avatarUrl: u?.avatarUrl || '',
        count
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 4. 类别分布
  const categoryBreakdown = {};
  for (const rev of periodReviews) {
    const cat = mediaMap.get(rev.mediaId)?.category || 'other';
    categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + 1;
  }

  // 提取所有可选月份
  const availableMonths = new Set();
  const nowMonth = new Date().toISOString().slice(0, 7);
  availableMonths.add(nowMonth);
  for (const r of db.reviews) {
    const m = (r.updatedAt || r.createdAt || '').slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(m)) availableMonths.add(m);
  }

  return {
    month: monthKey || 'all',
    totalActivities: periodReviews.length,
    consensusTop,
    controversyTop,
    activeUsers,
    categoryBreakdown,
    availableMonths: [...availableMonths].sort().reverse(),
    digestComment: db.monthlyDigests?.[monthKey || 'all'] || null
  };
}

export async function handleApiRequest(req, res) {
  try {
    const parsedUrl = new URL(req.url, 'http://localhost');
    const pathname = parsedUrl.pathname;
    const method = req.method.toUpperCase();
    const cfg = getRuntimeConfig();

    // 0. 自动保活心跳接口（供 Vercel Cron 每 3 天定时调用，防止免费版 Supabase 闲置 7 天自动休眠）
    if (method === 'GET' && pathname === '/api/ping') {
      const { storageMode } = await loadDatabase();
      return sendJson(res, 200, { ok: true, alive: true, storageMode, ts: new Date().toISOString() });
    }

    // 1. 初始化全量拉取
    if (method === 'GET' && pathname === '/api/bootstrap') {
      const { db, storageMode } = await loadDatabase();
      return sendJson(res, 200, {
        ok: true,
        storageMode,
        config: {
          clubName: db.meta.clubName,
          clubSubtitle: db.meta.clubSubtitle,
          isDemoSeeded: Boolean(db.meta.isDemoSeeded),
          hasAiKey: Boolean(cfg.aiApiKey),
          aiBaseUrl: cfg.aiBaseUrl,
          aiModel: cfg.aiModel,
          maskedAiKey: maskSecret(cfg.aiApiKey),
          hasTmdbKey: Boolean(cfg.tmdbApiKey),
          maskedTmdbKey: maskSecret(cfg.tmdbApiKey),
          hasSupabase: Boolean(cfg.supabaseUrl && cfg.supabaseServiceKey),
          supabaseUrl: cfg.supabaseUrl
        },
        presetStickers: PRESET_STICKERS,
        users: db.users.map(sanitizeUser),
        customStickers: db.customStickers,
        mediaItems: db.mediaItems,
        reviews: db.reviews,
        reactions: db.reactions,
        recommendations: db.recommendations,
        tasteProfiles: db.tasteProfiles,
        monthlyDigests: db.monthlyDigests
      });
    }

    // 2. 注册新友邻账号（校验邀请码）
    if (method === 'POST' && pathname === '/api/auth/register') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      const nickname = String(body.nickname || '').trim();
      const pin = String(body.pin || '').trim();
      const inviteCode = String(body.inviteCode || '').trim();

      if (!nickname || nickname.length > 20) {
        return sendJson(res, 400, { ok: false, error: '请输入 1～20 字的昵称' });
      }
      if (!pin || pin.length < 4) {
        return sendJson(res, 400, { ok: false, error: '请设置至少 4 位数字或字母的登录口令' });
      }
      const expectedInvite = String(db.meta.inviteCode || cfg.inviteCode || 'FRIENDS').trim();
      if (expectedInvite && inviteCode.toLowerCase() !== expectedInvite.toLowerCase()) {
        return sendJson(res, 403, { ok: false, error: '圈子邀请码不正确，请向馆主确认哦' });
      }
      if (db.users.some((u) => u.nickname.toLowerCase() === nickname.toLowerCase())) {
        return sendJson(res, 409, { ok: false, error: '这个昵称已经被圈内朋友用啦，换一个或直接登录吧' });
      }

      const palette = ['#2E6F4E', '#C26D53', '#4A6B82', '#8C6239', '#6C5B7B', '#3D7A74'];
      const newUser = {
        id: uid('u'),
        nickname,
        pin,
        avatarUrl: String(body.avatarUrl || ''),
        avatarColor: body.avatarColor || palette[db.users.length % palette.length],
        bio: String(body.bio || '').trim().slice(0, 60),
        isAdmin: db.users.length === 0,
        createdAt: new Date().toISOString()
      };
      db.users.push(newUser);
      await saveDatabase(db);
      return sendJson(res, 200, { ok: true, user: sanitizeUser(newUser) });
    }

    // 3. 登录或演示态快速切换角色
    if (method === 'POST' && pathname === '/api/auth/login') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();

      if (body.demoSwitchUserId && db.meta.isDemoSeeded) {
        const target = db.users.find((u) => u.id === body.demoSwitchUserId);
        if (target) return sendJson(res, 200, { ok: true, user: sanitizeUser(target) });
      }

      const nickname = String(body.nickname || '').trim().toLowerCase();
      const pin = String(body.pin || '').trim();
      const found = db.users.find((u) => u.nickname.toLowerCase() === nickname);
      if (!found || found.pin !== pin) {
        return sendJson(res, 401, { ok: false, error: '昵称或登录口令不正确' });
      }
      return sendJson(res, 200, { ok: true, user: sanitizeUser(found) });
    }

    // 4. 修改个人头像、昵称与签名
    if (method === 'POST' && pathname === '/api/profile/update') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      const user = db.users.find((u) => u.id === body.userId);
      if (!user) return sendJson(res, 404, { ok: false, error: '未找到该用户' });

      if (body.nickname) {
        const nn = String(body.nickname).trim();
        const dup = db.users.find((u) => u.id !== user.id && u.nickname.toLowerCase() === nn.toLowerCase());
        if (dup) return sendJson(res, 409, { ok: false, error: '该昵称已被占用' });
        user.nickname = nn;
      }
      if (body.bio !== undefined) user.bio = String(body.bio).trim().slice(0, 80);
      if (body.avatarColor) user.avatarColor = String(body.avatarColor);
      if (body.avatarUrl !== undefined) user.avatarUrl = String(body.avatarUrl);

      await saveDatabase(db);
      return sendJson(res, 200, { ok: true, user: sanitizeUser(user) });
    }

    // 5. 在线公开库 + 圈内已有作品联合秒搜
    if (method === 'GET' && pathname === '/api/media/search') {
      const q = parsedUrl.searchParams.get('q') || '';
      const category = parsedUrl.searchParams.get('category') || 'all';
      const { db } = await loadDatabase();
      const results = await searchExternalMedia(q, category, cfg, db.mediaItems);
      return sendJson(res, 200, { ok: true, results });
    }

    // 6. AI 智能解析网文文案 / 杂乱简介
    if (method === 'POST' && pathname === '/api/ai/parse') {
      const body = await readJsonBody(req);
      const parsed = await aiParseMediaText(body.text, body.category, cfg);
      return sendJson(res, 200, { ok: true, parsed });
    }

    // 7. 发布或更新作品评价（自动归并同作品 + 自动回执安利箱 + 同步发送 @好友投喂）
    if (method === 'POST' && pathname === '/api/reviews/upsert') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      const user = db.users.find((u) => u.id === body.userId);
      if (!user) return sendJson(res, 401, { ok: false, error: '请先登录你的友邻账号' });

      const mediaInput = body.media || {};
      const cleanTitle = String(mediaInput.title || '').replace(/^[《「]|[》」]$/g, '').trim();
      if (!cleanTitle) {
        return sendJson(res, 400, { ok: false, error: '请填写作品名称' });
      }
      const category = mediaInput.category || 'movie';

      // 查找是否已有同一作品（按 id -> externalId -> 同类别同名归并）
      let mediaItem = null;
      let mergedExisting = false;
      if (mediaInput.id) {
        mediaItem = db.mediaItems.find((m) => m.id === mediaInput.id) || null;
      }
      if (!mediaItem && mediaInput.externalSource && mediaInput.externalId && mediaInput.externalSource !== 'manual') {
        mediaItem = db.mediaItems.find(
          (m) => m.externalSource === mediaInput.externalSource && m.externalId === mediaInput.externalId
        ) || null;
      }
      if (!mediaItem) {
        mediaItem = db.mediaItems.find(
          (m) => m.category === category && m.title.trim().toLowerCase() === cleanTitle.toLowerCase()
        ) || null;
      }

      const genres = Array.isArray(mediaInput.genres)
        ? mediaInput.genres.map((g) => String(g).trim()).filter(Boolean).slice(0, 6)
        : String(mediaInput.genres || '')
            .split(/[,，、/\s]+/)
            .map((g) => g.trim())
            .filter(Boolean)
            .slice(0, 6);

      if (mediaItem) {
        mergedExisting = true;
        // 补充此前缺失的封面或元数据
        if (!mediaItem.coverUrl && mediaInput.coverUrl) mediaItem.coverUrl = mediaInput.coverUrl;
        if ((!mediaItem.genres || mediaItem.genres.length === 0) && genres.length > 0) mediaItem.genres = genres;
        if (!mediaItem.regionLanguage && mediaInput.regionLanguage) mediaItem.regionLanguage = mediaInput.regionLanguage;
        if (!mediaItem.creator && mediaInput.creator) mediaItem.creator = mediaInput.creator;
        if (!mediaItem.summary && mediaInput.summary) mediaItem.summary = mediaInput.summary;
        if (!mediaItem.releaseYear && mediaInput.releaseYear) mediaItem.releaseYear = Number(mediaInput.releaseYear) || null;
      } else {
        mediaItem = {
          id: uid('m'),
          category,
          title: cleanTitle,
          coverUrl: String(mediaInput.coverUrl || ''),
          paletteIndex: db.mediaItems.length % 6,
          genres,
          regionLanguage: String(mediaInput.regionLanguage || '').trim(),
          releaseYear: Number(mediaInput.releaseYear) || null,
          creator: String(mediaInput.creator || '').trim(),
          summary: String(mediaInput.summary || '').trim(),
          externalSource: mediaInput.externalSource || 'manual',
          externalId: mediaInput.externalId || '',
          createdBy: user.id,
          createdAt: new Date().toISOString()
        };
        db.mediaItems.unshift(mediaItem);
      }

      // 创建或更新该用户在此作品下的评价
      const revInput = body.review || {};
      const nowIso = new Date().toISOString();
      let review = db.reviews.find((r) => r.userId === user.id && r.mediaId === mediaItem.id);
      const watchStatus = ['wish', 'doing', 'done', 'dropped'].includes(revInput.watchStatus)
        ? revInput.watchStatus
        : 'done';
      const attitude = ['recommend', 'okay', 'skip'].includes(revInput.attitude)
        ? revInput.attitude
        : (watchStatus === 'wish' ? null : 'recommend');
      const rating = revInput.rating ? Math.min(5, Math.max(1, Number(revInput.rating))) : null;

      if (review) {
        review.watchStatus = watchStatus;
        review.attitude = attitude;
        review.rating = rating;
        review.content = String(revInput.content || '').trim();
        if (Array.isArray(revInput.imageUrls)) review.imageUrls = revInput.imageUrls.slice(0, 4);
        review.isSpoiler = Boolean(revInput.isSpoiler);
        review.updatedAt = nowIso;
      } else {
        review = {
          id: uid('rev'),
          userId: user.id,
          mediaId: mediaItem.id,
          watchStatus,
          attitude,
          rating,
          content: String(revInput.content || '').trim(),
          imageUrls: Array.isArray(revInput.imageUrls) ? revInput.imageUrls.slice(0, 4) : [],
          isSpoiler: Boolean(revInput.isSpoiler),
          createdAt: nowIso,
          updatedAt: nowIso
        };
        db.reviews.unshift(review);
      }

      // 联动待吃安利箱：如果有人投喂过这部作品给当前用户，自动更新回执状态
      for (const rec of db.recommendations) {
        if (rec.toUserId === user.id && rec.mediaId === mediaItem.id) {
          if (watchStatus === 'done' || watchStatus === 'dropped') {
            rec.status = 'reviewed';
          } else if (rec.status === 'pending') {
            rec.status = 'accepted';
          }
        }
      }

      // 处理发布时勾选的 @好友 投喂
      const mentionUserIds = Array.isArray(body.mentionUserIds) ? body.mentionUserIds : [];
      const mentionNote = String(body.mentionNote || '').trim() || String(revInput.content || '').slice(0, 80);
      for (const toId of mentionUserIds) {
        if (!toId || toId === user.id) continue;
        const existingRec = db.recommendations.find(
          (r) => r.mediaId === mediaItem.id && r.fromUserId === user.id && r.toUserId === toId
        );
        if (existingRec) {
          existingRec.note = mentionNote || existingRec.note;
          existingRec.createdAt = nowIso;
        } else {
          db.recommendations.unshift({
            id: uid('rec'),
            mediaId: mediaItem.id,
            fromUserId: user.id,
            toUserId: toId,
            note: mentionNote || `觉得你会喜欢这部《${mediaItem.title}》，投喂给你！`,
            status: 'pending',
            createdAt: nowIso
          });
        }
      }

      await saveDatabase(db);
      return sendJson(res, 200, { ok: true, mediaItem, review, mergedExisting });
    }

    // 8. 删除自己的评价
    if (method === 'POST' && pathname === '/api/reviews/delete') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      const caller = db.users.find((u) => u.id === body.userId);
      const idx = db.reviews.findIndex((r) => r.id === body.reviewId);
      if (idx === -1) return sendJson(res, 404, { ok: false, error: '评价不存在' });
      if (db.reviews[idx].userId !== body.userId && !caller?.isAdmin) {
        return sendJson(res, 403, { ok: false, error: '只能删除自己的评价哦' });
      }
      const removed = db.reviews.splice(idx, 1)[0];
      db.reactions = db.reactions.filter((rx) => rx.reviewId !== removed.id);
      await saveDatabase(db);
      return sendJson(res, 200, { ok: true });
    }

    // 9. 表情包贴纸盖章 / 跟评互动
    if (method === 'POST' && pathname === '/api/reactions/toggle') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      if (!db.users.some((u) => u.id === body.userId)) {
        return sendJson(res, 401, { ok: false, error: '请先登录' });
      }
      const review = db.reviews.find((r) => r.id === body.reviewId);
      if (!review) return sendJson(res, 404, { ok: false, error: '未找到对应评价' });

      const reactionType = body.reactionType || 'preset';
      if (reactionType === 'comment') {
        const text = String(body.commentText || '').trim();
        if (!text) return sendJson(res, 400, { ok: false, error: '评论内容不能为空' });
        const item = {
          id: uid('rx'),
          reviewId: review.id,
          userId: body.userId,
          reactionType: 'comment',
          codeOrStickerId: '',
          commentText: text.slice(0, 240),
          createdAt: new Date().toISOString()
        };
        db.reactions.push(item);
        await saveDatabase(db);
        return sendJson(res, 200, { ok: true, action: 'added', reaction: item });
      }

      // 预设贴纸或自定义表情包：若同人已贴过同一枚则取消，否则贴上
      const code = String(body.codeOrStickerId || '');
      const existIdx = db.reactions.findIndex(
        (rx) =>
          rx.reviewId === review.id &&
          rx.userId === body.userId &&
          rx.reactionType === reactionType &&
          rx.codeOrStickerId === code
      );
      if (existIdx !== -1) {
        const removed = db.reactions.splice(existIdx, 1)[0];
        await saveDatabase(db);
        return sendJson(res, 200, { ok: true, action: 'removed', removedId: removed.id });
      }

      const item = {
        id: uid('rx'),
        reviewId: review.id,
        userId: body.userId,
        reactionType,
        codeOrStickerId: code,
        commentText: '',
        createdAt: new Date().toISOString()
      };
      db.reactions.push(item);
      await saveDatabase(db);
      return sendJson(res, 200, { ok: true, action: 'added', reaction: item });
    }

    // 10. 上传圈内专属自定义表情包
    if (method === 'POST' && pathname === '/api/stickers/create') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      const name = String(body.name || '').trim().slice(0, 12);
      const imageUrl = String(body.imageUrl || '');
      if (!name || !imageUrl) {
        return sendJson(res, 400, { ok: false, error: '请填写表情包名称并选择图片' });
      }
      const sticker = {
        id: uid('stk'),
        name,
        imageUrl,
        uploadedBy: body.userId || '',
        createdAt: new Date().toISOString()
      };
      db.customStickers.unshift(sticker);
      await saveDatabase(db);
      return sendJson(res, 200, { ok: true, sticker });
    }

    // 11. 单独从作品详情页 @好友 投喂安利
    if (method === 'POST' && pathname === '/api/recommendations/send') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      const media = db.mediaItems.find((m) => m.id === body.mediaId);
      if (!media) return sendJson(res, 404, { ok: false, error: '作品不存在' });

      const toIds = Array.isArray(body.toUserIds) ? body.toUserIds : [];
      const note = String(body.note || '').trim() || `强烈安利《${media.title}》给你！`;
      let count = 0;
      for (const toId of toIds) {
        if (!toId || toId === body.fromUserId) continue;
        const exist = db.recommendations.find(
          (r) => r.mediaId === media.id && r.fromUserId === body.fromUserId && r.toUserId === toId
        );
        if (exist) {
          exist.note = note;
          exist.createdAt = new Date().toISOString();
        } else {
          db.recommendations.unshift({
            id: uid('rec'),
            mediaId: media.id,
            fromUserId: body.fromUserId,
            toUserId: toId,
            note,
            status: 'pending',
            createdAt: new Date().toISOString()
          });
        }
        count++;
      }
      await saveDatabase(db);
      return sendJson(res, 200, { ok: true, count });
    }

    // 12. 在「待吃安利箱」里点“收下想看”
    if (method === 'POST' && pathname === '/api/recommendations/accept') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      const rec = db.recommendations.find((r) => r.id === body.recommendationId);
      if (!rec) return sendJson(res, 404, { ok: false, error: '未找到该安利记录' });

      rec.status = 'accepted';
      // 若该用户尚未记录此作品，自动加入 TA 的「想看」清单
      const hasRev = db.reviews.find((r) => r.userId === rec.toUserId && r.mediaId === rec.mediaId);
      if (!hasRev) {
        const now = new Date().toISOString();
        db.reviews.unshift({
          id: uid('rev'),
          userId: rec.toUserId,
          mediaId: rec.mediaId,
          watchStatus: 'wish',
          attitude: null,
          rating: null,
          content: '来自友邻投喂安利，先码住想看！',
          imageUrls: [],
          isSpoiler: false,
          createdAt: now,
          updatedAt: now
        });
      }
      await saveDatabase(db);
      return sendJson(res, 200, { ok: true });
    }

    // 13. 获取每月榜单数据
    if (method === 'GET' && pathname === '/api/monthly') {
      const month = parsedUrl.searchParams.get('month') || new Date().toISOString().slice(0, 7);
      const { db } = await loadDatabase();
      const stats = computeMonthlyStats(db, month);
      return sendJson(res, 200, { ok: true, stats });
    }

    // 14. 生成或刷新月度 AI 圈子观察语
    if (method === 'POST' && pathname === '/api/ai/monthly-digest') {
      const body = await readJsonBody(req);
      const month = body.month || new Date().toISOString().slice(0, 7);
      const { db } = await loadDatabase();
      const stats = computeMonthlyStats(db, month);
      const digest = await aiGenerateMonthlyDigest(month === 'all' ? '全时段总榜' : month, stats, cfg);
      db.monthlyDigests[month] = {
        text: digest.text,
        source: digest.source,
        updatedAt: new Date().toISOString()
      };
      await saveDatabase(db);
      return sendJson(res, 200, { ok: true, digest: db.monthlyDigests[month] });
    }

    // 15. AI 个人口味画像与相似推荐（内置缓存防刷额度）
    if (method === 'POST' && pathname === '/api/ai/taste') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      const user = db.users.find((u) => u.id === body.userId);
      if (!user) return sendJson(res, 404, { ok: false, error: '用户不存在' });

      const userReviews = db.reviews.filter((r) => r.userId === user.id);
      const cached = db.tasteProfiles[user.id];
      if (
        cached &&
        !body.force &&
        Math.abs(userReviews.length - (cached.lastReviewCount || 0)) < 3
      ) {
        return sendJson(res, 200, { ok: true, profile: cached, cached: true });
      }

      const mediaMap = new Map(db.mediaItems.map((m) => [m.id, m]));
      const profile = await aiBuildTasteProfile(user, userReviews, mediaMap, cfg);
      db.tasteProfiles[user.id] = profile;
      await saveDatabase(db);
      return sendJson(res, 200, { ok: true, profile, cached: false });
    }

    // 16. AI 聚会多人选片最大公约数
    if (method === 'POST' && pathname === '/api/ai/party') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      const selectedUsers = db.users.filter((u) => (body.userIds || []).includes(u.id));
      if (selectedUsers.length < 2) {
        return sendJson(res, 400, { ok: false, error: '请至少勾选 2 位在场好友哦' });
      }
      const mediaMap = new Map(db.mediaItems.map((m) => [m.id, m]));
      const result = await aiPartyRecommend(selectedUsers, db.reviews, mediaMap, body.sceneNote, cfg);
      return sendJson(res, 200, { ok: true, result });
    }

    // 17. 馆主后台配置（保存圈子名、邀请码、AI API Key、TMDB Key、Supabase 配置）
    if (method === 'POST' && pathname === '/api/admin/settings') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();

      if (body.clubName) db.meta.clubName = String(body.clubName).trim().slice(0, 24);
      if (body.clubSubtitle !== undefined) db.meta.clubSubtitle = String(body.clubSubtitle).trim().slice(0, 50);
      if (body.inviteCode) db.meta.inviteCode = String(body.inviteCode).trim();

      const envUpdates = {
        CLUB_NAME: db.meta.clubName,
        INVITE_CODE: db.meta.inviteCode
      };
      if (body.aiBaseUrl) envUpdates.AI_BASE_URL = String(body.aiBaseUrl).trim().replace(/\/+$/, '');
      if (body.aiModel) envUpdates.AI_MODEL = String(body.aiModel).trim();
      if (body.aiApiKey && !String(body.aiApiKey).includes('****')) {
        envUpdates.AI_API_KEY = String(body.aiApiKey).trim();
      }
      if (body.clearAiKey) envUpdates.AI_API_KEY = '';

      if (body.tmdbApiKey && !String(body.tmdbApiKey).includes('****')) {
        envUpdates.TMDB_API_KEY = String(body.tmdbApiKey).trim();
      }
      if (body.supabaseUrl !== undefined) {
        envUpdates.SUPABASE_URL = String(body.supabaseUrl).trim().replace(/\/+$/, '');
      }
      if (body.supabaseServiceKey && !String(body.supabaseServiceKey).includes('****')) {
        envUpdates.SUPABASE_SERVICE_KEY = String(body.supabaseServiceKey).trim();
      }

      const saveRes = saveLocalEnvUpdates(envUpdates);
      await saveDatabase(db);
      return sendJson(res, 200, {
        ok: true,
        persistedToFile: saveRes.persistedToFile,
        message: saveRes.persistedToFile
          ? '配置已安全保存至本地服务端 .env.local'
          : '已在当前实例生效（线上正式部署请在 Vercel Environment Variables 中配置以永久生效）'
      });
    }

    // 18. 测试 AI API 连通性
    if (method === 'POST' && pathname === '/api/admin/test-ai') {
      const body = await readJsonBody(req);
      const testCfg = {
        ...cfg,
        aiBaseUrl: (body.aiBaseUrl || cfg.aiBaseUrl).replace(/\/+$/, ''),
        aiModel: body.aiModel || cfg.aiModel,
        aiApiKey:
          body.aiApiKey && !String(body.aiApiKey).includes('****')
            ? String(body.aiApiKey).trim()
            : cfg.aiApiKey
      };
      if (!testCfg.aiApiKey) {
        return sendJson(res, 400, { ok: false, error: '请先填入你的 AI API Key' });
      }
      const reply = await callLLM(
        [{ role: 'user', content: '你好！请仅回复“AI连接成功”六个字。' }],
        testCfg,
        0.1
      );
      return sendJson(res, 200, { ok: true, reply });
    }

    // 19. 一键清空演示数据（保留或创建馆主账号，开启正式朋友圈）
    if (method === 'POST' && pathname === '/api/admin/reset-demo') {
      const body = await readJsonBody(req);
      const { db } = await loadDatabase();
      if (body.mode === 'restore_seed') {
        const seeded = createSeedDatabase();
        seeded.meta.clubName = db.meta.clubName;
        seeded.meta.inviteCode = db.meta.inviteCode;
        await saveDatabase(seeded);
        return sendJson(res, 200, { ok: true, message: '已恢复初始演示示例数据' });
      }

      const adminNickname = String(body.adminNickname || '馆主').trim();
      const adminPin = String(body.adminPin || '1234').trim();
      const cleanDb = {
        meta: {
          clubName: db.meta.clubName || '友邻小馆',
          clubSubtitle: db.meta.clubSubtitle || '只属于我们几个人的书影音播客小角落',
          inviteCode: db.meta.inviteCode || 'FRIENDS',
          isDemoSeeded: false,
          createdAt: new Date().toISOString()
        },
        users: [
          {
            id: uid('u'),
            nickname: adminNickname,
            pin: adminPin,
            avatarUrl: '',
            avatarColor: '#2E6F4E',
            bio: '小馆创始人 · 欢迎大家来投喂好作品',
            isAdmin: true,
            createdAt: new Date().toISOString()
          }
        ],
        customStickers: [],
        mediaItems: [],
        reviews: [],
        reactions: [],
        recommendations: [],
        tasteProfiles: {},
        monthlyDigests: {}
      };
      await saveDatabase(cleanDb);
      return sendJson(res, 200, {
        ok: true,
        adminUser: sanitizeUser(cleanDb.users[0]),
        message: '已清空演示数据，你的专属正式朋友圈已就绪！'
      });
    }

    return sendJson(res, 404, { ok: false, error: `未知接口: ${method} ${pathname}` });
  } catch (err) {
    console.error('[API Error]', err);
    return sendJson(res, 500, { ok: false, error: err.message || '服务器内部错误' });
  }
}
