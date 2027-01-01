import { PRESET_STICKERS, createSeedDatabase } from './seed.mjs';
import {
  fetchFromWebPageUrl,
  searchExternalMedia,
  aiParseMediaText,
  aiBuildTasteProfile,
  aiPartyRecommend,
  aiGenerateMonthlyDigest,
  callLLM
} from './ai.mjs';
import {
  MAX_SINGLE_FILE_BYTES,
  MAX_TOTAL_STORAGE_BYTES,
  validateUploadFileMeta,
  uploadImageToSupabaseBucket,
  uploadToSupabaseStorage,
  signSupabaseDownloadUrl,
  deleteFromSupabaseStorage,
  detectNetdiskPlatform
} from './storage_files.mjs';
import { upsertNotification, notifyInlineMentions, sendPushPlusCard } from './notifications.mjs';

let memoryFallbackDb = null;

function uid(prefix) {
  const raw = crypto.randomUUID().replace(/-/g, '').slice(0, 10);
  return `${prefix}_${raw}`;
}

function normalizeHalfStar(val) {
  const num = Number(val);
  if (!Number.isFinite(num) || num <= 0) return null;
  const snapped = Math.round(num * 2) / 2;
  return Math.min(5, Math.max(0.5, snapped));
}

function normalizePlatforms(raw) {
  const list = Array.isArray(raw) ? raw : String(raw || '').split(/[,，、/]+/);
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const clean = String(item || '').trim().slice(0, 24);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= 8) break;
    }
  }
  return out;
}

function jsonResp(statusCode, payload) {
  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function maskSecret(secret) {
  if (!secret) return '';
  if (secret.length <= 8) return '****';
  return `${secret.slice(0, 4)}****${secret.slice(-4)}`;
}

function sanitizeUser(u) {
  if (!u) return null;
  const { pin, wxPushToken, ...safe } = u;
  return { ...safe, hasWxPush: Boolean(wxPushToken) };
}

function sanitizeResources(resources, isLoggedMember) {
  return (resources || []).map((r) => {
    if (!isLoggedMember) {
      return {
        id: r.id,
        mediaId: r.mediaId,
        userId: r.userId,
        kind: r.kind,
        platform: r.platform || (r.kind === 'file' ? (r.ext || 'FILE').toUpperCase() : '网盘链接'),
        locked: true,
        createdAt: r.createdAt
      };
    }
    const { storagePath, ...safe } = r;
    return { ...safe, locked: false };
  });
}

function getEnvConfig(env = {}, dbSecrets = {}) {
  const pick = (envKey, secretKey, fallback = '') =>
    (dbSecrets && dbSecrets[secretKey]) || (env && env[envKey]) || fallback;

  return {
    clubName: pick('CLUB_NAME', 'clubName', '友邻小馆'),
    inviteCode: pick('INVITE_CODE', 'inviteCode', 'FRIENDS'),
    aiBaseUrl: String(pick('AI_BASE_URL', 'aiBaseUrl', 'https://api.deepseek.com/v1')).replace(/\/+$/, ''),
    aiApiKey: String(pick('AI_API_KEY', 'aiApiKey', '')),
    aiModel: String(pick('AI_MODEL', 'aiModel', 'deepseek-chat')),
    tmdbApiKey: String(pick('TMDB_API_KEY', 'tmdbApiKey', '')),
    supabaseUrl: String((env && env.SUPABASE_URL) || (dbSecrets && dbSecrets.supabaseUrl) || '').replace(/\/+$/, ''),
    supabaseServiceKey: String((env && env.SUPABASE_SERVICE_KEY) || (dbSecrets && dbSecrets.supabaseServiceKey) || '')
  };
}

function normalizeDb(db, env = {}) {
  db.meta = db.meta || {};
  db.meta.clubName = db.meta.clubName || env.CLUB_NAME || '友邻小馆';
  db.meta.clubSubtitle = db.meta.clubSubtitle || '只属于我们几个人的书影音播客小角落';
  db.meta.inviteCode = db.meta.inviteCode || env.INVITE_CODE || 'FRIENDS';
  db._secrets = db._secrets && typeof db._secrets === 'object' ? db._secrets : {};
  db.users = Array.isArray(db.users) ? db.users : [];
  // 确保至少第一位创始用户拥有馆主权限
  if (db.users.length > 0 && !db.users.some((u) => u.isAdmin)) {
    db.users[0].isAdmin = true;
  }
  db.customStickers = Array.isArray(db.customStickers) ? db.customStickers : [];
  db.mediaItems = Array.isArray(db.mediaItems) ? db.mediaItems : [];
  db.reviews = Array.isArray(db.reviews) ? db.reviews : [];
  db.reactions = Array.isArray(db.reactions) ? db.reactions : [];
  db.recommendations = Array.isArray(db.recommendations) ? db.recommendations : [];
  db.notifications = Array.isArray(db.notifications) ? db.notifications : [];
  db.resources = Array.isArray(db.resources) ? db.resources : [];
  db.tasteProfiles = db.tasteProfiles && typeof db.tasteProfiles === 'object' ? db.tasteProfiles : {};
  db.monthlyDigests = db.monthlyDigests && typeof db.monthlyDigests === 'object' ? db.monthlyDigests : {};
  return db;
}

function cleanSupabaseUrl(raw) {
  let s = String(raw || '').trim();
  const idx = s.indexOf('https://');
  if (idx > 0) s = s.slice(idx);
  return s.replace(/\/+$/, '');
}

function cleanSupabaseKey(raw) {
  let s = String(raw || '').trim();
  const eq = s.indexOf('=');
  if (eq > 0 && /^[A-Z0-9_]+$/i.test(s.slice(0, eq).trim())) {
    s = s.slice(eq + 1).trim();
  }
  return s;
}

function buildSupabaseHeaders(supabaseKey, extra = {}) {
  const headers = { apikey: supabaseKey, ...extra };
  if (supabaseKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }
  return headers;
}

function resolveEnvSupabase(env = {}, dbSecrets = {}) {
  const sbUrl = cleanSupabaseUrl(env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || dbSecrets?.supabaseUrl || '');
  const sbKey = cleanSupabaseKey(
    env.SUPABASE_SERVICE_KEY ||
      env.SUPABASE_SECRET_KEY ||
      env.SUPABASE_KEY ||
      env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      dbSecrets?.supabaseServiceKey ||
      ''
  );
  return { sbUrl, sbKey };
}

async function supabaseGet(supabaseUrl, supabaseKey) {
  const url = `${supabaseUrl}/rest/v1/club_kv_store?key=eq.main_state&select=value`;
  const resp = await fetch(url, {
    headers: buildSupabaseHeaders(supabaseKey, { Accept: 'application/json' })
  });
  if (!resp.ok) {
    const t = await resp.text();
    throw new Error(`Supabase 读取失败 (${resp.status}): ${t.slice(0, 160)}`);
  }
  const rows = await resp.json();
  return Array.isArray(rows) && rows.length > 0 ? rows[0].value : null;
}

async function supabaseSave(supabaseUrl, supabaseKey, state) {
  const url = `${supabaseUrl}/rest/v1/club_kv_store`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: buildSupabaseHeaders(supabaseKey, {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates'
    }),
    body: JSON.stringify({
      key: 'main_state',
      value: state,
      updated_at: new Date().toISOString()
    })
  });
  if (!resp.ok) {
    const t = await resp.text();
    throw new Error(`Supabase 写入失败 (${resp.status}): ${t.slice(0, 160)}`);
  }
}

