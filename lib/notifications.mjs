// 站内 @提及解析、互动消息通知聚合与 PushPlus 个人微信卡片推送模块

export function extractMentionedUsers(text, users = [], excludeUserId = '') {
  const raw = String(text || '');
  if (!raw.includes('@') || !Array.isArray(users) || users.length === 0) return [];
  const lowered = raw.toLowerCase();
  const sorted = [...users]
    .filter((u) => u && u.id && u.nickname && u.id !== excludeUserId)
    .sort((a, b) => String(b.nickname).length - String(a.nickname).length);

  const matched = [];
  let remaining = lowered;
  for (const u of sorted) {
    const token = `@${String(u.nickname).trim().toLowerCase()}`;
    if (token.length > 1 && remaining.includes(token)) {
      matched.push(u);
      // 避免长昵称包含短昵称时被重复匹配（如 @小王同学 与 @小王）
      remaining = remaining.split(token).join(' ');
    }
  }
  return matched;
}

function makeUid(prefix = 'ntf') {
  const raw = crypto.randomUUID().replace(/-/g, '').slice(0, 10);
  return `${prefix}_${raw}`;
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendPushPlusCard({ token, title, heading, quote, jumpUrl, buttonText = '打开小馆查看并回复 →' }) {
  const cleanToken = String(token || '').trim();
  if (!cleanToken) return { ok: false, skipped: true };

  const htmlContent = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC',sans-serif;padding:4px 2px;color:#1F221E;line-height:1.6">
      <div style="font-size:15px;margin-bottom:10px">${heading}</div>
      ${quote ? `<div style="padding:10px 13px;margin-bottom:14px;background:#F6F5F0;border-left:3px solid #2A6B4C;border-radius:6px;color:#3E433D;font-size:14px;white-space:pre-wrap">${escHtml(quote)}</div>` : ''}
      <div>
        <a href="${escHtml(jumpUrl)}" style="display:inline-block;padding:9px 18px;background:#2A6B4C;color:#FFFFFF;text-decoration:none;border-radius:99px;font-size:14px;font-weight:600">${escHtml(buttonText)}</a>
      </div>
      <div style="margin-top:12px;font-size:12px;color:#8E938B">来自朋友小馆「尝尝咸淡」</div>
    </div>
  `;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const resp = await fetch('https://www.pushplus.plus/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        token: cleanToken,
        title: String(title || '小馆新互动提醒').slice(0, 90),
        content: htmlContent,
        template: 'html'
      }),
      signal: ctrl.signal
    });
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && (data.code === 200 || data.code === '200')) {
      return { ok: true, msg: data.msg || '已推送' };
    }
    return { ok: false, error: data.msg || `推送返回异常 (${data.code ?? resp.status})` };
  } catch (err) {
    return { ok: false, error: err.message || '推送网络超时' };
  } finally {
    clearTimeout(timer);
  }
}

export async function upsertNotification(
  db,
  { sourceKey, toUserId, fromUserId, kind, reviewId, mediaId, snippet },
  originUrl = 'https://ourfriends.top'
) {
  if (!toUserId || !fromUserId || toUserId === fromUserId) return null;
  db.notifications = Array.isArray(db.notifications) ? db.notifications : [];
  const rawText = String(snippet || '').trim();
  const cleanSnippet = rawText.replace(/\s+/g, ' ').slice(0, 90);
  const nowIso = new Date().toISOString();

  const existing = sourceKey ? db.notifications.find((n) => n.sourceKey === sourceKey) : null;
  if (existing) {
    existing.snippet = cleanSnippet;
    return { item: existing, isNew: false };
  }

  const item = {
    id: makeUid('ntf'),
    sourceKey: sourceKey || '',
    toUserId,
    fromUserId,
    kind, // 'comment_review' | 'mention_review' | 'mention_followup' | 'mention_comment' | 'direct_recommend'
    reviewId: reviewId || '',
    mediaId: mediaId || '',
    snippet: cleanSnippet,
    read: false,
    createdAt: nowIso
  };
  db.notifications.unshift(item);
  if (db.notifications.length > 240) {
    db.notifications.length = 240;
  }

  // 若接收方绑定了 PushPlus Token，异步/非阻塞向其微信推送直达卡片
  const targetUser = (db.users || []).find((u) => u.id === toUserId);
  if (targetUser?.wxPushToken) {
    const actor = (db.users || []).find((u) => u.id === fromUserId);
    const media = (db.mediaItems || []).find((m) => m.id === mediaId);
    const actorName = actor?.nickname || '友邻';
    const mediaTitle = media?.title || '作品';
    const base = String(originUrl || 'https://ourfriends.top').replace(/\/+$/, '');
    const jumpUrl = reviewId
      ? `${base}/?note=${encodeURIComponent(reviewId)}`
      : mediaId
        ? `${base}/?media=${encodeURIComponent(mediaId)}`
        : `${base}/`;

    const actionMap = {
      comment_review: `评论了你的《${mediaTitle}》`,
      mention_review: `在《${mediaTitle}》的推荐语里 @ 了你`,
      mention_followup: `在《${mediaTitle}》的追评里 @ 了你`,
      mention_comment: `在《${mediaTitle}》的评论里 @ 了你`,
      direct_recommend: `向你投喂了安利《${mediaTitle}》`
    };
    const actionText = actionMap[kind] || `在《${mediaTitle}》与你互动了`;

    await sendPushPlusCard({
      token: targetUser.wxPushToken,
      title: `${actorName}${actionText}`,
      heading: `<strong>${escHtml(actorName)}</strong> ${escHtml(actionText)}：`,
      quote: rawText.slice(0, 220),
      jumpUrl
    }).catch(() => {});
  }

  return { item, isNew: true };
}

export async function notifyInlineMentions(
  db,
  { text, fromUserId, kind, sourcePrefix, reviewId, mediaId },
  originUrl = 'https://ourfriends.top'
) {
  const mentioned = extractMentionedUsers(text, db.users, fromUserId);
  const notifiedIds = new Set();
  for (const u of mentioned) {
    notifiedIds.add(u.id);
    await upsertNotification(
      db,
      {
        sourceKey: `${sourcePrefix}:${u.id}`,
        toUserId: u.id,
        fromUserId,
        kind,
        reviewId,
        mediaId,
        snippet: text
      },
      originUrl
    );
  }
  return notifiedIds;
}
