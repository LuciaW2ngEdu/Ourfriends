const BUCKET_NAME = 'club-files';
const IMAGE_BUCKET_NAME = 'club-images';
export const MAX_SINGLE_FILE_BYTES = 25 * 1024 * 1024; // 单文件直传上限 25MB
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // 压缩后单张图片上限 3MB（实际前端压缩后仅 40~90KB）
export const MAX_TOTAL_STORAGE_BYTES = 950 * 1024 * 1024; // 保护 1GB 免费额度安全水位

const ALLOWED_EXTENSIONS = new Set([
  'epub', 'pdf', 'txt', 'mobi', 'azw3', 'docx', 'doc', 'md', 'zip', 'rar', '7z', 'mp3', 'm4a'
]);

export function validateUploadFileMeta(fileName, byteLength, existingResources = []) {
  const cleanName = String(fileName || '').trim();
  if (!cleanName) {
    throw new Error('文件名不能为空');
  }
  const dotIdx = cleanName.lastIndexOf('.');
  const ext = dotIdx !== -1 ? cleanName.slice(dotIdx + 1).toLowerCase() : '';
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(`暂不支持直接上传 .${ext || '未知'} 格式，可上传 EPUB / PDF / TXT / MOBI / AZW3 / ZIP 等格式，或改贴网盘链接`);
  }
  if (byteLength <= 0) {
    throw new Error('文件内容为空');
  }
  if (byteLength > MAX_SINGLE_FILE_BYTES) {
    const mb = (byteLength / (1024 * 1024)).toFixed(1);
    throw new Error(`该文件达 ${mb} MB（直传单文件上限 25 MB）。为保护免费云空间，大文件请传百度/夸克网盘后粘贴链接分享（0 空间占用）！`);
  }
  const usedBytes = existingResources.reduce((sum, r) => sum + (Number(r.sizeBytes) || 0), 0);
  if (usedBytes + byteLength > MAX_TOTAL_STORAGE_BYTES) {
    throw new Error('小馆云端直传空间已接近 1GB 免费上限，请先由馆主清理旧附件或改用网盘链接分享哦');
  }
  return { cleanName, ext, usedBytes };
}

function sbHeaders(supabaseKey, extra = {}) {
  const headers = { apikey: supabaseKey, ...extra };
  if (supabaseKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }
  return headers;
}

async function ensureNamedBucket(sbUrl, sbKey, bucketId, isPublic) {
  const checkResp = await fetch(`${sbUrl}/storage/v1/bucket/${bucketId}`, {
    method: 'GET',
    headers: sbHeaders(sbKey)
  });
  if (checkResp.ok) return;

  const createResp = await fetch(`${sbUrl}/storage/v1/bucket`, {
    method: 'POST',
    headers: sbHeaders(sbKey, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      id: bucketId,
      name: bucketId,
      public: Boolean(isPublic)
    })
  });
  if (!createResp.ok && createResp.status !== 409 && createResp.status !== 400) {
    const errText = await createResp.text();
    throw new Error(`创建云端存储桶失败 (${createResp.status}): ${errText.slice(0, 160)}`);
  }
}

// 将压缩后的配图/评论截图/头像/表情包存入独立公开 CDN 桶，数据库只存几十字节短链接，彻底防数据库膨胀
export async function uploadImageToSupabaseBucket(sbUrl, sbKey, objectPath, arrayBuffer, contentType) {
  if (arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
    throw new Error('单张图片过大，请控制在 3MB 以内');
  }
  await ensureNamedBucket(sbUrl, sbKey, IMAGE_BUCKET_NAME, true);
  const uploadUrl = `${sbUrl}/storage/v1/object/${IMAGE_BUCKET_NAME}/${objectPath}`;
  const resp = await fetch(uploadUrl, {
    method: 'POST',
    headers: sbHeaders(sbKey, {
      'Content-Type': contentType || 'image/webp',
      'Cache-Control': 'max-age=31536000',
      'x-upsert': 'true'
    }),
    body: arrayBuffer
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`上传图片至云存储失败 (${resp.status}): ${errText.slice(0, 160)}`);
  }
  return `${sbUrl}/storage/v1/object/public/${IMAGE_BUCKET_NAME}/${objectPath}`;
}

export async function uploadToSupabaseStorage(sbUrl, sbKey, objectPath, arrayBuffer, contentType) {
  await ensureNamedBucket(sbUrl, sbKey, BUCKET_NAME, false);
  const uploadUrl = `${sbUrl}/storage/v1/object/${BUCKET_NAME}/${objectPath}`;
  const resp = await fetch(uploadUrl, {
    method: 'POST',
    headers: sbHeaders(sbKey, {
      'Content-Type': contentType || 'application/octet-stream',
      'x-upsert': 'true'
    }),
    body: arrayBuffer
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`上传至云存储失败 (${resp.status}): ${errText.slice(0, 180)}`);
  }
}

export async function signSupabaseDownloadUrl(sbUrl, sbKey, objectPath, originalFileName) {
  const signUrl = `${sbUrl}/storage/v1/object/sign/${BUCKET_NAME}/${objectPath}`;
  const resp = await fetch(signUrl, {
    method: 'POST',
    headers: sbHeaders(sbKey, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ expiresIn: 900 })
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`生成下载链接失败 (${resp.status}): ${errText.slice(0, 160)}`);
  }
  const data = await resp.json();
  const rel = data.signedURL || data.signedUrl || '';
  if (!rel) throw new Error('未能获取有效的签名下载路径');
  const fullPath = rel.startsWith('/storage/v1')
    ? rel
    : `/storage/v1${rel.startsWith('/') ? '' : '/'}${rel}`;
  const sep = fullPath.includes('?') ? '&' : '?';
  return `${sbUrl}${fullPath}${sep}download=${encodeURIComponent(originalFileName || 'resource')}`;
}

export async function deleteFromSupabaseStorage(sbUrl, sbKey, objectPath) {
  if (!objectPath) return;
  const delUrl = `${sbUrl}/storage/v1/object/${BUCKET_NAME}`;
  await fetch(delUrl, {
    method: 'DELETE',
    headers: sbHeaders(sbKey, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ prefixes: [objectPath] })
  }).catch(() => {});
}

export function detectNetdiskPlatform(url) {
  const u = String(url || '').toLowerCase();
  if (u.includes('baidu')) return '百度网盘';
  if (u.includes('quark')) return '夸克网盘';
  if (u.includes('alipan') || u.includes('aliyundrive')) return '阿里云盘';
  if (u.includes('123pan') || u.includes('123684')) return '123云盘';
  if (u.includes('xunlei')) return '迅雷云盘';
  if (u.includes('xiaoyuzhou')) return '小宇宙播客';
  if (u.includes('feishu') || u.includes('larksuite')) return '飞书文档';
  return '在线资源链接';
}