async function loadEdgeDb(env = {}) {
  const { sbUrl, sbKey } = resolveEnvSupabase(env);
  if (sbUrl && sbKey) {
    let state = await supabaseGet(sbUrl, sbKey);
    if (!state) {
      state = createSeedDatabase();
      if (env.CLUB_NAME) state.meta.clubName = env.CLUB_NAME;
      if (env.INVITE_CODE) state.meta.inviteCode = env.INVITE_CODE;
      await supabaseSave(sbUrl, sbKey, state);
    }
    return { db: normalizeDb(state, env), storageMode: 'supabase' };
  }

  if (!memoryFallbackDb) {
    memoryFallbackDb = createSeedDatabase();
    if (env.CLUB_NAME) memoryFallbackDb.meta.clubName = env.CLUB_NAME;
    if (env.INVITE_CODE) memoryFallbackDb.meta.inviteCode = env.INVITE_CODE;
  }
  return { db: normalizeDb(memoryFallbackDb, env), storageMode: 'edge_memory' };
}

async function saveEdgeDb(db, env = {}) {
  const { sbUrl, sbKey } = resolveEnvSupabase(env, db._secrets);
  if (sbUrl && sbKey) {
    await supabaseSave(sbUrl, sbKey, db);
    return 'supabase';
  }
  memoryFallbackDb = db;
  return 'edge_memory';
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

  const consensusTop = [...itemSummaries]
    .filter((i) => i.avgRating >= 3.8 || i.recommendCount >= 1)
    .sort((a, b) => {
      const scoreA = a.avgRating + Math.min(a.recommendCount, 4) * 0.35 - a.skipCount * 0.4;
      const scoreB = b.avgRating + Math.min(b.recommendCount, 4) * 0.35 - b.skipCount * 0.4;
      return scoreB - scoreA || b.reviewCount - a.reviewCount;
    })
    .slice(0, 5);

  const controversyTop = [...itemSummaries]
    .filter((i) => i.ratedCount >= 2 && i.spread >= 1)
    .sort((a, b) => b.spread - a.spread || b.reviewCount - a.reviewCount)
    .slice(0, 3);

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

  const categoryBreakdown = {};
  for (const rev of periodReviews) {
    const cat = mediaMap.get(rev.mediaId)?.category || 'other';
    categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + 1;
  }

  const availableMonths = new Set([new Date().toISOString().slice(0, 7)]);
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

export async function handleEdgeApiRequest(request, env = {}) {
  try {
    const parsedUrl = new URL(request.url);
    const pathname = parsedUrl.pathname;
    const method = request.method.toUpperCase();
    const originUrl =
      parsedUrl.origin && !parsedUrl.origin.includes('localhost') && !parsedUrl.origin.includes('127.0.0.1')
        ? parsedUrl.origin
        : 'https://ourfriends.top';

    if (method === 'GET' && pathname === '/api/ping') {
      const { storageMode } = await loadEdgeDb(env);
      return jsonResp(200, { ok: true, alive: true, storageMode, ts: new Date().toISOString() });
    }

    const { db, storageMode } = await loadEdgeDb(env);
    const cfg = getEnvConfig(env, db._secrets);
    const { sbUrl, sbKey } = resolveEnvSupabase(env, db._secrets);

    // 1. 初始化拉取（根据当前登录身份决定是否下发馆主配置与网盘资源详情）
    if (method === 'GET' && pathname === '/api/bootstrap') {
      const viewerId = parsedUrl.searchParams.get('userId') || '';
      const viewer = db.users.find((u) => u.id === viewerId) || null;
      const canManage = Boolean(db.meta.isDemoSeeded || viewer?.isAdmin);
      const totalFileBytes = db.resources.reduce((s, r) => s + (Number(r.sizeBytes) || 0), 0);

      return jsonResp(200, {
        ok: true,
        storageMode,
        config: {
          clubName: db.meta.clubName,
          clubSubtitle: db.meta.clubSubtitle,
          isDemoSeeded: Boolean(db.meta.isDemoSeeded),
          hasAiKey: Boolean(cfg.aiApiKey),
          hasTmdbKey: Boolean(cfg.tmdbApiKey),
          hasSupabase: storageMode === 'supabase',
          maxSingleFileMB: Math.round(MAX_SINGLE_FILE_BYTES / (1024 * 1024)),
          maxTotalStorageMB: Math.round(MAX_TOTAL_STORAGE_BYTES / (1024 * 1024)),
          usedStorageBytes: totalFileBytes,
          ...(canManage
            ? {
                inviteCode: db.meta.inviteCode,
                aiBaseUrl: cfg.aiBaseUrl,
                aiModel: cfg.aiModel,
                maskedAiKey: maskSecret(cfg.aiApiKey),
                maskedTmdbKey: maskSecret(cfg.tmdbApiKey),
                supabaseUrl: cfg.supabaseUrl
              }
            : {})
        },
        presetStickers: PRESET_STICKERS,
        users: db.users.map(sanitizeUser),
        customStickers: db.customStickers,
        mediaItems: db.mediaItems,
        reviews: db.reviews,
        reactions: db.reactions,
        recommendations: db.recommendations,
        notifications: viewerId ? (db.notifications || []).filter((n) => n.toUserId === viewerId).slice(0, 60) : [],
        resources: sanitizeResources(db.resources, Boolean(viewer || db.meta.isDemoSeeded)),
        tasteProfiles: db.tasteProfiles,
        monthlyDigests: db.monthlyDigests
      });
    }

    if (method === 'GET' && pathname === '/api/media/search') {
      const q = parsedUrl.searchParams.get('q') || '';
      const category = parsedUrl.searchParams.get('category') || 'all';
      const results = await searchExternalMedia(q, category, cfg, db.mediaItems);
      return jsonResp(200, { ok: true, results });
    }

    if (method === 'GET' && pathname === '/api/media/enrich') {
      const targetUrl = parsedUrl.searchParams.get('url') || '';
      const category = parsedUrl.searchParams.get('category') || '';
      const detail = await fetchFromWebPageUrl(targetUrl, category);
      return jsonResp(200, { ok: true, detail });
    }

    if (method === 'GET' && pathname === '/api/monthly') {
      const month = parsedUrl.searchParams.get('month') || new Date().toISOString().slice(0, 7);
      const stats = computeMonthlyStats(db, month);
      return jsonResp(200, { ok: true, stats });
    }

    // === 同域名边缘缓存图片读取（让国内友邻通过自定义域名秒开云存储图片，无需直连 supabase.co）===
    if (method === 'GET' && pathname === '/api/images/view') {
      const objectPath = String(parsedUrl.searchParams.get('path') || '').replace(/^\/+|\.\./g, '');
      if (!objectPath || !sbUrl) {
        return new Response('Not Found', { status: 404 });
      }
      const upstream = await fetch(`${sbUrl}/storage/v1/object/public/club-images/${objectPath}`);
      if (!upstream.ok) {
        return new Response('Not Found', { status: 404 });
      }
      return new Response(upstream.body, {
        status: 200,
        headers: {
          'Content-Type': upstream.headers.get('content-type') || 'image/webp',
          'Cache-Control': 'public, max-age=31536000, immutable'
        }
      });
    }

    // === 压缩图片直传至 Supabase Storage CDN 公开桶（必须在 request.json() 之前处理！）===
    if (method === 'POST' && pathname === '/api/images/upload') {
      const userId = parsedUrl.searchParams.get('userId') || '';
      const rawExt = String(parsedUrl.searchParams.get('ext') || 'webp').toLowerCase();
      const ext = ['webp', 'jpg', 'jpeg', 'png', 'gif'].includes(rawExt) ? rawExt : 'webp';
      const user = db.users.find((u) => u.id === userId);
      if (!user && !db.meta.isDemoSeeded) {
        return jsonResp(401, { ok: false, error: '请先登录友邻账号后再上传图片' });
      }
      if (!sbUrl || !sbKey) {
        return jsonResp(400, { ok: false, error: 'NO_SUPABASE_BUCKET' });
      }
      const arrayBuf = await request.arrayBuffer();
      if (arrayBuf.byteLength <= 0) {
        return jsonResp(400, { ok: false, error: '图片内容为空' });
      }
      const ym = new Date().toISOString().slice(0, 7);
      const objectPath = `${ym}/${uid('img')}.${ext}`;
      const contentType = request.headers.get('content-type') || `image/${ext === 'jpg' ? 'jpeg' : ext}`;
      await uploadImageToSupabaseBucket(sbUrl, sbKey, objectPath, arrayBuf, contentType);
      return jsonResp(200, {
        ok: true,
        url: `/api/images/view?path=${encodeURIComponent(objectPath)}`,
        storage: 'supabase_bucket'
      });
    }

    // === 二进制文件直传接口（必须在 request.json() 之前处理！）===
    if (method === 'POST' && pathname === '/api/resources/upload-file') {
      const userId = parsedUrl.searchParams.get('userId') || '';
      const mediaId = parsedUrl.searchParams.get('mediaId') || '';
      const fileName = parsedUrl.searchParams.get('fileName') || '';
      const note = String(parsedUrl.searchParams.get('note') || '').trim().slice(0, 100);

      const user = db.users.find((u) => u.id === userId);
      if (!user) return jsonResp(401, { ok: false, error: '请先登录友邻账号再上传资源' });
      const media = db.mediaItems.find((m) => m.id === mediaId);
      if (!media) return jsonResp(404, { ok: false, error: '未找到对应的作品条目' });
      if (!sbUrl || !sbKey) {
        return jsonResp(400, { ok: false, error: '尚未连接 Supabase 云存储，暂仅支持粘贴网盘链接' });
      }

      const arrayBuf = await request.arrayBuffer();
      const { cleanName, ext } = validateUploadFileMeta(fileName, arrayBuf.byteLength, db.resources);
      const resId = uid('res');
      const objectPath = `${media.id}/${resId}.${ext}`;
      const contentType = request.headers.get('content-type') || 'application/octet-stream';

      await uploadToSupabaseStorage(sbUrl, sbKey, objectPath, arrayBuf, contentType);

      const resource = {
        id: resId,
        mediaId: media.id,
        userId: user.id,
        kind: 'file',
        fileName: cleanName,
        ext,
        platform: ext.toUpperCase(),
        sizeBytes: arrayBuf.byteLength,
        storagePath: objectPath,
        note,
        createdAt: new Date().toISOString()
      };
      db.resources.unshift(resource);
      await saveEdgeDb(db, env);
      const { storagePath, ...safeRes } = resource;
      return jsonResp(200, { ok: true, resource: safeRes });
    }

    // === 以下为常规 JSON POST 接口 ===
    const body = method === 'POST' ? await request.json().catch(() => ({})) : {};

    // 添加网盘或在线资源链接（0 空间占用）
    if (method === 'POST' && pathname === '/api/resources/add-link') {
      const user = db.users.find((u) => u.id === body.userId);
      if (!user) return jsonResp(401, { ok: false, error: '请先登录友邻账号再分享资源' });
      const media = db.mediaItems.find((m) => m.id === body.mediaId);
      if (!media) return jsonResp(404, { ok: false, error: '未找到对应作品' });

      const url = String(body.url || '').trim();
      if (!/^https?:\/\//i.test(url)) {
        return jsonResp(400, { ok: false, error: '请填入以 http:// 或 https:// 开头的有效资源链接' });
      }
      const accessCode = String(body.accessCode || '').trim().slice(0, 24);
      const platform = String(body.platform || '').trim() || detectNetdiskPlatform(url);
      const note = String(body.note || '').trim().slice(0, 100);

      const resource = {
        id: uid('res'),
        mediaId: media.id,
        userId: user.id,
        kind: 'link',
        url,
        accessCode,
        platform,
        sizeBytes: 0,
        note,
        createdAt: new Date().toISOString()
      };
      db.resources.unshift(resource);
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, resource });
    }

    // 获取直传文件的临时私有签名下载链接（15 分钟有效，仅圈内登录友邻可调取）
    if (method === 'POST' && pathname === '/api/resources/download-url') {
      const user = db.users.find((u) => u.id === body.userId);
      if (!user && !db.meta.isDemoSeeded) {
        return jsonResp(401, { ok: false, error: '请先登录圈内账号后再下载文件' });
      }
      const resItem = db.resources.find((r) => r.id === body.resourceId);
      if (!resItem || resItem.kind !== 'file') {
        return jsonResp(404, { ok: false, error: '文件资源不存在或已被清理' });
      }
      if (!sbUrl || !sbKey) {
        return jsonResp(400, { ok: false, error: '云存储未连接' });
      }
      const downloadUrl = await signSupabaseDownloadUrl(sbUrl, sbKey, resItem.storagePath, resItem.fileName);
      return jsonResp(200, { ok: true, downloadUrl });
    }

    // 删除资源（如果是直传文件则同步从 Supabase Storage 物理删除释放额度）
    if (method === 'POST' && pathname === '/api/resources/delete') {
      const caller = db.users.find((u) => u.id === body.userId);
      const idx = db.resources.findIndex((r) => r.id === body.resourceId);
      if (idx === -1) return jsonResp(404, { ok: false, error: '资源不存在' });
      const target = db.resources[idx];
      if (target.userId !== body.userId && !caller?.isAdmin) {
        return jsonResp(403, { ok: false, error: '只有上传者本人或馆主可以删除该资源' });
      }
      if (target.kind === 'file' && target.storagePath && sbUrl && sbKey) {
        await deleteFromSupabaseStorage(sbUrl, sbKey, target.storagePath);
      }
      db.resources.splice(idx, 1);
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/auth/register') {
      const nickname = String(body.nickname || '').trim();
      const pin = String(body.pin || '').trim();
      const inviteCode = String(body.inviteCode || '').trim();
      if (!nickname || nickname.length > 20) return jsonResp(400, { ok: false, error: '请输入 1～20 字的昵称' });
      if (!pin || pin.length < 4) return jsonResp(400, { ok: false, error: '请设置至少 4 位登录口令' });

      const expectedInvite = String(db.meta.inviteCode || cfg.inviteCode || 'FRIENDS').trim();
      if (expectedInvite && inviteCode.toLowerCase() !== expectedInvite.toLowerCase()) {
        return jsonResp(403, { ok: false, error: '圈子邀请码不正确，请向馆主确认哦' });
      }
      if (db.users.some((u) => u.nickname.toLowerCase() === nickname.toLowerCase())) {
        return jsonResp(409, { ok: false, error: '这个昵称已经被圈内朋友用啦' });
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
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, user: sanitizeUser(newUser) });
    }

    if (method === 'POST' && pathname === '/api/auth/login') {
      if (body.demoSwitchUserId && db.meta.isDemoSeeded) {
        const target = db.users.find((u) => u.id === body.demoSwitchUserId);
        if (target) return jsonResp(200, { ok: true, user: sanitizeUser(target) });
      }
      const nickname = String(body.nickname || '').trim().toLowerCase();
      const pin = String(body.pin || '').trim();
      const found = db.users.find((u) => u.nickname.toLowerCase() === nickname);
      if (!found || found.pin !== pin) {
        return jsonResp(401, { ok: false, error: '昵称或登录口令不正确' });
      }
      return jsonResp(200, { ok: true, user: sanitizeUser(found) });
    }

    if (method === 'POST' && pathname === '/api/profile/update') {
      const user = db.users.find((u) => u.id === body.userId);
      if (!user) return jsonResp(404, { ok: false, error: '未找到该用户' });
      if (body.nickname) {
        const nn = String(body.nickname).trim();
        const dup = db.users.find((u) => u.id !== user.id && u.nickname.toLowerCase() === nn.toLowerCase());
        if (dup) return jsonResp(409, { ok: false, error: '该昵称已被占用' });
        user.nickname = nn;
      }
      if (body.bio !== undefined) user.bio = String(body.bio).trim().slice(0, 80);
      if (body.avatarColor) user.avatarColor = String(body.avatarColor);
      if (body.avatarUrl !== undefined) user.avatarUrl = String(body.avatarUrl);
      if (body.clearWxPushToken) {
        user.wxPushToken = '';
      } else if (body.wxPushToken !== undefined) {
        const tok = String(body.wxPushToken).trim();
        if (tok && !tok.includes('****')) user.wxPushToken = tok;
      }
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, user: sanitizeUser(user) });
    }

    if (method === 'POST' && pathname === '/api/profile/test-wx-push') {
      const user = db.users.find((u) => u.id === body.userId);
      if (!user) return jsonResp(404, { ok: false, error: '请先登录账号' });
      const inputTok = String(body.wxPushToken || '').trim();
      const tokenToTest = inputTok && !inputTok.includes('****') ? inputTok : String(user.wxPushToken || '').trim();
      if (!tokenToTest) {
        return jsonResp(400, { ok: false, error: '请先粘贴你的 PushPlus Token' });
      }
      const pushRes = await sendPushPlusCard({
        token: tokenToTest,
        title: '「尝尝咸淡」微信互动提醒已接通！',
        heading: `🎉 嗨 <strong>${user.nickname}</strong>，你的微信通知卡片已绑定成功！`,
        quote: '以后朋友评论你的推荐帖、在评语或评论里 @ 你、或者给你投喂安利时，都会弹卡片到微信，点一下直达该帖回复～',
        jumpUrl: originUrl,
        buttonText: '点此打开小馆 →'
      });
      if (!pushRes.ok) {
        return jsonResp(400, { ok: false, error: `推送失败：${pushRes.error || '请检查 Token 是否正确且已在 PushPlus 关注公众号'}` });
      }
      if (user.wxPushToken !== tokenToTest) {
        user.wxPushToken = tokenToTest;
        await saveEdgeDb(db, env);
      }
      return jsonResp(200, { ok: true, user: sanitizeUser(user) });
    }

    if (method === 'POST' && pathname === '/api/ai/parse') {
      const parsed = await aiParseMediaText(body.text, body.category, cfg);
      return jsonResp(200, { ok: true, parsed });
    }

    if (method === 'POST' && pathname === '/api/media/update-platforms') {
      const user = db.users.find((u) => u.id === body.userId);
      if (!user) return jsonResp(401, { ok: false, error: '请先登录友邻账号' });
      const media = db.mediaItems.find((m) => m.id === body.mediaId);
      if (!media) return jsonResp(404, { ok: false, error: '作品不存在' });
      media.watchPlatforms = normalizePlatforms(body.watchPlatforms);
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, mediaItem: media });
    }

    if (method === 'POST' && pathname === '/api/reviews/upsert') {
      const user = db.users.find((u) => u.id === body.userId);
      if (!user) return jsonResp(401, { ok: false, error: '请先登录你的友邻账号' });

      const mediaInput = body.media || {};
      const cleanTitle = String(mediaInput.title || '').replace(/^[《「]|[》」]$/g, '').trim();
      if (!cleanTitle) return jsonResp(400, { ok: false, error: '请填写作品名称' });
      const category = mediaInput.category || 'movie';

      let mediaItem = null;
      let mergedExisting = false;
      if (mediaInput.id) mediaItem = db.mediaItems.find((m) => m.id === mediaInput.id) || null;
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
      const watchPlatforms = normalizePlatforms(mediaInput.watchPlatforms);

      if (mediaItem) {
        mergedExisting = true;
        if (!mediaItem.coverUrl && mediaInput.coverUrl) mediaItem.coverUrl = mediaInput.coverUrl;
        if ((!mediaItem.genres || mediaItem.genres.length === 0) && genres.length > 0) mediaItem.genres = genres;
        if (watchPlatforms.length > 0) {
          mediaItem.watchPlatforms = normalizePlatforms([...(mediaItem.watchPlatforms || []), ...watchPlatforms]);
        }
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
          watchPlatforms,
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

      const revInput = body.review || {};
      const nowIso = new Date().toISOString();
      let review = db.reviews.find((r) => r.userId === user.id && r.mediaId === mediaItem.id);
      const watchStatus = ['wish', 'doing', 'done', 'dropped'].includes(revInput.watchStatus) ? revInput.watchStatus : 'done';
      const attitude = ['recommend', 'okay', 'skip'].includes(revInput.attitude)
        ? revInput.attitude
        : (watchStatus === 'wish' ? null : 'recommend');
      const rating = revInput.rating ? normalizeHalfStar(revInput.rating) : null;

      const cleanRevContent = String(revInput.content || '').replace(/\r\n/g, '\n').trim();
      if (review) {
        review.watchStatus = watchStatus;
        review.attitude = attitude;
        review.rating = rating;
        review.content = cleanRevContent;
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
          content: cleanRevContent,
          imageUrls: Array.isArray(revInput.imageUrls) ? revInput.imageUrls.slice(0, 4) : [],
          isSpoiler: Boolean(revInput.isSpoiler),
          createdAt: nowIso,
          updatedAt: nowIso
        };
        db.reviews.unshift(review);
      }

      const inlineNotified = cleanRevContent
        ? await notifyInlineMentions(
            db,
            {
              text: cleanRevContent,
              fromUserId: user.id,
              kind: 'mention_review',
              sourcePrefix: `rev_mention:${review.id}`,
              reviewId: review.id,
              mediaId: mediaItem.id
            },
            originUrl
          )
        : new Set();

      for (const rec of db.recommendations) {
        if (rec.toUserId === user.id && rec.mediaId === mediaItem.id) {
          if (watchStatus === 'done' || watchStatus === 'dropped') rec.status = 'reviewed';
          else if (rec.status === 'pending') rec.status = 'accepted';
        }
      }

      const mentionUserIds = Array.isArray(body.mentionUserIds) ? body.mentionUserIds : [];
      const mentionNote = String(body.mentionNote || '').trim() || String(revInput.content || '').slice(0, 80);
      for (const toId of mentionUserIds) {
        if (!toId || toId === user.id) continue;
        const finalNote = mentionNote || `觉得你会喜欢这部《${mediaItem.title}》，投喂给你！`;
        const existingRec = db.recommendations.find(
          (r) => r.mediaId === mediaItem.id && r.fromUserId === user.id && r.toUserId === toId
        );
        if (existingRec) {
          existingRec.note = finalNote;
          existingRec.createdAt = nowIso;
        } else {
          db.recommendations.unshift({
            id: uid('rec'),
            mediaId: mediaItem.id,
            fromUserId: user.id,
            toUserId: toId,
            note: finalNote,
            status: 'pending',
            createdAt: nowIso
          });
        }
        if (!inlineNotified.has(toId)) {
          await upsertNotification(
            db,
            {
              sourceKey: `rec_push:${review.id}:${toId}`,
              toUserId: toId,
              fromUserId: user.id,
              kind: 'direct_recommend',
              reviewId: review.id,
              mediaId: mediaItem.id,
              snippet: finalNote
            },
            originUrl
          );
        }
      }

      // 发布时若顺手附带了一条网盘链接，同步保存
      if (body.attachedLink && /^https?:\/\//i.test(String(body.attachedLink.url || '').trim())) {
        const linkUrl = String(body.attachedLink.url).trim();
        db.resources.unshift({
          id: uid('res'),
          mediaId: mediaItem.id,
          userId: user.id,
          kind: 'link',
          url: linkUrl,
          accessCode: String(body.attachedLink.accessCode || '').trim().slice(0, 24),
          platform: detectNetdiskPlatform(linkUrl),
          sizeBytes: 0,
          note: String(body.attachedLink.note || '').trim().slice(0, 100),
          createdAt: nowIso
        });
      }

      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, mediaItem, review, mergedExisting });
    }

    if (method === 'POST' && pathname === '/api/reviews/add-followup') {
      const review = db.reviews.find((r) => r.id === body.reviewId);
      if (!review) return jsonResp(404, { ok: false, error: '未找到原本的评价记录' });
      if (review.userId !== body.userId) {
        return jsonResp(403, { ok: false, error: '只能在自己的评价下面追加追评哦（朋友可以在下方评论区互动，或发自己的评价）' });
      }
      const content = String(body.content || '').replace(/\r\n/g, '\n').trim();
      const imageUrls = Array.isArray(body.imageUrls) ? body.imageUrls.slice(0, 4) : [];
      if (!content && imageUrls.length === 0) {
        return jsonResp(400, { ok: false, error: '请输入追评内容或上传图片' });
      }

      const nowIso = new Date().toISOString();
      let statusBadge = '';
      if (body.newWatchStatus && ['wish', 'doing', 'done', 'dropped'].includes(body.newWatchStatus)) {
        if (body.newWatchStatus !== review.watchStatus) {
          const mapSt = { wish: '想看', doing: '在追', done: '看完', dropped: '弃坑' };
          statusBadge = `进度更新为：${mapSt[body.newWatchStatus]}`;
          review.watchStatus = body.newWatchStatus;
        }
      }
      if (body.newAttitude && ['recommend', 'okay', 'skip'].includes(body.newAttitude)) {
        review.attitude = body.newAttitude;
      }
      if (body.newRating) {
        const nr = normalizeHalfStar(body.newRating);
        if (nr && nr !== review.rating) {
          statusBadge = [statusBadge, `评分 ${nr}★`].filter(Boolean).join(' · ');
          review.rating = nr;
        }
      }

      review.followUps = Array.isArray(review.followUps) ? review.followUps : [];
      const followUp = {
        id: uid('fu'),
        progressTag: String(body.progressTag || '').trim().slice(0, 24),
        statusBadge,
        content,
        imageUrls,
        isSpoiler: Boolean(body.isSpoiler),
        createdAt: nowIso
      };
      review.followUps.push(followUp);
      review.updatedAt = nowIso;

      if (content) {
        await notifyInlineMentions(
          db,
          {
            text: content,
            fromUserId: review.userId,
            kind: 'mention_followup',
            sourcePrefix: `fu_mention:${followUp.id}`,
            reviewId: review.id,
            mediaId: review.mediaId
          },
          originUrl
        );
      }

      // 若追评时状态变成看完或弃坑，联动回执安利箱
      for (const rec of db.recommendations) {
        if (rec.toUserId === review.userId && rec.mediaId === review.mediaId) {
          if (review.watchStatus === 'done' || review.watchStatus === 'dropped') rec.status = 'reviewed';
        }
      }

      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, followUp, review });
    }

    if (method === 'POST' && pathname === '/api/reviews/delete-followup') {
      const caller = db.users.find((u) => u.id === body.userId);
      const review = db.reviews.find((r) => r.id === body.reviewId);
      if (!review) return jsonResp(404, { ok: false, error: '评价不存在' });
      if (review.userId !== body.userId && !caller?.isAdmin) {
        return jsonResp(403, { ok: false, error: '只能删除自己的追评哦' });
      }
      review.followUps = (review.followUps || []).filter((f) => f.id !== body.followUpId);
      db.notifications = (db.notifications || []).filter(
        (n) => !String(n.sourceKey || '').startsWith(`fu_mention:${body.followUpId}:`)
      );
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/reviews/delete') {
      const caller = db.users.find((u) => u.id === body.userId);
      const idx = db.reviews.findIndex((r) => r.id === body.reviewId);
      if (idx === -1) return jsonResp(404, { ok: false, error: '评价不存在' });
      if (db.reviews[idx].userId !== body.userId && !caller?.isAdmin) {
        return jsonResp(403, { ok: false, error: '只能删除自己的评价哦' });
      }
      const removed = db.reviews.splice(idx, 1)[0];
      db.reactions = db.reactions.filter((rx) => rx.reviewId !== removed.id);
      db.notifications = (db.notifications || []).filter((n) => n.reviewId !== removed.id);
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/reactions/update') {
      const rx = db.reactions.find((item) => item.id === body.reactionId && item.reactionType === 'comment');
      if (!rx) return jsonResp(404, { ok: false, error: '评论不存在' });
      if (rx.userId !== body.userId) {
        return jsonResp(403, { ok: false, error: '只能修改自己的评论' });
      }
      const text = String(body.commentText || '').replace(/\r\n/g, '\n').trim().slice(0, 600);
      const hasImgs = Array.isArray(rx.imageUrls) && rx.imageUrls.length > 0;
      if (!text && !hasImgs) {
        return jsonResp(400, { ok: false, error: '评论内容不能为空' });
      }
      rx.commentText = text;
      rx.updatedAt = new Date().toISOString();
      const review = db.reviews.find((r) => r.id === rx.reviewId);
      if (review && text) {
        await notifyInlineMentions(
          db,
          {
            text,
            fromUserId: rx.userId,
            kind: 'mention_comment',
            sourcePrefix: `cmt_mention:${rx.id}`,
            reviewId: review.id,
            mediaId: review.mediaId
          },
          originUrl
        );
      }
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, reaction: rx });
    }

    if (method === 'POST' && pathname === '/api/reactions/delete') {
      const caller = db.users.find((u) => u.id === body.userId);
      const idx = db.reactions.findIndex((rx) => rx.id === body.reactionId);
      if (idx === -1) return jsonResp(404, { ok: false, error: '评论不存在' });
      if (db.reactions[idx].userId !== body.userId && !caller?.isAdmin) {
        return jsonResp(403, { ok: false, error: '只能删除自己的评论' });
      }
      const removed = db.reactions.splice(idx, 1)[0];
      db.notifications = (db.notifications || []).filter(
        (n) =>
          !String(n.sourceKey || '').startsWith(`cmt_mention:${removed.id}:`) &&
          !String(n.sourceKey || '').startsWith(`cmt_owner:${removed.id}:`)
      );
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/notifications/read') {
      if (!body.userId) return jsonResp(401, { ok: false, error: '请先登录' });
      for (const n of db.notifications || []) {
        if (n.toUserId !== body.userId) continue;
        if (body.all || n.id === body.notificationId || (body.reviewId && n.reviewId === body.reviewId)) {
          n.read = true;
        }
      }
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/reactions/toggle') {
      if (!db.users.some((u) => u.id === body.userId)) return jsonResp(401, { ok: false, error: '请先登录' });
      const review = db.reviews.find((r) => r.id === body.reviewId);
      if (!review) return jsonResp(404, { ok: false, error: '未找到对应评价' });

      const reactionType = body.reactionType || 'preset';
      if (reactionType === 'comment') {
        const text = String(body.commentText || '').replace(/\r\n/g, '\n').trim().slice(0, 600);
        const imageUrls = Array.isArray(body.imageUrls)
          ? body.imageUrls.map((u) => String(u || '').trim()).filter(Boolean).slice(0, 3)
          : [];
        if (!text && imageUrls.length === 0) {
          return jsonResp(400, { ok: false, error: '请输入评论内容或附上图片' });
        }
        const item = {
          id: uid('rx'),
          reviewId: review.id,
          userId: body.userId,
          reactionType: 'comment',
          codeOrStickerId: '',
          commentText: text,
          imageUrls,
          createdAt: new Date().toISOString()
        };
        db.reactions.push(item);

        const mentionedIds = text
          ? await notifyInlineMentions(
              db,
              {
                text,
                fromUserId: body.userId,
                kind: 'mention_comment',
                sourcePrefix: `cmt_mention:${item.id}`,
                reviewId: review.id,
                mediaId: review.mediaId
              },
              originUrl
            )
          : new Set();

        if (review.userId !== body.userId && !mentionedIds.has(review.userId)) {
          await upsertNotification(
            db,
            {
              sourceKey: `cmt_owner:${item.id}:${review.userId}`,
              toUserId: review.userId,
              fromUserId: body.userId,
              kind: 'comment_review',
              reviewId: review.id,
              mediaId: review.mediaId,
              snippet: text || '[图片评论]'
            },
            originUrl
          );
        }

        await saveEdgeDb(db, env);
        return jsonResp(200, { ok: true, action: 'added', reaction: item });
      }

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
        await saveEdgeDb(db, env);
        return jsonResp(200, { ok: true, action: 'removed', removedId: removed.id });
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
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, action: 'added', reaction: item });
    }

    if (method === 'POST' && pathname === '/api/stickers/create') {
      const name = String(body.name || '').trim().slice(0, 12);
      const imageUrl = String(body.imageUrl || '');
      if (!name || !imageUrl) return jsonResp(400, { ok: false, error: '请填写表情包名称并选择图片' });
      const sticker = {
        id: uid('stk'),
        name,
        imageUrl,
        uploadedBy: body.userId || '',
        createdAt: new Date().toISOString()
      };
      db.customStickers.unshift(sticker);
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, sticker });
    }

    if (method === 'POST' && pathname === '/api/recommendations/send') {
      const media = db.mediaItems.find((m) => m.id === body.mediaId);
      if (!media) return jsonResp(404, { ok: false, error: '作品不存在' });
      const toIds = Array.isArray(body.toUserIds) ? body.toUserIds : [];
      const note = String(body.note || '').trim() || `强烈安利《${media.title}》给你！`;
      const senderRev = db.reviews.find((r) => r.mediaId === media.id && r.userId === body.fromUserId);
      let count = 0;
      for (const toId of toIds) {
        if (!toId || toId === body.fromUserId) continue;
        const exist = db.recommendations.find(
          (r) => r.mediaId === media.id && r.fromUserId === body.fromUserId && r.toUserId === toId
        );
        let recId = exist?.id || '';
        if (exist) {
          exist.note = note;
          exist.createdAt = new Date().toISOString();
        } else {
          recId = uid('rec');
          db.recommendations.unshift({
            id: recId,
            mediaId: media.id,
            fromUserId: body.fromUserId,
            toUserId: toId,
            note,
            status: 'pending',
            createdAt: new Date().toISOString()
          });
        }
        await upsertNotification(
          db,
          {
            sourceKey: `rec_direct:${recId}:${Date.now().toString(36)}`,
            toUserId: toId,
            fromUserId: body.fromUserId,
            kind: 'direct_recommend',
            reviewId: senderRev?.id || '',
            mediaId: media.id,
            snippet: note
          },
          originUrl
        );
        count++;
      }
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, count });
    }

    if (method === 'POST' && pathname === '/api/recommendations/accept') {
      const rec = db.recommendations.find((r) => r.id === body.recommendationId);
      if (!rec) return jsonResp(404, { ok: false, error: '未找到该安利记录' });
      rec.status = 'accepted';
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
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true });
    }

    if (method === 'POST' && pathname === '/api/ai/monthly-digest') {
      const month = body.month || new Date().toISOString().slice(0, 7);
      const stats = computeMonthlyStats(db, month);
      const digest = await aiGenerateMonthlyDigest(month === 'all' ? '全时段总榜' : month, stats, cfg);
      db.monthlyDigests[month] = {
        text: digest.text,
        source: digest.source,
        updatedAt: new Date().toISOString()
      };
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, digest: db.monthlyDigests[month] });
    }

    if (method === 'POST' && pathname === '/api/ai/taste') {
      const user = db.users.find((u) => u.id === body.userId);
      if (!user) return jsonResp(404, { ok: false, error: '用户不存在' });
      const userReviews = db.reviews.filter((r) => r.userId === user.id);
      const cached = db.tasteProfiles[user.id];
      if (cached && !body.force && Math.abs(userReviews.length - (cached.lastReviewCount || 0)) < 3) {
        return jsonResp(200, { ok: true, profile: cached, cached: true });
      }
      const mediaMap = new Map(db.mediaItems.map((m) => [m.id, m]));
      const profile = await aiBuildTasteProfile(user, userReviews, mediaMap, cfg);
      db.tasteProfiles[user.id] = profile;
      await saveEdgeDb(db, env);
      return jsonResp(200, { ok: true, profile, cached: false });
    }

    if (method === 'POST' && pathname === '/api/ai/party') {
      const selectedUsers = db.users.filter((u) => (body.userIds || []).includes(u.id));
      if (selectedUsers.length < 2) return jsonResp(400, { ok: false, error: '请至少勾选 2 位在场好友哦' });
      const mediaMap = new Map(db.mediaItems.map((m) => [m.id, m]));
      const result = await aiPartyRecommend(selectedUsers, db.reviews, mediaMap, body.sceneNote, cfg);
      return jsonResp(200, { ok: true, result });
    }

    // === 馆主专属管理接口（正式模式下严格校验 caller.isAdmin === true）===
    if (method === 'POST' && pathname === '/api/admin/settings') {
      const caller = db.users.find((u) => u.id === body.userId);
      if (!db.meta.isDemoSeeded && !caller?.isAdmin) {
        return jsonResp(403, { ok: false, error: '只有小馆创始人（馆主）可以查看或修改全局设置哦' });
      }

      if (body.clubName) db.meta.clubName = String(body.clubName).trim().slice(0, 24);
      if (body.clubSubtitle !== undefined) db.meta.clubSubtitle = String(body.clubSubtitle).trim().slice(0, 50);
      if (body.inviteCode) db.meta.inviteCode = String(body.inviteCode).trim();

      db._secrets = db._secrets || {};
      if (body.aiBaseUrl) db._secrets.aiBaseUrl = String(body.aiBaseUrl).trim().replace(/\/+$/, '');
      if (body.aiModel) db._secrets.aiModel = String(body.aiModel).trim();
      if (body.aiApiKey && !String(body.aiApiKey).includes('****')) {
        db._secrets.aiApiKey = String(body.aiApiKey).trim();
      }
      if (body.tmdbApiKey && !String(body.tmdbApiKey).includes('****')) {
        db._secrets.tmdbApiKey = String(body.tmdbApiKey).trim();
      }

      const savedTo = await saveEdgeDb(db, env);
      return jsonResp(200, {
        ok: true,
        message: savedTo === 'supabase'
          ? '配置已加密保存至 Supabase 云端并立即生效！'
          : '已在当前会话生效'
      });
    }

    if (method === 'POST' && pathname === '/api/admin/test-ai') {
      const caller = db.users.find((u) => u.id === body.userId);
      if (!db.meta.isDemoSeeded && !caller?.isAdmin) {
        return jsonResp(403, { ok: false, error: '只有馆主可以测试后台 AI 配置' });
      }
      const testCfg = {
        ...cfg,
        aiBaseUrl: (body.aiBaseUrl || cfg.aiBaseUrl).replace(/\/+$/, ''),
        aiModel: body.aiModel || cfg.aiModel,
        aiApiKey:
          body.aiApiKey && !String(body.aiApiKey).includes('****')
            ? String(body.aiApiKey).trim()
            : cfg.aiApiKey
      };
      if (!testCfg.aiApiKey) return jsonResp(400, { ok: false, error: '请先填入你的 AI API Key' });
      const reply = await callLLM(
        [{ role: 'user', content: '你好！请仅回复“AI连接成功”六个字。' }],
        testCfg,
        0.1
      );
      return jsonResp(200, { ok: true, reply });
    }

    if (method === 'POST' && pathname === '/api/admin/reset-demo') {
      const caller = db.users.find((u) => u.id === body.userId);
      if (!db.meta.isDemoSeeded && !caller?.isAdmin) {
        return jsonResp(403, { ok: false, error: '只有馆主可以重置小馆数据' });
      }
      if (body.mode === 'restore_seed') {
        const seeded = createSeedDatabase();
        seeded.meta.clubName = db.meta.clubName;
        seeded.meta.inviteCode = db.meta.inviteCode;
        seeded._secrets = db._secrets || {};
        await saveEdgeDb(seeded, env);
        return jsonResp(200, { ok: true, message: '已恢复初始演示示例数据' });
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
        _secrets: db._secrets || {},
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
        notifications: [],
        resources: [],
        tasteProfiles: {},
        monthlyDigests: {}
      };
      await saveEdgeDb(cleanDb, env);
      return jsonResp(200, {
        ok: true,
        adminUser: sanitizeUser(cleanDb.users[0]),
        message: '已清空演示数据，你的专属正式朋友圈已就绪！'
      });
    }

    return jsonResp(404, { ok: false, error: `未知接口: ${method} ${pathname}` });
  } catch (err) {
    return jsonResp(500, { ok: false, error: err.message || '服务器内部错误' });
  }
}
