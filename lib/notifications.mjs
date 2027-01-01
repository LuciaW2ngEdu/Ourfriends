// 站内 @提及解析与互动消息通知聚合模块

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

export function upsertNotification(
  db,
  { sourceKey, toUserId, fromUserId, kind, reviewId, mediaId, snippet }
) {
  if (!toUserId || !fromUserId || toUserId === fromUserId) return null;
  db.notifications = Array.isArray(db.notifications) ? db.notifications : [];
  const cleanSnippet = String(snippet || '').replace(/\s+/g, ' ').trim().slice(0, 90);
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
    kind, // 'comment_review' | 'mention_review' | 'mention_followup' | 'mention_comment'
    reviewId,
    mediaId,
    snippet: cleanSnippet,
    read: false,
    createdAt: nowIso
  };
  db.notifications.unshift(item);
  if (db.notifications.length > 240) {
    db.notifications.length = 240;
  }
  return { item, isNew: true };
}

export function notifyInlineMentions(
  db,
  { text, fromUserId, kind, sourcePrefix, reviewId, mediaId }
) {
  const mentioned = extractMentionedUsers(text, db.users, fromUserId);
  const notifiedIds = new Set();
  for (const u of mentioned) {
    notifiedIds.add(u.id);
    upsertNotification(db, {
      sourceKey: `${sourcePrefix}:${u.id}`,
      toUserId: u.id,
      fromUserId,
      kind,
      reviewId,
      mediaId,
      snippet: text
    });
  }
  return notifiedIds;
}
