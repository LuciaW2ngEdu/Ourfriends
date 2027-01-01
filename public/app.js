const CATEGORY_META = {
  all: { label: '全部', icon: '✨' },
  movie: { label: '电影', icon: '🎬' },
  tv: { label: '电视剧', icon: '📺' },
  variety: { label: '综艺', icon: '🎪' },
  novel: { label: '小说/网文', icon: '📖' },
  book: { label: '图书', icon: '📕' },
  podcast: { label: '播客', icon: '🎙️' },
  music: { label: '歌曲/音乐', icon: '🎵' },
  game: { label: '游戏', icon: '🎮' },
  other: { label: '其他', icon: '🔖' }
};

const STATUS_META = {
  done: { label: '看完', verb: '看完了' },
  doing: { label: '在追', verb: '正在追' },
  wish: { label: '想看', verb: '码住想看' },
  dropped: { label: '弃坑', verb: '弃坑排雷了' }
};

const STATUS_BY_CATEGORY = {
  music: {
    done: { label: '单曲循环', verb: '单曲循环安利' },
    doing: { label: '听过', verb: '最近常听' },
    wish: { label: '想听', verb: '码住想听' },
    dropped: { label: '略过', verb: '听过无感' }
  },
  podcast: {
    done: { label: '听完', verb: '听完了' },
    doing: { label: '常听', verb: '正在追听' },
    wish: { label: '想听', verb: '码住想听' },
    dropped: { label: '弃听', verb: '弃坑了' }
  },
  game: {
    done: { label: '通关', verb: '通关了' },
    doing: { label: '在玩', verb: '正在玩' },
    wish: { label: '想玩', verb: '码住想玩' },
    dropped: { label: '弃坑', verb: '玩不下去弃了' }
  },
  novel: {
    done: { label: '读完', verb: '读完了' },
    doing: { label: '在追', verb: '正在追更' },
    wish: { label: '想读', verb: '码住想读' },
    dropped: { label: '弃文', verb: '弃文排雷了' }
  },
  book: {
    done: { label: '读完', verb: '读完了' },
    doing: { label: '在读', verb: '正在读' },
    wish: { label: '想读', verb: '码住想读' },
    dropped: { label: '弃书', verb: '读不下去弃了' }
  }
};

function getStatusMeta(category, statusKey) {
  const map = STATUS_BY_CATEGORY[category] || STATUS_META;
  return map[statusKey] || STATUS_META[statusKey] || STATUS_META.done;
}

const CATEGORY_FORM_PROFILE = {
  music: {
    isLight: true,
    titleLabel: '歌曲 / 专辑 *',
    titlePh: '如：晴天 / 梦想家',
    platformShort: '收听平台',
    platformLabel: '🎧 收听平台（可多选）',
    creatorLabel: '歌手 / 乐队',
    genresLabel: '曲风标签',
    genresPh: '如：R&B，独立摇滚',
    hideRegion: true,
    hideSpoiler: true,
    commentPh: '聊聊打动你的旋律或歌词...'
  },
  podcast: {
    isLight: true,
    titleLabel: '播客名称 *',
    titlePh: '如：随机波动',
    platformShort: '收听平台',
    platformLabel: '🎙️ 收听平台（可多选）',
    creatorLabel: '主播',
    genresLabel: '话题标签',
    genresPh: '如：文化，商业，闲聊',
    hideRegion: true,
    hideSpoiler: true,
    commentPh: '写下听感，或推荐入坑单集...'
  },
  game: {
    isLight: true,
    titleLabel: '游戏名称 *',
    titlePh: '如：双人成行 / 星露谷物语',
    platformShort: '游玩平台',
    platformLabel: '🎮 游玩平台（可多选）',
    creatorLabel: '开发 / 发行',
    genresLabel: '游戏类型',
    genresPh: '如：双人联机，种田，解谜',
    hideRegion: true,
    hideSpoiler: false,
    commentPh: '聊聊好玩在哪，或联机体验...'
  },
  novel: {
    titleLabel: '小说名称 *',
    titlePh: '如：十日终焉',
    platformShort: '阅读平台',
    platformLabel: '📖 阅读平台（可多选）',
    creatorLabel: '作者',
    genresLabel: '题材标签',
    genresPh: '如：无限流，悬疑，群像'
  },
  book: {
    titleLabel: '书名 *',
    titlePh: '如：为什么它永无止境',
    platformShort: '阅读渠道',
    platformLabel: '📖 阅读渠道（可多选）',
    creatorLabel: '作者',
    genresLabel: '题材标签',
    genresPh: '如：社科，非虚构，文学'
  }
};

const ATTITUDE_META = {
  recommend: { label: '🌟 强推', cls: 'attitude-recommend' },
  okay: { label: '👌 可看', cls: 'attitude-okay' },
  skip: { label: '💣 快逃', cls: 'attitude-skip' }
};

const COVER_PALETTES = [
  'linear-gradient(155deg, #2A5C43 0%, #1B3B2B 100%)',
  'linear-gradient(155deg, #8F4A38 0%, #5B2B1F 100%)',
  'linear-gradient(155deg, #3A546B 0%, #223342 100%)',
  'linear-gradient(155deg, #6E5338 0%, #443220 100%)',
  'linear-gradient(155deg, #5C496B 0%, #372A42 100%)',
  'linear-gradient(155deg, #2F6168 0%, #1B3B40 100%)'
];

const AI_PROVIDER_PRESETS = [
  { name: 'ChatECNU', baseUrl: 'https://chat.ecnu.edu.cn/open/api/v1', model: 'ecnu-plus' },
  { name: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  { name: '通义千问 (百炼)', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
  { name: '硅基流动', baseUrl: 'https://api.siliconflow.cn/v1', model: 'deepseek-ai/DeepSeek-V3' },
  { name: 'Kimi (月之暗面)', baseUrl: 'https://api.moonshot.cn/v1', model: 'moonshot-v1-8k' },
  { name: 'OpenAI', baseUrl: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
  { name: 'Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.5-flash' }
];

const state = {
  activeTab: 'feed',
  feedLayout: localStorage.getItem('fmd_feed_layout') || 'waterfall',
  feedCategory: 'all',
  feedSearch: '',
  libCategory: 'all',
  libGenre: 'all',
  libSort: 'score',
  meStatusFilter: 'all',
  selectedMonth: '',
  monthlyStats: null,
  partySelectedIds: [],
  partyResult: null,
  openPickerReviewId: null,
  revealedSpoilers: new Set(),
  beforeBackdropClose: null,
  _deepLinkHandled: false,

  currentUser: null,
  storageMode: 'local_file',
  config: {},
  presetStickers: [],
  users: [],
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

function formatFileSize(bytes) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

function parseNetdiskShareText(raw) {
  const text = String(raw || '').trim();
  const urlMatch = text.match(/https?:\/\/[^\s，。；"'<>）)]+/i);
  const url = urlMatch ? urlMatch[0] : '';
  let code = '';
  const pwdParam = url.match(/[?&]pwd=([a-zA-Z0-9]{3,12})/i);
  const codeLabel = text.match(/(?:提取码|访问码|密码|口令)[:：\s]*([a-zA-Z0-9]{3,12})/i);
  if (pwdParam) code = pwdParam[1];
  else if (codeLabel) code = codeLabel[1];
  return { url, accessCode: code };
}

async function uploadResourceBinary(mediaId, file, note = '') {
  const maxMB = state.config?.maxSingleFileMB || 25;
  if (file.size > maxMB * 1024 * 1024) {
    throw new Error(`文件达 ${formatFileSize(file.size)}（直传上限 ${maxMB}MB）。大文件建议传网盘后粘贴分享链接（0 空间占用）！`);
  }
  const qs = new URLSearchParams({
    userId: state.currentUser.id,
    mediaId,
    fileName: file.name,
    note
  });
  const resp = await fetch(`/api/resources/upload-file?${qs.toString()}`, {
    method: 'POST',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file
  });
  const data = await resp.json();
  if (!resp.ok || data.ok === false) {
    throw new Error(data.error || `上传失败 (${resp.status})`);
  }
  return data.resource;
}

// === 工具函数 ===
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toast(msg) {
  const wrap = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function escRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// 渲染正文中的换行安全转义与 @友邻昵称 高亮
function renderRichText(str) {
  let html = esc(str);
  if (!html.includes('@') || !Array.isArray(state.users) || state.users.length === 0) {
    return html;
  }
  const sortedUsers = [...state.users]
    .filter((u) => u && u.nickname)
    .sort((a, b) => String(b.nickname).length - String(a.nickname).length);
  for (const u of sortedUsers) {
    const token = `@${esc(u.nickname)}`;
    const re = new RegExp(escRegex(token), 'gi');
    html = html.replace(re, `<span class="inline-at-tag">${token}</span>`);
  }
  return html;
}

// 多行文本框随换行自动增高
function enableAutoGrow(ta, maxPx = 260) {
  if (!ta) return;
  const resize = () => {
    ta.style.height = 'auto';
    const next = Math.min(maxPx, Math.max(ta.scrollHeight, 36));
    ta.style.height = `${next}px`;
  };
  ta.addEventListener('input', resize);
  setTimeout(resize, 0);
}

// 文本框内输入 @ 或点击 @好友 按钮时弹出候选条并在光标处插入 @昵称
function attachInlineMentionHelper(textarea, { triggerBtn = null, anchorEl = null, placeBefore = false } = {}) {
  if (!textarea) return;
  const others = () => state.users.filter((u) => u && u.id !== state.currentUser?.id);
  const pop = document.createElement('div');
  pop.className = 'inline-mention-pop hidden';
  const targetAnchor = anchorEl || textarea;
  targetAnchor.insertAdjacentElement(placeBefore ? 'beforebegin' : 'afterend', pop);

  let activeRange = null;

  const hidePop = () => {
    pop.classList.add('hidden');
    pop.innerHTML = '';
    activeRange = null;
  };

  const insertNick = (nickname) => {
    const val = textarea.value || '';
    const start = activeRange ? activeRange.start : (textarea.selectionStart ?? val.length);
    const end = activeRange ? activeRange.end : (textarea.selectionEnd ?? val.length);
    const needLeadingSpace = start > 0 && !/[\s\n，。！？、；：（(]/.test(val[start - 1]);
    const token = `${needLeadingSpace ? ' ' : ''}@${nickname} `;
    textarea.value = val.slice(0, start) + token + val.slice(end);
    const nextPos = start + token.length;
    textarea.focus();
    textarea.setSelectionRange(nextPos, nextPos);
    hidePop();
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  };

  const showCandidates = (queryStr, rangeObj) => {
    const q = String(queryStr || '').toLowerCase();
    const list = others().filter((u) => !q || u.nickname.toLowerCase().includes(q));
    if (list.length === 0) {
      hidePop();
      return;
    }
    activeRange = rangeObj;
    pop.innerHTML =
      `<span style="font-size:11.5px;color:var(--text-muted)">提及好友：</span>` +
      list
        .map(
          (u) => `<button type="button" class="inline-mention-chip" data-ins-nick="${esc(u.nickname)}">@${esc(u.nickname)}</button>`
        )
        .join('');
    pop.classList.remove('hidden');
    pop.querySelectorAll('[data-ins-nick]').forEach((b) => {
      b.onmousedown = (ev) => ev.preventDefault();
      b.onclick = () => insertNick(b.getAttribute('data-ins-nick'));
    });
  };

  const checkAtCursor = () => {
    const pos = textarea.selectionStart ?? 0;
    const before = (textarea.value || '').slice(0, pos);
    const m = before.match(/(?:^|[\s\n，。！？、；：（(])@([^\s@，。！？、；：）)\n]{0,16})$/);
    if (!m) {
      hidePop();
      return;
    }
    const query = m[1] || '';
    const atIdx = before.lastIndexOf('@');
    showCandidates(query, { start: atIdx, end: pos });
  };

  textarea.addEventListener('input', checkAtCursor);
  textarea.addEventListener('click', checkAtCursor);
  textarea.addEventListener('keyup', (e) => {
    if (e.key === 'Escape') hidePop();
    else if (['ArrowLeft', 'ArrowRight', 'Backspace'].includes(e.key)) checkAtCursor();
  });
  textarea.addEventListener('blur', () => setTimeout(hidePop, 180));

  if (triggerBtn) {
    triggerBtn.onclick = () => {
      if (others().length === 0) return toast('圈内还没有其他已注册好友哦');
      if (!pop.classList.contains('hidden')) {
        hidePop();
        return;
      }
      const pos = textarea.selectionStart ?? textarea.value.length;
      showCandidates('', { start: pos, end: pos });
      textarea.focus();
    };
  }
}

// === 本地草稿箱与实时自动防丢草稿 ===
function getDraftOwnerKey() {
  return state.currentUser?.id || 'guest';
}

function loadAutoDraft() {
  try {
    const raw = localStorage.getItem(`fmd_autodraft_${getDraftOwnerKey()}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveAutoDraft(data) {
  try {
    localStorage.setItem(`fmd_autodraft_${getDraftOwnerKey()}`, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

function clearAutoDraft() {
  try {
    localStorage.removeItem(`fmd_autodraft_${getDraftOwnerKey()}`);
  } catch {
    // ignore
  }
}

function loadSavedDrafts() {
  try {
    const raw = localStorage.getItem(`fmd_drafts_${getDraftOwnerKey()}`);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function saveSavedDraftsList(list) {
  try {
    localStorage.setItem(`fmd_drafts_${getDraftOwnerKey()}`, JSON.stringify(list.slice(0, 20)));
  } catch {
    // ignore
  }
}

function upsertSavedDraft(draftObj) {
  const list = loadSavedDrafts();
  const id = draftObj.draftId || `dft_${Date.now().toString(36)}`;
  const entry = { ...draftObj, draftId: id, savedAt: new Date().toISOString() };
  const idx = list.findIndex((d) => d.draftId === id);
  if (idx !== -1) list.splice(idx, 1);
  list.unshift(entry);
  saveSavedDraftsList(list);
  return entry;
}

function removeSavedDraft(draftId) {
  if (!draftId) return;
  const list = loadSavedDrafts().filter((d) => d.draftId !== draftId);
  saveSavedDraftsList(list);
}

async function api(path, method = 'GET', body = null) {
  const opts = { method, headers: {} };
  if (body !== null) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const resp = await fetch(path, opts);
  const data = await resp.json();
  if (!resp.ok || data.ok === false) {
    throw new Error(data.error || `请求失败 (${resp.status})`);
  }
  return data;
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

const PLATFORM_PRESETS_BY_CAT = {
  movie: ['电影院', '腾讯视频', '爱奇艺', '优酷', 'B站', 'Netflix (网飞)', 'Disney+', 'Apple TV+', '网盘/自找资源'],
  tv: ['腾讯视频', '爱奇艺', '优酷', '芒果TV', 'B站', 'Netflix (网飞)', 'Disney+', 'Apple TV+', '网盘/自找资源'],
  variety: ['腾讯视频', '爱奇艺', '芒果TV', '优酷', 'B站', 'YouTube', '网盘/自找资源'],
  novel: ['晋江文学城', '起点读书', '番茄小说', '微信读书', '豆瓣阅读', '长佩文学', '网盘/电子书资源'],
  book: ['微信读书', '豆瓣阅读', '实体书', '得到', 'Kindle', '网盘/电子书资源'],
  podcast: ['小宇宙', 'Apple Podcasts', '网易云音乐', 'Spotify', '喜马拉雅', 'B站'],
  music: ['网易云音乐', 'QQ音乐', 'Apple Music', 'Spotify', '汽水音乐', 'B站'],
  game: ['Steam', 'Switch', 'PS5', '手机端', 'WeGame', 'Xbox', '小程序/网页'],
  other: ['B站', '腾讯视频', '微信读书', '小宇宙', '网盘/自找资源']
};

const HALF_STAR_OPTIONS = [5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1, 0.5];

function renderStars(rating, { onDark = false, showNum = true } = {}) {
  const raw = Number(rating);
  if (!Number.isFinite(raw) || raw <= 0) return '';
  const val = Math.min(5, Math.max(0.5, Math.round(raw * 2) / 2));
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (val >= i) stars.push('<span class="star-char full">★</span>');
    else if (val >= i - 0.5) stars.push('<span class="star-char half">★</span>');
    else stars.push('<span class="star-char empty">★</span>');
  }
  const numText = Number.isInteger(val) ? `${val}.0` : val.toFixed(1);
  const numHtml = showNum ? `<span class="star-score-num">${numText}</span>` : '';
  return `<span class="${onDark ? 'stars-on-dark' : ''}">${stars.join('')}${numHtml}</span>`;
}

function getPlatformIcon(cat) {
  if (cat === 'music') return '🎧';
  if (cat === 'podcast') return '🎙️';
  if (cat === 'game') return '🎮';
  if (cat === 'novel' || cat === 'book') return '📖';
  return '📺';
}

function renderPlatformChipsHtml(media, limit = 6) {
  const list = Array.isArray(media?.watchPlatforms) ? media.watchPlatforms.filter(Boolean).slice(0, limit) : [];
  if (!list.length) return '';
  const icon = getPlatformIcon(media?.category);
  return list.map((p) => `<span class="platform-chip">${icon} ${esc(p)}</span>`).join('');
}

function getUser(userId) {
  return state.users.find((u) => u.id === userId) || { nickname: '友邻', avatarColor: '#2A6B4C', avatarUrl: '' };
}

function getMedia(mediaId) {
  return state.mediaItems.find((m) => m.id === mediaId) || null;
}

function renderAvatarHtml(user, cls = 'avatar-md') {
  const u = user || { nickname: '友', avatarColor: '#2A6B4C' };
  const initial = (u.nickname || '友').slice(0, 1);
  if (u.avatarUrl) {
    return `<span class="${cls}" style="background:${esc(u.avatarColor || '#2A6B4C')}"><img src="${esc(u.avatarUrl)}" alt="${esc(u.nickname)}" /></span>`;
  }
  return `<span class="${cls}" style="background:${esc(u.avatarColor || '#2A6B4C')}">${esc(initial)}</span>`;
}

function hashTitlePalette(title, fallbackIdx = 0) {
  if (typeof fallbackIdx === 'number') return COVER_PALETTES[Math.abs(fallbackIdx) % COVER_PALETTES.length];
  let h = 0;
  for (let i = 0; i < String(title).length; i++) h = (h * 31 + String(title).charCodeAt(i)) | 0;
  return COVER_PALETTES[Math.abs(h) % COVER_PALETTES.length];
}

function renderPosterHtml(media, sizeCls = '') {
  const catLabel = CATEGORY_META[media.category]?.label || '作品';
  const bg = hashTitlePalette(media.title, media.paletteIndex);
  const fallbackMarkup = `
    <div class="editorial-cover" style="background:${bg}">
      <span class="ed-cat">${esc(catLabel)}</span>
      <div class="ed-title">${esc(media.title)}</div>
      <span class="ed-year">${esc(media.releaseYear || '精选')}</span>
    </div>
  `;
  if (media.coverUrl) {
    return `
      <div class="poster-box ${sizeCls}">
        <img src="${esc(media.coverUrl)}" alt="${esc(media.title)}" loading="lazy"
             onerror="this.style.display='none';this.nextElementSibling.classList.remove('hidden');" />
        <div class="editorial-cover hidden" style="background:${bg}">
          <span class="ed-cat">${esc(catLabel)}</span>
          <div class="ed-title">${esc(media.title)}</div>
          <span class="ed-year">${esc(media.releaseYear || '精选')}</span>
        </div>
      </div>
    `;
  }
  return `<div class="poster-box ${sizeCls}">${fallbackMarkup}</div>`;
}

// 浏览器端图片自动压缩为轻量 WebP（大幅节省云端空间与微信加载流量）
async function compressImageFile(file, maxWidth = 920, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('不支持的图片格式'));
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxWidth) {
          h = Math.round((h * maxWidth) / w);
          w = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        let dataUrl = canvas.toDataURL('image/webp', quality);
        if (!dataUrl.startsWith('data:image/webp')) {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(',');
  const mimeMatch = parts[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/webp';
  const bstr = atob(parts[1]);
  const u8 = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) u8[i] = bstr.charCodeAt(i);
  return { blob: new Blob([u8], { type: mime }), mime };
}

// 先压缩成几十 KB 的 WebP，再直传至 Supabase Storage 独立图片桶，数据库仅存几十字节 URL，彻底防爆库
async function uploadImageAndGetUrl(file, maxWidth = 920, quality = 0.78) {
  const dataUrl = await compressImageFile(file, maxWidth, quality);
  try {
    const { blob, mime } = dataUrlToBlob(dataUrl);
    const ext = mime.includes('png') ? 'png' : mime.includes('jpeg') || mime.includes('jpg') ? 'jpg' : 'webp';
    const qs = new URLSearchParams({
      userId: state.currentUser?.id || '',
      ext
    });
    const resp = await fetch(`/api/images/upload?${qs.toString()}`, {
      method: 'POST',
      headers: { 'Content-Type': mime },
      body: blob
    });
    const res = await resp.json().catch(() => ({}));
    if (resp.ok && res.ok && res.url) {
      return res.url;
    }
  } catch {
    // 离线或纯内存演示模式回退压缩 DataURL
  }
  return dataUrl;
}

// === 初始化与状态刷新 ===
async function bootstrap() {
  try {
    const savedUserId = localStorage.getItem('fmd_user_id') || '';
    const data = await api(`/api/bootstrap?userId=${encodeURIComponent(savedUserId)}`);
    state.storageMode = data.storageMode;
    state.config = data.config || {};
    state.presetStickers = data.presetStickers || [];
    state.users = data.users || [];
    state.customStickers = data.customStickers || [];
    state.mediaItems = data.mediaItems || [];
    state.reviews = data.reviews || [];
    state.reactions = data.reactions || [];
    state.recommendations = data.recommendations || [];
    state.notifications = data.notifications || [];
    state.resources = data.resources || [];
    state.tasteProfiles = data.tasteProfiles || {};
    state.monthlyDigests = data.monthlyDigests || {};

    const matched = state.users.find((u) => u.id === savedUserId);
    if (matched) {
      state.currentUser = matched;
    } else if (state.config.isDemoSeeded && state.users.length > 0) {
      state.currentUser = state.users[0];
      localStorage.setItem('fmd_user_id', state.currentUser.id);
    } else {
      state.currentUser = null;
    }

    if (state.partySelectedIds.length === 0 && state.users.length >= 2) {
      state.partySelectedIds = state.users.slice(0, 3).map((u) => u.id);
    }

    syncHeaderUI();
    renderActiveTab();

    if (!state._deepLinkHandled) {
      state._deepLinkHandled = true;
      const sp = new URLSearchParams(window.location.search);
      const noteId = sp.get('note');
      const mediaId = sp.get('media');
      if (noteId && state.reviews.some((r) => r.id === noteId)) {
        window.history.replaceState({}, '', window.location.pathname + window.location.hash);
        openReviewNoteModal(noteId);
      } else if (mediaId && state.mediaItems.some((m) => m.id === mediaId)) {
        window.history.replaceState({}, '', window.location.pathname + window.location.hash);
        openMediaDetailModal(mediaId);
      }
    }
  } catch (err) {
    document.getElementById('mainContent').innerHTML =
      `<div class="empty-state">加载失败：${esc(err.message)}</div>`;
  }
}

function syncHeaderUI() {
  const clubTitle = state.config.clubName || '尝尝咸淡';
  document.title = `${clubTitle} · 朋友间的小豆瓣`;
  document.getElementById('clubNameText').textContent = clubTitle;
  const appleMeta = document.getElementById('appleAppTitleMeta');
  if (appleMeta) appleMeta.setAttribute('content', clubTitle);
  document.getElementById('clubSubtitleText').textContent =
    state.config.clubSubtitle || '只属于我们几个人的书影音播客小角落';

  // 正式模式下仅馆主（isAdmin）可见右上角 ⚙️ 设置按钮，彻底防别人误触
  const canManage = Boolean(state.config.isDemoSeeded || state.currentUser?.isAdmin);
  document.getElementById('btnOpenSettings').classList.toggle('hidden', !canManage);

  const demoBadge = document.getElementById('demoBadge');
  const demoBar = document.getElementById('demoSwitcherBar');
  if (state.config.isDemoSeeded) {
    demoBadge.classList.remove('hidden');
    demoBar.classList.remove('hidden');
    const chipsContainer = document.getElementById('demoUserChips');
    chipsContainer.innerHTML = state.users
      .map(
        (u) => `
        <button class="demo-chip ${state.currentUser?.id === u.id ? 'active' : ''}" data-demo-uid="${esc(u.id)}">
          ${esc(u.nickname)}
        </button>`
      )
      .join('');
    chipsContainer.querySelectorAll('[data-demo-uid]').forEach((btn) => {
      btn.onclick = async () => {
        const uid = btn.getAttribute('data-demo-uid');
        const res = await api('/api/auth/login', 'POST', { demoSwitchUserId: uid });
        state.currentUser = res.user;
        localStorage.setItem('fmd_user_id', res.user.id);
        toast(`已切换至「${res.user.nickname}」视角`);
        await bootstrap();
      };
    });
  } else {
    demoBadge.classList.add('hidden');
    demoBar.classList.add('hidden');
  }

  const pendingRecCount = state.currentUser
    ? state.recommendations.filter((r) => r.toUserId === state.currentUser.id && r.status === 'pending').length
    : 0;
  const unreadNotifCount = state.currentUser
    ? state.notifications.filter((n) => !n.read).length
    : 0;
  const totalUnread = pendingRecCount + unreadNotifCount;

  const avEl = document.getElementById('headerAvatar');
  const nameEl = document.getElementById('headerNickname');
  if (state.currentUser) {
    avEl.style.background = state.currentUser.avatarColor || '#2A6B4C';
    avEl.innerHTML = state.currentUser.avatarUrl
      ? `<img src="${esc(state.currentUser.avatarUrl)}" alt="av" />`
      : esc(state.currentUser.nickname.slice(0, 1));
    nameEl.innerHTML = totalUnread > 0
      ? `${esc(state.currentUser.nickname)} <span class="header-unread-badge">${totalUnread}</span>`
      : esc(state.currentUser.nickname);
  } else {
    avEl.style.background = '#8E938B';
    avEl.textContent = '?';
    nameEl.textContent = '登录/加入';
  }

  // 底部「我的小馆」未读红点（合并互动消息 + 待查收投喂）
  const redDot = document.getElementById('inboxRedDot');
  if (totalUnread > 0) {
    redDot.textContent = String(totalUnread);
    redDot.classList.remove('hidden');
  } else {
    redDot.classList.add('hidden');
  }
}

// 2027 羊年新年横幅：挂 5 天，至北京时间 2027-01-05 23:59:59 自动下线
const NY_2027_BANNER_EXPIRES_AT = Date.parse('2027-01-05T23:59:59+08:00');

function syncNewYearBanner() {
  const banner = document.getElementById('newYearBanner');
  if (!banner) return;
  const activeWindow = Date.now() <= NY_2027_BANNER_EXPIRES_AT;
  const dismissed = sessionStorage.getItem('fmd_ny2027_dismissed') === '1';
  const shouldShow = activeWindow && !dismissed && state.activeTab === 'feed';
  banner.classList.toggle('hidden', !shouldShow);
}

function renderActiveTab() {
  document.querySelectorAll('.nav-tab').forEach((btn) => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === state.activeTab);
  });
  syncNewYearBanner();

  if (state.activeTab === 'feed') renderFeedTab();
  else if (state.activeTab === 'library') renderLibraryTab();
  else if (state.activeTab === 'monthly') renderMonthlyTab();
  else if (state.activeTab === 'me') renderMeTab();
}

// === Tab 1: 动态广场（默认小红书双列瀑布流 + 可一键切换单列列表）===
function renderFeedTab() {
  const main = document.getElementById('mainContent');
  const catButtons = Object.entries(CATEGORY_META)
    .filter(([k]) => k !== 'other')
    .map(
      ([k, v]) => `
      <button class="pill-btn ${state.feedCategory === k ? 'active' : ''}" data-feed-cat="${k}">
        ${v.icon} ${v.label}
      </button>`
    )
    .join('');

  const q = state.feedSearch.trim().toLowerCase();
  const sortedReviews = [...state.reviews].sort((a, b) =>
    String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt))
  );

  const filtered = sortedReviews.filter((rev) => {
    const media = getMedia(rev.mediaId);
    if (!media) return false;
    if (state.feedCategory !== 'all' && media.category !== state.feedCategory) return false;
    if (!q) return true;
    const u = getUser(rev.userId);
    const fuTexts = (rev.followUps || []).map((f) => `${f.progressTag || ''} ${f.content || ''}`);
    const hay = [
      media.title,
      media.creator,
      media.regionLanguage,
      ...(media.genres || []),
      ...(media.watchPlatforms || []),
      u.nickname,
      rev.content,
      ...fuTexts
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  let bodyHtml = '';
  if (!filtered.length) {
    bodyHtml = `<div class="empty-state">
         <p style="margin:0 0 10px;font-size:15px;color:var(--text-secondary)">还没有符合条件的动态记录</p>
         <button class="btn-primary" id="btnEmptyPublish">＋ 记下第一笔书影音或播客</button>
       </div>`;
  } else if (state.feedLayout === 'waterfall') {
    const leftCol = [];
    const rightCol = [];
    filtered.forEach((rev, idx) => {
      const card = renderWaterfallCardHtml(rev);
      if (idx % 2 === 0) leftCol.push(card);
      else rightCol.push(card);
    });
    bodyHtml = `
      <div class="wf-masonry">
        <div class="wf-col">${leftCol.join('')}</div>
        <div class="wf-col">${rightCol.join('')}</div>
      </div>`;
  } else {
    bodyHtml = `<div class="feed-list">${filtered.map((rev) => renderReviewCardHtml(rev, { showMediaSnippet: true })).join('')}</div>`;
  }

  main.innerHTML = `
    <div class="filter-bar">${catButtons}</div>
    <div class="search-row">
      <input id="feedSearchInput" class="search-input" type="search"
             placeholder="搜索作品、平台、标签或朋友" value="${esc(state.feedSearch)}" />
      <button id="btnToggleFeedLayout" class="layout-toggle-btn" title="切换布局">
        ${state.feedLayout === 'waterfall' ? '☰ 列表' : '⊞ 双列'}
      </button>
    </div>
    ${bodyHtml}
  `;

  main.querySelectorAll('[data-feed-cat]').forEach((btn) => {
    btn.onclick = () => {
      state.feedCategory = btn.getAttribute('data-feed-cat');
      renderFeedTab();
    };
  });

  document.getElementById('btnToggleFeedLayout').onclick = () => {
    state.feedLayout = state.feedLayout === 'waterfall' ? 'list' : 'waterfall';
    localStorage.setItem('fmd_feed_layout', state.feedLayout);
    renderFeedTab();
  };

  const sInput = document.getElementById('feedSearchInput');
  sInput.oninput = (e) => {
    state.feedSearch = e.target.value;
    renderFeedTab();
    const nextInput = document.getElementById('feedSearchInput');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
    }
  };

  const emptyBtn = document.getElementById('btnEmptyPublish');
  if (emptyBtn) emptyBtn.onclick = () => openPublishModal();

  main.querySelectorAll('[data-open-note]').forEach((card) => {
    card.onclick = () => openReviewNoteModal(card.getAttribute('data-open-note'));
  });

  if (state.feedLayout !== 'waterfall') {
    bindReviewCardEvents(main);
  }
}

function renderWaterfallCardHtml(rev) {
  const user = getUser(rev.userId);
  const media = getMedia(rev.mediaId);
  if (!media) return '';

  const catLabel = CATEGORY_META[media.category]?.label || '作品';
  const statusInfo = getStatusMeta(media.category, rev.watchStatus);
  const attInfo = rev.attitude ? ATTITUDE_META[rev.attitude] : null;
  const followUps = Array.isArray(rev.followUps) ? rev.followUps : [];
  const rxCount = state.reactions.filter((rx) => rx.reviewId === rev.id).length;
  const hasRes = state.resources.some((r) => r.mediaId === media.id);

  // 优先选作品海报；若无海报且初评不含剧透且传了配图，用首张配图；否则生成杂志排版封面
  const nonSpoilerImg = !rev.isSpoiler && Array.isArray(rev.imageUrls) && rev.imageUrls[0] ? rev.imageUrls[0] : '';
  const coverSrc = media.coverUrl || nonSpoilerImg;
  const bg = hashTitlePalette(media.title, media.paletteIndex);

  const coverInner = coverSrc
    ? `<img class="wf-cover-img" src="${esc(coverSrc)}" alt="${esc(media.title)}" loading="lazy"
            onerror="this.style.display='none';this.nextElementSibling.classList.remove('hidden');" />
       <div class="editorial-cover hidden" style="background:${bg}">
         <span class="ed-cat">${esc(catLabel)}</span>
         <div class="ed-title">${esc(media.title)}</div>
         <span class="ed-year">${esc(media.releaseYear || '精选')}</span>
       </div>`
    : `<div class="editorial-cover" style="background:${bg}">
         <span class="ed-cat">${esc(catLabel)}</span>
         <div class="ed-title">${esc(media.title)}</div>
         <span class="ed-year">${esc(media.releaseYear || '精选')}</span>
       </div>`;

  // 摘要优先展示最新一条追评（如有），否则展示初评
  let excerpt = '';
  if (followUps.length > 0) {
    const latestFu = followUps[followUps.length - 1];
    excerpt = latestFu.isSpoiler
      ? '⚠️ 最新追评含剧透 · 点开查看'
      : `【追评】${latestFu.content || '更新了图片'}`;
  } else if (rev.isSpoiler) {
    excerpt = '⚠️ 含剧透评价 · 点击点开详情';
  } else {
    excerpt = rev.content || `${user.nickname}${statusInfo.verb}这部作品`;
  }

  const userAv = user.avatarUrl
    ? `<span class="tiny-av-img" style="background:${esc(user.avatarColor || '#2A6B4C')}"><img src="${esc(user.avatarUrl)}" alt="av" /></span>`
    : `<span class="tiny-av-img" style="background:${esc(user.avatarColor || '#2A6B4C')}">${esc((user.nickname || '友').slice(0, 1))}</span>`;

  const wfPlatIcon = getPlatformIcon(media.category);
  const wfPlatformsHtml =
    Array.isArray(media.watchPlatforms) && media.watchPlatforms.length > 0
      ? `<div class="wf-platforms">${media.watchPlatforms.slice(0, 2).map((p) => `<span class="wf-platform-tag">${wfPlatIcon} ${esc(p)}</span>`).join('')}</div>`
      : '';

  return `
    <article class="wf-card" data-open-note="${esc(rev.id)}">
      <div class="wf-cover-wrap">
        ${coverInner}
        <span class="wf-badge-tl">${esc(catLabel)}${hasRes ? ' · 📦' : ''}</span>
        ${followUps.length > 0 ? `<span class="wf-badge-tr">🔥 追评+${followUps.length}</span>` : ''}
        <div class="wf-cover-shade">
          <span>${attInfo ? attInfo.label : esc(statusInfo.label)}</span>
          <span>${rev.rating ? renderStars(rev.rating, { onDark: true }) : ''}</span>
        </div>
      </div>
      <div class="wf-body">
        <div class="wf-work-title">${esc(media.title)}</div>
        ${wfPlatformsHtml}
        <div class="wf-excerpt">${esc(excerpt)}</div>
        <div class="wf-footer">
          <div class="wf-author">
            ${userAv}
            <span class="wf-author-name">${esc(user.nickname)} · ${esc(statusInfo.label)}</span>
          </div>
          <span class="wf-stats">💬 ${rxCount}</span>
        </div>
      </div>
    </article>
  `;
}

function renderFollowUpsTimelineHtml(rev, canDelete = false) {
  const list = Array.isArray(rev.followUps) ? rev.followUps : [];
  if (list.length === 0) return '';
  return `
    <div class="followup-track">
      ${list
        .map((fu, idx) => {
          const spKey = `fu_${fu.id}`;
          const revealed = state.revealedSpoilers.has(spKey);
          const spCls = fu.isSpoiler ? `spoiler-masked ${revealed ? 'revealed' : ''}` : '';
          const imgs = Array.isArray(fu.imageUrls) && fu.imageUrls.length > 0
            ? `<div class="review-images">${fu.imageUrls.map((u) => `<img src="${esc(u)}" alt="追评图" data-zoom-img="${esc(u)}" />`).join('')}</div>`
            : '';
          return `
            <div class="followup-item">
              <div class="followup-head">
                <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                  <strong style="color:var(--accent)">📌 第 ${idx + 1} 次追评</strong>
                  ${fu.progressTag ? `<span class="followup-tag">${esc(fu.progressTag)}</span>` : ''}
                  ${fu.statusBadge ? `<span class="followup-tag">${esc(fu.statusBadge)}</span>` : ''}
                  <span>${formatDate(fu.createdAt)}</span>
                </div>
                ${canDelete ? `<button type="button" class="btn-secondary" style="padding:1px 6px;font-size:11px" data-del-followup="${esc(fu.id)}" data-fu-rev="${esc(rev.id)}">删除</button>` : ''}
              </div>
              <div class="${spCls}">
                ${fu.isSpoiler ? `<div class="spoiler-banner" data-reveal-spoiler="${esc(spKey)}">⚠️ 本条追评含剧透 · ${revealed ? '点击折叠' : '点击查看'}</div>` : ''}
                <div class="spoiler-inner">
                  ${fu.content ? `<p class="review-text" style="font-size:13.5px">${renderRichText(fu.content)}</p>` : ''}
                  ${imgs}
                </div>
              </div>
            </div>`;
        })
        .join('')}
    </div>`;
}

function renderReviewCardHtml(rev, { showMediaSnippet = true } = {}) {
  const user = getUser(rev.userId);
  const media = getMedia(rev.mediaId);
  if (!media) return '';

  const statusInfo = getStatusMeta(media.category, rev.watchStatus);
  const attInfo = rev.attitude ? ATTITUDE_META[rev.attitude] : null;
  const coReviewsCount = state.reviews.filter((r) => r.mediaId === media.id).length;
  const isMine = state.currentUser?.id === rev.userId;

  // 聚合此评价下的贴纸与跟评
  const revReactions = state.reactions.filter((rx) => rx.reviewId === rev.id);
  const stickerGroups = new Map();
  const comments = [];
  for (const rx of revReactions) {
    if (rx.reactionType === 'comment') {
      comments.push(rx);
    } else {
      const gKey = `${rx.reactionType}::${rx.codeOrStickerId}`;
      if (!stickerGroups.has(gKey)) {
        stickerGroups.set(gKey, {
          type: rx.reactionType,
          code: rx.codeOrStickerId,
          userIds: []
        });
      }
      stickerGroups.get(gKey).userIds.push(rx.userId);
    }
  }

  const stickerPillsHtml = [...stickerGroups.values()]
    .map((g) => {
      const mine = state.currentUser && g.userIds.includes(state.currentUser.id);
      const whoNames = g.userIds.map((id) => getUser(id).nickname).join('、');
      if (g.type === 'preset') {
        const preset = state.presetStickers.find((p) => p.code === g.code) || {
          emoji: '✨',
          label: g.code,
          bg: '#F1EFE9',
          text: '#333'
        };
        return `
          <button class="sticker-pill ${mine ? 'mine' : ''}"
                  style="background:${preset.bg};color:${preset.text}"
                  title="${esc(whoNames)} 贴了此印章"
                  data-toggle-rx="${esc(rev.id)}" data-rx-type="preset" data-rx-code="${esc(g.code)}">
            <span>${preset.emoji}</span>
            <span>${esc(preset.label)}</span>
            <strong>${g.userIds.length}</strong>
          </button>`;
      }
      const cStk = state.customStickers.find((s) => s.id === g.code);
      if (!cStk) return '';
      return `
        <button class="sticker-pill ${mine ? 'mine' : ''}"
                style="background:#F3F2EE;color:#1F221E"
                title="${esc(whoNames)} 贴了「${esc(cStk.name)}」"
                data-toggle-rx="${esc(rev.id)}" data-rx-type="sticker" data-rx-code="${esc(g.code)}">
          <img class="custom-stk-img" src="${esc(cStk.imageUrl)}" alt="${esc(cStk.name)}" />
          <span>${esc(cStk.name)}</span>
          <strong>${g.userIds.length}</strong>
        </button>`;
    })
    .join('');

  const isRevealed = state.revealedSpoilers.has(rev.id);
  const spoilerCls = rev.isSpoiler ? `spoiler-masked ${isRevealed ? 'revealed' : ''}` : '';

  const imagesHtml = Array.isArray(rev.imageUrls) && rev.imageUrls.length > 0
    ? `<div class="review-images">
         ${rev.imageUrls.map((u) => `<img src="${esc(u)}" alt="配图" data-zoom-img="${esc(u)}" />`).join('')}
       </div>`
    : '';

  const pickerOpen = state.openPickerReviewId === rev.id;
  const pickerHtml = pickerOpen ? renderStickerPickerHtml(rev.id) : '';

  const commentsHtml = comments.length > 0
    ? `<div class="comment-list">
         ${comments
           .map((c) => {
             const cu = getUser(c.userId);
             const isMyComment = state.currentUser && state.currentUser.id === c.userId;
             const canDelComment = Boolean(isMyComment || state.currentUser?.isAdmin);
             const cImgs = Array.isArray(c.imageUrls) && c.imageUrls.length > 0
               ? `<div class="comment-imgs">${c.imageUrls.map((u) => `<img src="${esc(u)}" alt="评论配图" data-zoom-img="${esc(u)}" />`).join('')}</div>`
               : '';
             return `
               <div class="comment-item">
                 <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
                   <div class="comment-text-body"><span class="comment-author">${esc(cu.nickname)}：</span>${renderRichText(c.commentText || '')}${c.updatedAt ? ' <span style="font-size:11px;color:var(--text-muted)">(已改)</span>' : ''}</div>
                   <div style="display:flex;gap:7px;flex-shrink:0">
                     ${isMyComment ? `<button type="button" class="text-link-btn accent" data-inline-edit-cmt="${esc(c.id)}">修改</button>` : ''}
                     ${canDelComment ? `<button type="button" class="text-link-btn" data-inline-del-cmt="${esc(c.id)}">删除</button>` : ''}
                   </div>
                 </div>
                 ${cImgs}
                 ${isMyComment ? `
                 <div class="comment-edit-box hidden" id="inlineCmtEdit_${esc(c.id)}">
                   <textarea class="form-textarea" rows="2" enterkeyhint="enter" data-inline-cmt-ta="${esc(c.id)}">${esc(c.commentText || '')}</textarea>
                   <div style="display:flex;justify-content:flex-end;gap:6px">
                     <button type="button" class="btn-secondary" style="padding:3px 10px;font-size:12px" data-inline-cancel-cmt="${esc(c.id)}">取消</button>
                     <button type="button" class="btn-primary" style="padding:3px 11px;font-size:12px" data-inline-save-cmt="${esc(c.id)}">保存</button>
                   </div>
                 </div>` : ''}
               </div>`;
           })
           .join('')}
       </div>`
    : '';

  return `
    <article class="card">
      <div class="feed-header">
        <div class="feed-user">
          ${renderAvatarHtml(user, 'avatar-md')}
          <div class="feed-user-meta">
            <div class="feed-user-line">
              <span class="user-name">${esc(user.nickname)}</span>
              <span class="status-verb">${esc(statusInfo.verb)}</span>
              ${attInfo ? `<span class="attitude-badge ${attInfo.cls}">${attInfo.label}</span>` : ''}
              ${rev.rating ? `<span class="stars-inline">${renderStars(rev.rating)}</span>` : ''}
            </div>
            <span class="time-text">${formatDate(rev.createdAt)}</span>
          </div>
        </div>
        <div style="display:flex;gap:5px">
          ${isMine ? `<button class="btn-primary" style="padding:4px 10px;font-size:12px" data-add-followup="${esc(rev.id)}">＋追评</button>` : ''}
          ${isMine ? `<button class="btn-secondary" style="padding:4px 10px;font-size:12px" data-edit-rev="${esc(rev.id)}">编辑初评</button>` : ''}
        </div>
      </div>

      ${showMediaSnippet ? `
      <div class="media-snippet" data-open-media="${esc(media.id)}">
        ${renderPosterHtml(media)}
        <div class="media-snippet-info">
          <div class="media-title-row">
            <span class="cat-tag">${esc(CATEGORY_META[media.category]?.label || '作品')}</span>
            <span class="media-title">${esc(media.title)}</span>
          </div>
          <div class="media-meta-line">
            ${esc([media.releaseYear, media.regionLanguage, media.creator].filter(Boolean).join(' · ') || '点击查看条目详情')}
          </div>
          <div class="genre-chips">
            ${renderPlatformChipsHtml(media, 3)}
            ${(media.genres || []).slice(0, 4).map((g) => `<span class="genre-chip">${esc(g)}</span>`).join('')}
          </div>
          <div class="co-review-hint">
            👥 圈内共 ${coReviewsCount} 人记录过${state.resources.some((x) => x.mediaId === media.id) ? ` · 📦 含 ${state.resources.filter((x) => x.mediaId === media.id).length} 份共享资源` : ''} · 查看详情 →
          </div>
        </div>
      </div>` : ''}

      ${(rev.content || imagesHtml) ? `
      <div class="review-body ${spoilerCls}" id="revBody_${esc(rev.id)}">
        ${rev.isSpoiler ? `<div class="spoiler-banner" data-reveal-spoiler="${esc(rev.id)}">⚠️ 含剧透预警 · ${isRevealed ? '点击重新折叠' : '点击拨开毛玻璃查看'}</div>` : ''}
        <div class="spoiler-inner">
          ${rev.content ? `<p class="review-text">${renderRichText(rev.content)}</p>` : ''}
          ${imagesHtml}
        </div>
      </div>` : ''}

      ${renderFollowUpsTimelineHtml(rev, Boolean(isMine || state.currentUser?.isAdmin))}
      ${commentsHtml}

      <div class="reaction-bar">
        ${stickerPillsHtml}
        <button class="add-reaction-btn" data-open-picker="${esc(rev.id)}">
          😊 ${pickerOpen ? '收起面板' : '贴表情 / 评论'}
        </button>
      </div>
      ${pickerHtml}
    </article>
  `;
}

function renderStickerPickerHtml(reviewId) {
  const presets = state.presetStickers
    .map(
      (p) => `
      <button class="sticker-pill" style="background:${p.bg};color:${p.text}"
              data-toggle-rx="${esc(reviewId)}" data-rx-type="preset" data-rx-code="${esc(p.code)}">
        <span>${p.emoji}</span><span>${esc(p.label)}</span>
      </button>`
    )
    .join('');

  const customs = state.customStickers
    .map(
      (s) => `
      <button class="sticker-pill" style="background:#fff;color:#1F221E"
              data-toggle-rx="${esc(reviewId)}" data-rx-type="sticker" data-rx-code="${esc(s.id)}">
        <img class="custom-stk-img" src="${esc(s.imageUrl)}" alt="${esc(s.name)}" />
        <span>${esc(s.name)}</span>
      </button>`
    )
    .join('');

  return `
    <div class="sticker-picker-tray">
      <div class="picker-grid">
        ${presets}
        ${customs}
      </div>
      <div id="replyImgsPreview_${esc(reviewId)}" class="composer-img-preview-bar hidden"></div>
      <div class="inline-reply-row" id="inlineReplyRow_${esc(reviewId)}">
        <label class="btn-secondary" style="padding:5px 9px;font-size:13px;background:#fff;cursor:pointer" title="添加图片">
          🖼️
          <input type="file" accept="image/*" multiple class="hidden" data-reply-img-file="${esc(reviewId)}" />
        </label>
        <textarea rows="1" enterkeyhint="enter" placeholder="写评论（可换行，输入 @ 提好友）..." id="replyInput_${esc(reviewId)}"></textarea>
        <button class="btn-primary" style="padding:6px 12px;font-size:12.5px" data-send-reply="${esc(reviewId)}">发送</button>
      </div>
    </div>
  `;
}

function bindReviewCardEvents(container, onAfterMutation = null) {
  const refresh = onAfterMutation || (() => bootstrap());

  container.querySelectorAll('[data-open-media]').forEach((el) => {
    el.onclick = () => openMediaDetailModal(el.getAttribute('data-open-media'));
  });

  container.querySelectorAll('[data-reveal-spoiler]').forEach((el) => {
    el.onclick = () => {
      const id = el.getAttribute('data-reveal-spoiler');
      if (state.revealedSpoilers.has(id)) state.revealedSpoilers.delete(id);
      else state.revealedSpoilers.add(id);
      if (onAfterMutation) onAfterMutation();
      else renderActiveTab();
    };
  });

  container.querySelectorAll('[data-zoom-img]').forEach((img) => {
    img.onclick = (e) => {
      e.stopPropagation();
      const lb = document.getElementById('lightbox');
      document.getElementById('lightboxImg').src = img.getAttribute('data-zoom-img');
      lb.classList.remove('hidden');
    };
  });

  container.querySelectorAll('[data-open-picker]').forEach((btn) => {
    btn.onclick = () => {
      if (!ensureLoggedIn()) return;
      const revId = btn.getAttribute('data-open-picker');
      state.openPickerReviewId = state.openPickerReviewId === revId ? null : revId;
      if (onAfterMutation) onAfterMutation();
      else renderActiveTab();
    };
  });

  container.querySelectorAll('[data-toggle-rx]').forEach((btn) => {
    btn.onclick = async () => {
      if (!ensureLoggedIn()) return;
      const reviewId = btn.getAttribute('data-toggle-rx');
      const reactionType = btn.getAttribute('data-rx-type');
      const codeOrStickerId = btn.getAttribute('data-rx-code');
      try {
        await api('/api/reactions/toggle', 'POST', {
          userId: state.currentUser.id,
          reviewId,
          reactionType,
          codeOrStickerId
        });
        await refresh();
      } catch (err) {
        toast(err.message);
      }
    };
  });

  const pendingReplyImgs = new Map();
  container.querySelectorAll('[data-reply-img-file]').forEach((fileInput) => {
    fileInput.onchange = async (e) => {
      if (!ensureLoggedIn()) return;
      const reviewId = fileInput.getAttribute('data-reply-img-file');
      const arr = pendingReplyImgs.get(reviewId) || [];
      const previewEl = container.querySelector(`#replyImgsPreview_${reviewId}`);
      const renderThumbs = () => {
        if (!previewEl) return;
        previewEl.classList.toggle('hidden', arr.length === 0);
        previewEl.innerHTML = arr
          .map((u, idx) => `<div class="composer-img-thumb"><img src="${esc(u)}" alt="预览" /><button type="button" data-rm-rimg="${idx}">✕</button></div>`)
          .join('');
        previewEl.querySelectorAll('[data-rm-rimg]').forEach((b) => {
          b.onclick = () => {
            arr.splice(Number(b.getAttribute('data-rm-rimg')), 1);
            renderThumbs();
          };
        });
      };
      toast('正在压缩上传截图...');
      for (const f of [...(e.target.files || [])]) {
        if (arr.length >= 3) break;
        arr.push(await uploadImageAndGetUrl(f, 920, 0.78));
      }
      pendingReplyImgs.set(reviewId, arr);
      renderThumbs();
    };
  });

  container.querySelectorAll('[id^="replyInput_"]').forEach((ta) => {
    enableAutoGrow(ta, 120);
    const revId = ta.id.replace('replyInput_', '');
    const rowEl = container.querySelector(`#inlineReplyRow_${revId}`);
    attachInlineMentionHelper(ta, { anchorEl: rowEl || ta, placeBefore: true });
  });

  container.querySelectorAll('[data-send-reply]').forEach((btn) => {
    btn.onclick = async () => {
      if (!ensureLoggedIn()) return;
      const reviewId = btn.getAttribute('data-send-reply');
      const input = container.querySelector(`#replyInput_${reviewId}`);
      const text = input?.value.trim() || '';
      const imageUrls = pendingReplyImgs.get(reviewId) || [];
      if (!text && imageUrls.length === 0) return toast('先写句回复或附张截图吧');
      try {
        await api('/api/reactions/toggle', 'POST', {
          userId: state.currentUser.id,
          reviewId,
          reactionType: 'comment',
          commentText: text,
          imageUrls
        });
        state.openPickerReviewId = null;
        await refresh();
      } catch (err) {
        toast(err.message);
      }
    };
  });

  container.querySelectorAll('[data-inline-edit-cmt]').forEach((btn) => {
    btn.onclick = () => {
      const cid = btn.getAttribute('data-inline-edit-cmt');
      const box = container.querySelector(`#inlineCmtEdit_${cid}`);
      if (!box) return;
      box.classList.toggle('hidden');
      const ta = box.querySelector('textarea');
      if (ta && !box.classList.contains('hidden')) {
        enableAutoGrow(ta, 150);
        if (!ta.dataset.mentionBound) {
          ta.dataset.mentionBound = '1';
          attachInlineMentionHelper(ta);
        }
        ta.focus();
      }
    };
  });

  container.querySelectorAll('[data-inline-cancel-cmt]').forEach((btn) => {
    btn.onclick = () => {
      const cid = btn.getAttribute('data-inline-cancel-cmt');
      container.querySelector(`#inlineCmtEdit_${cid}`)?.classList.add('hidden');
    };
  });

  container.querySelectorAll('[data-inline-save-cmt]').forEach((btn) => {
    btn.onclick = async () => {
      const cid = btn.getAttribute('data-inline-save-cmt');
      const ta = container.querySelector(`[data-inline-cmt-ta="${cid}"]`);
      const text = ta?.value.trim() || '';
      try {
        await api('/api/reactions/update', 'POST', {
          userId: state.currentUser.id,
          reactionId: cid,
          commentText: text
        });
        toast('评论已修改');
        await refresh();
      } catch (err) {
        toast(err.message);
      }
    };
  });

  container.querySelectorAll('[data-inline-del-cmt]').forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm('删除这条评论？')) return;
      try {
        await api('/api/reactions/delete', 'POST', {
          userId: state.currentUser.id,
          reactionId: btn.getAttribute('data-inline-del-cmt')
        });
        toast('已删除评论');
        await refresh();
      } catch (err) {
        toast(err.message);
      }
    };
  });

  container.querySelectorAll('[data-edit-rev]').forEach((btn) => {
    btn.onclick = () => {
      const rev = state.reviews.find((r) => r.id === btn.getAttribute('data-edit-rev'));
      if (!rev) return;
      const media = getMedia(rev.mediaId);
      openPublishModal(media, rev);
    };
  });

  container.querySelectorAll('[data-add-followup]').forEach((btn) => {
    btn.onclick = () => {
      openReviewNoteModal(btn.getAttribute('data-add-followup'), true);
    };
  });

  container.querySelectorAll('[data-del-followup]').forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm('确定删除这条追评吗？')) return;
      try {
        await api('/api/reviews/delete-followup', 'POST', {
          userId: state.currentUser.id,
          reviewId: btn.getAttribute('data-fu-rev'),
          followUpId: btn.getAttribute('data-del-followup')
        });
        toast('已删除追评');
        await refresh();
      } catch (err) {
        toast(err.message);
      }
    };
  });
}

// === Tab 2: 共享片单库（按作品去重聚合）===
function renderLibraryTab() {
  const main = document.getElementById('mainContent');

  // 收集全部出现过的题材标签
  const allGenres = new Set();
  state.mediaItems.forEach((m) => (m.genres || []).forEach((g) => allGenres.add(g)));

  const enrichedItems = state.mediaItems.map((m) => {
    const revs = state.reviews.filter((r) => r.mediaId === m.id);
    const rated = revs.filter((r) => r.rating > 0);
    const avg = rated.length
      ? Number((rated.reduce((s, r) => s + r.rating, 0) / rated.length).toFixed(1))
      : 0;
    return { media: m, revs, avg };
  });

  const filtered = enrichedItems
    .filter(({ media }) => {
      if (state.libCategory !== 'all' && media.category !== state.libCategory) return false;
      if (state.libGenre !== 'all' && !(media.genres || []).includes(state.libGenre)) return false;
      return true;
    })
    .sort((a, b) => {
      if (state.libSort === 'count') return b.revs.length - a.revs.length || b.avg - a.avg;
      if (state.libSort === 'recent') return String(b.media.createdAt).localeCompare(String(a.media.createdAt));
      return b.avg - a.avg || b.revs.length - a.revs.length;
    });

  const catPills = Object.entries(CATEGORY_META)
    .filter(([k]) => k !== 'other')
    .map(
      ([k, v]) => `
      <button class="pill-btn ${state.libCategory === k ? 'active' : ''}" data-lib-cat="${k}">
        ${v.icon} ${v.label}
      </button>`
    )
    .join('');

  const gridHtml = filtered.length
    ? `<div class="library-grid">
         ${filtered
           .map(({ media, revs, avg }) => {
             const avatars = revs
               .slice(0, 4)
               .map((r) => {
                 const u = getUser(r.userId);
                 return `<span class="tiny-av" style="background:${esc(u.avatarColor || '#2A6B4C')}">${esc(u.nickname.slice(0, 1))}</span>`;
               })
               .join('');
             return `
               <div class="lib-card" data-open-media="${esc(media.id)}">
                 ${renderPosterHtml(media, 'grid-poster')}
                 <div class="lib-title">${esc(media.title)}</div>
                 <div class="lib-sub">
                   <span style="color:var(--star-gold);font-weight:700">${avg ? `★ ${avg}` : '待打分'}</span>
                   <div class="avatar-stack">${avatars}</div>
                 </div>
               </div>`;
           })
           .join('')}
       </div>`
    : `<div class="empty-state">该筛选条件下还没有收录作品哦</div>`;

  main.innerHTML = `
    <div class="filter-bar">${catPills}</div>
    <div class="form-row-2" style="margin:8px 0 14px">
      <select id="libGenreSelect" class="form-select" style="padding:7px 10px;font-size:13px">
        <option value="all">全部题材标签 (${allGenres.size})</option>
        ${[...allGenres]
          .map((g) => `<option value="${esc(g)}" ${state.libGenre === g ? 'selected' : ''}>题材：${esc(g)}</option>`)
          .join('')}
      </select>
      <select id="libSortSelect" class="form-select" style="padding:7px 10px;font-size:13px">
        <option value="score" ${state.libSort === 'score' ? 'selected' : ''}>按圈内评分最高</option>
        <option value="count" ${state.libSort === 'count' ? 'selected' : ''}>按最多好友记录</option>
        <option value="recent" ${state.libSort === 'recent' ? 'selected' : ''}>按最新收录时间</option>
      </select>
    </div>
    ${gridHtml}
  `;

  main.querySelectorAll('[data-lib-cat]').forEach((btn) => {
    btn.onclick = () => {
      state.libCategory = btn.getAttribute('data-lib-cat');
      renderLibraryTab();
    };
  });

  document.getElementById('libGenreSelect').onchange = (e) => {
    state.libGenre = e.target.value;
    renderLibraryTab();
  };
  document.getElementById('libSortSelect').onchange = (e) => {
    state.libSort = e.target.value;
    renderLibraryTab();
  };
  main.querySelectorAll('[data-open-media]').forEach((card) => {
    card.onclick = () => openMediaDetailModal(card.getAttribute('data-open-media'));
  });
}

// === Tab 3: 月榜与 AI 灵感中心 ===
async function renderMonthlyTab() {
  const main = document.getElementById('mainContent');
  if (!state.selectedMonth) {
    // 默认选最近一个有记录的月份
    const latestRev = [...state.reviews].sort((a, b) =>
      String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt))
    )[0];
    state.selectedMonth = latestRev
      ? String(latestRev.updatedAt || latestRev.createdAt).slice(0, 7)
      : new Date().toISOString().slice(0, 7);
  }

  main.innerHTML = `<div class="loading-state">正在统计小馆榜单...</div>`;
  try {
    const res = await api(`/api/monthly?month=${encodeURIComponent(state.selectedMonth)}`);
    const stats = res.stats;
    state.monthlyStats = stats;

    const monthOptions = [
      ...stats.availableMonths.map(
        (m) => `<option value="${esc(m)}" ${state.selectedMonth === m ? 'selected' : ''}>📅 ${esc(m)} 月度榜单</option>`
      ),
      `<option value="all" ${state.selectedMonth === 'all' ? 'selected' : ''}>🌟 全时段总榜</option>`
    ].join('');

    const digestText =
      stats.digestComment?.text ||
      '点击下方「AI 撰写月评」，让 AI 主编根据本月大家的打分与吐槽生成专属朋友圈观察语！';

    const consensusHtml = stats.consensusTop.length
      ? stats.consensusTop
          .map(
            (item, idx) => `
          <div class="rank-row" data-open-media="${esc(item.mediaId)}">
            <span class="rank-num ${idx < 3 ? `top${idx + 1}` : ''}">${idx + 1}</span>
            <div style="flex:1;min-width:0">
              <div style="font-weight:650;font-size:14px">${esc(item.title)}
                <span class="cat-tag" style="margin-left:4px">${esc(CATEGORY_META[item.category]?.label || '')}</span>
              </div>
              <div style="font-size:12px;color:var(--text-muted)">
                ${item.recommendCount} 人强推 · 共 ${item.reviewCount} 位友邻记录
              </div>
            </div>
            <div style="color:var(--star-gold);font-weight:700;font-size:14px">
              ${item.avgRating ? `★ ${item.avgRating}` : '强推'}
            </div>
          </div>`
          )
          .join('')
      : `<div style="color:var(--text-muted);font-size:13px;padding:10px 0">该月份暂无高分作品记录</div>`;

    const controversyHtml = stats.controversyTop.length
      ? stats.controversyTop
          .map(
            (item) => `
          <div class="rank-row" data-open-media="${esc(item.mediaId)}">
            <span class="rank-num" style="background:#FEE2E2;color:#991B1B">⚡</span>
            <div style="flex:1;min-width:0">
              <div style="font-weight:650;font-size:14px">${esc(item.title)}</div>
              <div style="font-size:12px;color:var(--text-secondary)">
                ${item.reviewers.map((r) => `${esc(r.nickname)}(${r.rating ? r.rating + '★' : '未打分'})`).join(' vs ')}
              </div>
            </div>
            <span class="attitude-badge attitude-skip">分差 ${item.spread} 星</span>
          </div>`
          )
          .join('')
      : `<div style="color:var(--text-muted);font-size:13px;padding:8px 0">本月大家出奇一致，还没有吵起来的分歧作品～</div>`;

    const activeUsersHtml = stats.activeUsers.length
      ? `<div style="display:flex;flex-wrap:wrap;gap:10px">
           ${stats.activeUsers
             .map(
               (u, i) => `
             <div style="display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:12px;background:var(--bg-page);border:1px solid var(--border-light)">
               ${renderAvatarHtml(u, 'mini-avatar')}
               <div>
                 <div style="font-size:13px;font-weight:650">${i === 0 ? '👑 ' : ''}${esc(u.nickname)}</div>
                 <div style="font-size:11.5px;color:var(--text-muted)">记录 ${u.count} 部</div>
               </div>
             </div>`
             )
             .join('')}
         </div>`
      : `<div style="color:var(--text-muted);font-size:13px">暂无打卡记录</div>`;

    // 聚会多人选片区
    const partyUserPills = state.users
      .map((u) => {
        const sel = state.partySelectedIds.includes(u.id);
        return `
          <button class="seg-item ${sel ? 'active' : ''}" data-party-uid="${esc(u.id)}">
            ${esc(u.nickname)}
          </button>`;
      })
      .join('');

    const partyResultHtml = state.partyResult
      ? `<div style="margin-top:12px;padding:12px;border-radius:12px;background:var(--bg-page);border:1px solid var(--border-light)">
           <div style="font-weight:700;font-size:13.5px;color:var(--accent);margin-bottom:8px">✨ ${esc(state.partyResult.headline)}</div>
           ${(state.partyResult.picks || [])
             .map(
               (p) => `
             <div style="padding:7px 0;border-top:1px dashed var(--border-light)">
               <div style="font-weight:650;font-size:14px">《${esc(p.title)}》 <span class="cat-tag">${esc(CATEGORY_META[p.category]?.label || p.category)}</span></div>
               <div style="font-size:12.5px;color:var(--text-secondary);margin-top:2px">${esc(p.reason)}</div>
             </div>`
             )
             .join('')}
         </div>`
      : '';

    main.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px">
        <select id="monthPickerSelect" class="form-select" style="flex:1;font-weight:650">
          ${monthOptions}
        </select>
        <button id="btnExportPoster" class="btn-primary" style="white-space:nowrap">📸 导出月报长图</button>
      </div>

      <div class="digest-box">
        <div class="section-title" style="margin-bottom:6px">
          <span>🎙️ 小馆月刊 · AI 观察室</span>
          <button id="btnGenDigest" class="btn-secondary" style="padding:4px 10px;font-size:12px;background:#fff">✨ AI 撰写月评</button>
        </div>
        <p style="margin:0;font-size:13.5px;color:var(--text-main);line-height:1.6">${esc(digestText)}</p>
      </div>

      <div class="card" style="margin-bottom:14px">
        <h3 class="section-title">🏆 圈内共识好物榜</h3>
        ${consensusHtml}
      </div>

      <div class="card" style="margin-bottom:14px">
        <h3 class="section-title">⚡ 友邻分歧辩论榜</h3>
        ${controversyHtml}
      </div>

      <div class="card" style="margin-bottom:14px">
        <h3 class="section-title">🐝 阅片读书劳模榜</h3>
        ${activeUsersHtml}
      </div>

      <div class="card">
        <h3 class="section-title">🍿 AI 聚会选片终结者</h3>
        <p style="margin:0 0 10px;font-size:12.5px;color:var(--text-secondary)">
          周末聚餐不知道合看什么？勾选在场的好友，AI 会避开大家已看过的条目并算出你们口味的最大公约数：
        </p>
        <div class="seg-group" style="margin-bottom:10px">${partyUserPills}</div>
        <div style="display:flex;gap:8px">
          <input id="partySceneInput" class="form-input" placeholder="可选场景：如 吃火锅配的爆笑下饭片..." />
          <button id="btnRunPartyAi" class="btn-primary" style="white-space:nowrap">✨ 求推荐</button>
        </div>
        ${partyResultHtml}
      </div>
    `;

    document.getElementById('monthPickerSelect').onchange = (e) => {
      state.selectedMonth = e.target.value;
      renderMonthlyTab();
    };

    document.getElementById('btnGenDigest').onclick = async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'AI 思考中...';
      try {
        await api('/api/ai/monthly-digest', 'POST', { month: state.selectedMonth });
        toast('月度观察语已更新');
        renderMonthlyTab();
      } catch (err) {
        toast(err.message);
        btn.disabled = false;
        btn.textContent = '✨ AI 撰写月评';
      }
    };

    document.getElementById('btnExportPoster').onclick = () => exportMonthlyPosterImage(stats);

    main.querySelectorAll('[data-open-media]').forEach((row) => {
      row.onclick = () => openMediaDetailModal(row.getAttribute('data-open-media'));
    });

    main.querySelectorAll('[data-party-uid]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-party-uid');
        if (state.partySelectedIds.includes(id)) {
          state.partySelectedIds = state.partySelectedIds.filter((x) => x !== id);
        } else {
          state.partySelectedIds.push(id);
        }
        renderMonthlyTab();
      };
    });

    document.getElementById('btnRunPartyAi').onclick = async (e) => {
      const btn = e.currentTarget;
      if (state.partySelectedIds.length < 2) return toast('请至少勾选 2 位在场朋友');
      const sceneNote = document.getElementById('partySceneInput').value.trim();
      btn.disabled = true;
      btn.textContent = 'AI 合算中...';
      try {
        const r = await api('/api/ai/party', 'POST', {
          userIds: state.partySelectedIds,
          sceneNote
        });
        state.partyResult = r.result;
        renderMonthlyTab();
      } catch (err) {
        toast(err.message);
        btn.disabled = false;
        btn.textContent = '✨ 求推荐';
      }
    };
  } catch (err) {
    main.innerHTML = `<div class="empty-state">加载月榜失败：${esc(err.message)}</div>`;
  }
}

// 使用 Canvas 绘制高清「朋友圈月刊分享海报」供保存发微信群
function exportMonthlyPosterImage(stats) {
  const canvas = document.createElement('canvas');
  const W = 720;
  const H = 1040;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 纸感底色
  ctx.fillStyle = '#F7F5EE';
  ctx.fillRect(0, 0, W, H);

  // 顶部松石绿报头
  ctx.fillStyle = '#2A6B4C';
  ctx.fillRect(36, 36, W - 72, 148);

  ctx.fillStyle = '#FAF9F5';
  ctx.font = 'bold 34px "PingFang SC", sans-serif';
  ctx.fillText(`${state.config.clubName || '友邻小馆'} · 月度书影音月刊`, 68, 98);
  ctx.font = '20px "PingFang SC", sans-serif';
  ctx.fillStyle = '#CFE6D9';
  const periodLabel = stats.month === 'all' ? '全时段精选总榜' : `${stats.month} 月度朋友圈精神食粮盘点`;
  ctx.fillText(`${periodLabel}  |  本月共 ${stats.totalActivities} 条友邻记录`, 68, 144);

  // AI 观察语框
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(36, 208, W - 72, 175);
  ctx.strokeStyle = '#DCE3DC';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 208, W - 72, 175);

  ctx.fillStyle = '#2A6B4C';
  ctx.font = 'bold 20px "PingFang SC", sans-serif';
  ctx.fillText('🎙️ 本月圈子观察', 64, 246);

  ctx.fillStyle = '#2D312B';
  ctx.font = '18px "PingFang SC", sans-serif';
  const digest = stats.digestComment?.text || '愿我们永远有好书好剧好播客可聊，绝不踩雷！';
  wrapCanvasText(ctx, digest, 64, 282, W - 128, 28, 3);

  // 共识神作 Top 4
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(36, 406, W - 72, 390);
  ctx.strokeRect(36, 406, W - 72, 390);

  ctx.fillStyle = '#1F221E';
  ctx.font = 'bold 22px "PingFang SC", sans-serif';
  ctx.fillText('🏆 圈内共识高分好物榜', 64, 450);

  const topItems = stats.consensusTop.slice(0, 4);
  if (topItems.length === 0) {
    ctx.fillStyle = '#8E938B';
    ctx.font = '18px "PingFang SC", sans-serif';
    ctx.fillText('本月大家还在蓄力看片中～', 64, 505);
  } else {
    topItems.forEach((it, idx) => {
      const y = 505 + idx * 74;
      ctx.fillStyle = idx === 0 ? '#FDE68A' : '#EFECE4';
      ctx.fillRect(64, y - 28, 38, 38);
      ctx.fillStyle = '#1F221E';
      ctx.font = 'bold 20px "PingFang SC", sans-serif';
      ctx.fillText(String(idx + 1), 77, y - 2);

      const cat = CATEGORY_META[it.category]?.label || '作品';
      ctx.font = 'bold 21px "PingFang SC", sans-serif';
      ctx.fillText(`《${it.title.slice(0, 16)}》`, 118, y - 4);
      ctx.font = '16px "PingFang SC", sans-serif';
      ctx.fillStyle = '#6B7068';
      ctx.fillText(`${cat} · ${it.recommendCount}人强推 / ${it.reviewCount}人记录`, 124, y + 22);

      ctx.fillStyle = '#D9822B';
      ctx.font = 'bold 22px "PingFang SC", sans-serif';
      ctx.fillText(it.avgRating ? `★ ${it.avgRating}` : '强推', W - 150, y);
    });
  }

  // 劳模榜底部卡
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(36, 818, W - 72, 140);
  ctx.strokeRect(36, 818, W - 72, 140);
  ctx.fillStyle = '#1F221E';
  ctx.font = 'bold 21px "PingFang SC", sans-serif';
  ctx.fillText('🐝 本月精神食粮劳模', 64, 860);

  ctx.font = '19px "PingFang SC", sans-serif';
  ctx.fillStyle = '#2A6B4C';
  const mvpLine = stats.activeUsers.length
    ? stats.activeUsers.map((u, i) => `${i === 0 ? '👑 ' : ''}${u.nickname} (${u.count}部)`).join('   ·   ')
    : '虚位以待';
  ctx.fillText(mvpLine.slice(0, 38), 64, 910);

  ctx.fillStyle = '#8E938B';
  ctx.font = '15px "PingFang SC", sans-serif';
  ctx.fillText('Generated by 友邻小馆 · 朋友间的私密书影音角落', 185, 1002);

  const pngUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `${state.config.clubName || '友邻小馆'}_${stats.month}_月报.png`;
  link.href = pngUrl;
  link.click();
  toast('📸 月报海报已生成并下载，可直接发到微信群啦！');
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const chars = [...String(text)];
  let line = '';
  let lineCount = 0;
  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, y);
        return;
      }
      ctx.fillText(line, x, y);
      line = chars[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, y);
}

// === Tab 4: 我的小馆（个人资料 + 待吃安利箱 + AI 口味画像 + 表情包工坊）===
function renderMeTab() {
  const main = document.getElementById('mainContent');
  if (!state.currentUser) {
    main.innerHTML = `
      <div class="empty-state">
        <h3 style="margin:0 0 8px;color:var(--text-main)">欢迎来到「${esc(state.config.clubName || '友邻小馆')}」</h3>
        <p style="margin:0 0 16px;font-size:13.5px">输入朋友圈专属邀请码即可创建你的头像与昵称，和朋友们一起记录书影音播客</p>
        <button class="btn-primary" id="btnMeLogin">🔑 登录 / 凭邀请码加入</button>
      </div>`;
    document.getElementById('btnMeLogin').onclick = () => openAuthModal();
    return;
  }

  const me = state.currentUser;
  const myReviews = state.reviews.filter((r) => r.userId === me.id);
  const inboxRecs = state.recommendations.filter((r) => r.toUserId === me.id);
  const sentRecs = state.recommendations.filter((r) => r.fromUserId === me.id);
  const taste = state.tasteProfiles[me.id] || null;

  const inboxHtml = inboxRecs.length
    ? inboxRecs
        .map((rec) => {
          const fromU = getUser(rec.fromUserId);
          const media = getMedia(rec.mediaId);
          if (!media) return '';
          const badge =
            rec.status === 'pending'
              ? `<span class="attitude-badge attitude-okay">🔔 新投喂</span>`
              : rec.status === 'reviewed'
                ? `<span class="attitude-badge attitude-recommend">🎉 已交作业</span>`
                : `<span class="genre-chip">已收进想看</span>`;
          return `
            <div style="padding:11px;border-radius:12px;background:var(--bg-page);border:1px solid var(--border-light);margin-bottom:9px">
              <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
                <div style="font-size:13px">
                  <strong>${esc(fromU.nickname)}</strong> 投喂给你
                  <strong style="color:var(--accent);cursor:pointer" data-open-media="${esc(media.id)}">《${esc(media.title)}》</strong>
                </div>
                ${badge}
              </div>
              <div style="font-size:13px;color:var(--text-secondary);margin-bottom:8px">“${esc(rec.note)}”</div>
              <div style="display:flex;gap:8px">
                ${rec.status === 'pending' ? `<button class="btn-secondary" style="padding:5px 11px;font-size:12px" data-accept-rec="${esc(rec.id)}">📥 收下码住想看</button>` : ''}
                <button class="btn-primary" style="padding:5px 11px;font-size:12px" data-review-rec="${esc(media.id)}">✍️ 我看完了，去打分回执</button>
              </div>
            </div>`;
        })
        .join('')
    : `<div style="font-size:13px;color:var(--text-muted)">暂时还没有好友单独 @ 投喂你，快去动态广场给别人种草吧！</div>`;

  const sentFeedbackHtml = sentRecs.length
    ? `<div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--border-light);font-size:12.5px;color:var(--text-secondary)">
         <strong>我投喂出去的安利回音：</strong>
         ${sentRecs
           .slice(0, 5)
           .map((r) => {
             const toU = getUser(r.toUserId);
             const m = getMedia(r.mediaId);
             const st = r.status === 'reviewed' ? '🎉 已吃安利并打分' : r.status === 'accepted' ? '📥 已码住想看' : '⏳ 待查收';
             return `<div style="margin-top:4px">→ 投喂给 <strong>${esc(toU.nickname)}</strong>《${esc(m?.title || '')}》：${st}</div>`;
           })
           .join('')}
       </div>`
    : '';

  const tasteHtml = taste
    ? `<div>
         <div class="genre-chips" style="margin-bottom:8px">
           ${(taste.tasteTags || []).map((t) => `<span class="attitude-badge attitude-recommend"># ${esc(t)}</span>`).join('')}
         </div>
         <p style="margin:0 0 10px;font-size:13.5px;color:var(--text-main)">${esc(taste.tasteSummary)}</p>
         <div style="display:flex;flex-direction:column;gap:7px">
           ${(taste.aiRecommendations || [])
             .map(
               (item) => `
             <div style="padding:9px 11px;border-radius:10px;background:#fff;border:1px solid var(--border-light);display:flex;justify-content:space-between;align-items:center;gap:10px">
               <div>
                 <div style="font-weight:650;font-size:13.5px">《${esc(item.title)}》 <span class="cat-tag">${esc(CATEGORY_META[item.category]?.label || item.category)}</span></div>
                 <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">${esc(item.reason)}</div>
               </div>
               <button class="btn-secondary" style="white-space:nowrap;padding:5px 9px;font-size:12px"
                       data-quick-wish-title="${esc(item.title)}" data-quick-wish-cat="${esc(item.category || 'movie')}">＋想看</button>
             </div>`
             )
             .join('')}
         </div>
       </div>`
    : `<p style="margin:0;font-size:13px;color:var(--text-secondary)">记录几部你喜欢的电影、小说或播客后，点击右上角按钮让 AI 学习你的专属口味并推荐相似好物。</p>`;

  const filteredMyRevs = myReviews.filter(
    (r) => state.meStatusFilter === 'all' || r.watchStatus === state.meStatusFilter
  );

  const myNotifs = state.notifications || [];
  const unreadNotifCnt = myNotifs.filter((n) => !n.read).length;
  const kindLabelMap = {
    comment_review: '评论了你的推荐',
    mention_review: '在推荐语里 @ 了你',
    mention_followup: '在追评里 @ 了你',
    mention_comment: '在评论里 @ 了你',
    direct_recommend: '向你投喂了安利'
  };
  const notifsHtml = myNotifs.length
    ? myNotifs
        .slice(0, 15)
        .map((n) => {
          const actor = getUser(n.fromUserId);
          const media = getMedia(n.mediaId);
          return `
            <div class="notif-item ${n.read ? '' : 'unread'}" data-open-notif="${esc(n.id)}" data-notif-rev="${esc(n.reviewId || '')}" data-notif-media="${esc(n.mediaId || '')}">
              <div style="display:flex;gap:8px;min-width:0;flex:1">
                ${!n.read ? '<span class="notif-unread-dot"></span>' : ''}
                <div style="min-width:0;flex:1">
                  <div style="font-size:13px">
                    <strong>${esc(actor.nickname)}</strong> ${esc(kindLabelMap[n.kind] || '与你互动了')}
                    <strong style="color:var(--accent)">${media ? `《${esc(media.title)}》` : ''}</strong>
                  </div>
                  ${n.snippet ? `<div style="font-size:12.5px;color:var(--text-secondary);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">“${esc(n.snippet)}”</div>` : ''}
                </div>
              </div>
              <span style="font-size:11.5px;color:var(--text-muted);flex-shrink:0">${formatDate(n.createdAt)}</span>
            </div>`;
        })
        .join('')
    : `<div style="font-size:13px;color:var(--text-muted)">有人评论你的帖子或在推荐语/评论里 @ 你时，都会第一时间出现在这里</div>`;

  const savedDrafts = loadSavedDrafts();
  const autoDft = loadAutoDraft();
  const hasAutoDft = Boolean(autoDft && (autoDft.title || autoDft.content || (autoDft.imageUrls && autoDft.imageUrls.length)));
  const draftsCardHtml = (savedDrafts.length > 0 || hasAutoDft)
    ? `<div class="card" style="margin-bottom:14px">
         <h3 class="section-title">📂 我的草稿箱 (${savedDrafts.length + (hasAutoDft ? 1 : 0)})</h3>
         ${hasAutoDft ? `
           <div class="draft-row" style="margin-bottom:6px;background:#FEF9EC;border-color:#F1DFB6">
             <div style="min-width:0;flex:1;cursor:pointer" id="btnMeResumeAutoDraft">
               <div style="font-size:13px;font-weight:650">📝 ${esc(autoDft.title || '未命名草稿')} <span class="genre-chip">自动保存</span></div>
               <div style="font-size:12px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc((autoDft.content || '点击继续编辑').slice(0, 42))}</div>
             </div>
             <button type="button" class="btn-primary" style="padding:4px 10px;font-size:12px" id="btnMeOpenAutoDraft">继续写</button>
           </div>` : ''}
         ${savedDrafts
           .map(
             (d) => `
             <div class="draft-row" style="margin-bottom:6px">
               <div style="min-width:0;flex:1;cursor:pointer" data-me-load-draft="${esc(d.draftId)}">
                 <div style="font-size:13px;font-weight:650">${esc(d.title || '未填作品名')} <span class="cat-tag">${esc(CATEGORY_META[d.category]?.label || '作品')}</span></div>
                 <div style="font-size:12px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc((d.content || '暂无正文').slice(0, 42))}</div>
               </div>
               <div style="display:flex;gap:5px;flex-shrink:0">
                 <button type="button" class="btn-primary" style="padding:4px 10px;font-size:12px" data-me-load-draft="${esc(d.draftId)}">继续写</button>
                 <button type="button" class="btn-secondary" style="padding:4px 8px;font-size:12px" data-me-del-draft="${esc(d.draftId)}">✕</button>
               </div>
             </div>`
           )
           .join('')}
       </div>`
    : '';

  main.innerHTML = `
    <div class="card" style="margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:12px">
      <div style="display:flex;align-items:center;gap:12px">
        ${renderAvatarHtml(me, 'avatar-md')}
        <div>
          <div style="font-weight:700;font-size:16px">${esc(me.nickname)}</div>
          <div style="font-size:12.5px;color:var(--text-secondary)">${esc(me.bio || '还没有写个人口味签名～')}</div>
        </div>
      </div>
      <div style="display:flex;gap:6px">
        <button id="btnEditProfile" class="btn-secondary" style="padding:6px 11px;font-size:12px">编辑资料</button>
        <button id="btnSwitchAccount" class="btn-secondary" style="padding:6px 11px;font-size:12px">切换账号</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:14px">
      <div class="section-title" style="gap:8px;flex-wrap:wrap">
        <span>🔔 互动消息${unreadNotifCnt > 0 ? ` (${unreadNotifCnt} 条未读)` : ''}</span>
        <div style="display:flex;align-items:center;gap:6px">
          <button type="button" id="btnQuickBindWx" class="${me.hasWxPush ? 'pill-btn' : 'btn-secondary'}" style="padding:3px 10px;font-size:12px;${me.hasWxPush ? 'border-color:#B7D7C5;background:var(--bg-accent-soft);color:var(--accent);font-weight:650' : ''}">${me.hasWxPush ? '✓ 微信通知已开' : '💬 开启微信通知'}</button>
          ${unreadNotifCnt > 0 ? `<button id="btnReadAllNotifs" class="btn-secondary" style="padding:3px 10px;font-size:12px">全部已读</button>` : ''}
        </div>
      </div>
      ${notifsHtml}
    </div>

    <div class="card" style="margin-bottom:14px">
      <h3 class="section-title">📮 待吃安利箱（专程投喂）</h3>
      ${inboxHtml}
      ${sentFeedbackHtml}
    </div>

    ${draftsCardHtml}

    <div class="digest-box" style="margin-bottom:14px">
      <div class="section-title">
        <span>✨ AI 个人口味画像与相似私荐</span>
        <button id="btnRefreshTaste" class="btn-secondary" style="padding:4px 10px;font-size:12px;background:#fff">🔄 AI 分析口味</button>
      </div>
      ${tasteHtml}
    </div>

    <div class="card" style="margin-bottom:14px">
      <div class="section-title">
        <span>😊 圈内专属表情包工坊 (${state.customStickers.length})</span>
        <button id="btnUploadSticker" class="btn-secondary" style="padding:4px 10px;font-size:12px">＋ 上传新梗图</button>
      </div>
      <p style="margin:0 0 8px;font-size:12px;color:var(--text-muted)">上传朋友间的搞笑梗图或表情包，大家都能在任何作品评价下面盖章互动：</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${state.customStickers.length
          ? state.customStickers
              .map(
                (s) => `
              <span class="sticker-pill" style="background:var(--bg-page)">
                <img class="custom-stk-img" src="${esc(s.imageUrl)}" alt="${esc(s.name)}" />
                <span>${esc(s.name)}</span>
              </span>`
              )
              .join('')
          : `<span style="font-size:12.5px;color:var(--text-muted)">暂未上传自定义图片表情包（内置 8 款趣味文字印章已默认可用）</span>`}
      </div>
    </div>

    <div class="card">
      <h3 class="section-title">🗂️ 我的书影音档案 (${myReviews.length})</h3>
      <div class="filter-bar" style="margin-bottom:10px">
        ${[
          ['all', `全部 (${myReviews.length})`],
          ['done', `看完 (${myReviews.filter((r) => r.watchStatus === 'done').length})`],
          ['doing', `在追 (${myReviews.filter((r) => r.watchStatus === 'doing').length})`],
          ['wish', `想看 (${myReviews.filter((r) => r.watchStatus === 'wish').length})`],
          ['dropped', `弃坑 (${myReviews.filter((r) => r.watchStatus === 'dropped').length})`]
        ]
          .map(
            ([k, label]) =>
              `<button class="pill-btn ${state.meStatusFilter === k ? 'active' : ''}" data-me-st="${k}">${label}</button>`
          )
          .join('')}
      </div>
      ${filteredMyRevs.length
        ? filteredMyRevs
            .map((r) => {
              const m = getMedia(r.mediaId);
              if (!m) return '';
              return `
                <div class="rank-row" data-open-my-note="${esc(r.id)}">
                  <div style="flex:1;min-width:0">
                    <div style="font-weight:650;font-size:14px">
                      <span class="cat-tag">${esc(CATEGORY_META[m.category]?.label || '')}</span>
                      ${esc(m.title)}
                      ${(r.followUps?.length || 0) > 0 ? `<span class="followup-tag">追评×${r.followUps.length}</span>` : ''}
                    </div>
                    <div style="font-size:12px;color:var(--text-secondary);margin-top:2px">
                      ${esc(getStatusMeta(m.category, r.watchStatus).label)}
                      ${r.rating ? ` · ${renderStars(r.rating)}` : ''}
                      ${r.content ? ` · ${esc(r.content.slice(0, 32))}` : ''}
                    </div>
                  </div>
                  <div style="display:flex;gap:5px">
                    <button class="btn-primary" style="padding:4px 9px;font-size:12px" data-followup-my-rev="${esc(r.id)}">＋追评</button>
                    <button class="btn-secondary" style="padding:4px 9px;font-size:12px" data-edit-my-rev="${esc(r.id)}">改初评</button>
                  </div>
                </div>`;
            })
            .join('')
        : `<div style="font-size:13px;color:var(--text-muted);padding:12px 0">该分类下还没有记录</div>`}
    </div>
  `;

  document.getElementById('btnEditProfile').onclick = () => openProfileEditModal();
  document.getElementById('btnSwitchAccount').onclick = () => openAuthModal();
  document.getElementById('btnUploadSticker').onclick = () => openStickerUploadModal();

  document.getElementById('btnRefreshTaste').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'AI 学习中...';
    try {
      await api('/api/ai/taste', 'POST', { userId: me.id, force: true });
      toast('✨ 已更新你的个人口味画像与推荐');
      await bootstrap();
    } catch (err) {
      toast(err.message);
      btn.disabled = false;
      btn.textContent = '🔄 AI 分析口味';
    }
  };

  main.querySelectorAll('[data-accept-rec]').forEach((btn) => {
    btn.onclick = async () => {
      await api('/api/recommendations/accept', 'POST', {
        userId: me.id,
        recommendationId: btn.getAttribute('data-accept-rec')
      });
      toast('已收入你的「想看」清单！');
      await bootstrap();
    };
  });

  main.querySelectorAll('[data-review-rec]').forEach((btn) => {
    btn.onclick = () => {
      const m = getMedia(btn.getAttribute('data-review-rec'));
      const existing = state.reviews.find((r) => r.userId === me.id && r.mediaId === m?.id);
      openPublishModal(m, existing || { watchStatus: 'done', attitude: 'recommend', rating: 5 });
    };
  });

  main.querySelectorAll('[data-quick-wish-title]').forEach((btn) => {
    btn.onclick = () => {
      openPublishModal(
        {
          title: btn.getAttribute('data-quick-wish-title'),
          category: btn.getAttribute('data-quick-wish-cat')
        },
        { watchStatus: 'wish', content: '来自 AI 口味私荐，先码住！' }
      );
    };
  });

  main.querySelectorAll('[data-me-st]').forEach((btn) => {
    btn.onclick = () => {
      state.meStatusFilter = btn.getAttribute('data-me-st');
      renderMeTab();
    };
  });

  main.querySelectorAll('[data-open-media]').forEach((el) => {
    el.onclick = () => openMediaDetailModal(el.getAttribute('data-open-media'));
  });

  main.querySelectorAll('[data-open-my-note]').forEach((el) => {
    el.onclick = () => openReviewNoteModal(el.getAttribute('data-open-my-note'));
  });

  main.querySelectorAll('[data-followup-my-rev]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      openReviewNoteModal(btn.getAttribute('data-followup-my-rev'), true);
    };
  });

  main.querySelectorAll('[data-edit-my-rev]').forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const rev = state.reviews.find((r) => r.id === btn.getAttribute('data-edit-my-rev'));
      if (rev) openPublishModal(getMedia(rev.mediaId), rev);
    };
  });

  const btnReadAll = document.getElementById('btnReadAllNotifs');
  if (btnReadAll) {
    btnReadAll.onclick = async () => {
      state.notifications.forEach((n) => { n.read = true; });
      syncHeaderUI();
      renderMeTab();
      await api('/api/notifications/read', 'POST', { userId: me.id, all: true }).catch(() => {});
    };
  }

  document.getElementById('btnQuickBindWx')?.addEventListener('click', () => openProfileEditModal(true));

  main.querySelectorAll('[data-open-notif]').forEach((el) => {
    el.onclick = () => {
      const nid = el.getAttribute('data-open-notif');
      const targetRevId = el.getAttribute('data-notif-rev');
      const targetMediaId = el.getAttribute('data-notif-media');
      const foundN = state.notifications.find((x) => x.id === nid);
      if (foundN && !foundN.read) {
        foundN.read = true;
        syncHeaderUI();
        api('/api/notifications/read', 'POST', { userId: me.id, notificationId: nid }).catch(() => {});
      }
      if (targetRevId && state.reviews.some((r) => r.id === targetRevId)) {
        openReviewNoteModal(targetRevId);
      } else if (targetMediaId && state.mediaItems.some((m) => m.id === targetMediaId)) {
        openMediaDetailModal(targetMediaId);
      } else {
        toast('原内容已被删除');
        renderMeTab();
      }
    };
  });

  const resumeAuto = () => openPublishModal();
  document.getElementById('btnMeResumeAutoDraft')?.addEventListener('click', resumeAuto);
  document.getElementById('btnMeOpenAutoDraft')?.addEventListener('click', resumeAuto);

  main.querySelectorAll('[data-me-load-draft]').forEach((el) => {
    el.onclick = () => {
      const d = loadSavedDrafts().find((x) => x.draftId === el.getAttribute('data-me-load-draft'));
      if (d) openPublishModal(null, null, d);
    };
  });

  main.querySelectorAll('[data-me-del-draft]').forEach((btn) => {
    btn.onclick = () => {
      removeSavedDraft(btn.getAttribute('data-me-del-draft'));
      toast('已移除草稿');
      renderMeTab();
    };
  });
}

// === 模态框 0：小红书式单篇评价笔记详情（初评 + 时间线追评 + 表情包 + 底部评论盖楼）===
function openReviewNoteModal(reviewId, autoOpenFollowUp = false) {
  const rev = state.reviews.find((r) => r.id === reviewId);
  if (!rev) return;
  const media = getMedia(rev.mediaId);
  if (!media) return;

  if (state.currentUser) {
    const unreadForThis = state.notifications.filter((n) => n.reviewId === rev.id && !n.read);
    if (unreadForThis.length > 0) {
      unreadForThis.forEach((n) => { n.read = true; });
      syncHeaderUI();
      if (state.activeTab === 'me') renderMeTab();
      api('/api/notifications/read', 'POST', { userId: state.currentUser.id, reviewId: rev.id }).catch(() => {});
    }
  }
  const author = getUser(rev.userId);
  const isMine = state.currentUser?.id === rev.userId;
  const statusInfo = getStatusMeta(media.category, rev.watchStatus);
  const attInfo = rev.attitude ? ATTITUDE_META[rev.attitude] : null;

  const coReviewsCount = state.reviews.filter((r) => r.mediaId === media.id).length;
  const resCount = state.resources.filter((x) => x.mediaId === media.id).length;

  const revReactions = state.reactions.filter((rx) => rx.reviewId === rev.id);
  const stickerGroups = new Map();
  const comments = [];
  for (const rx of revReactions) {
    if (rx.reactionType === 'comment') {
      comments.push(rx);
    } else {
      const gKey = `${rx.reactionType}::${rx.codeOrStickerId}`;
      if (!stickerGroups.has(gKey)) {
        stickerGroups.set(gKey, { type: rx.reactionType, code: rx.codeOrStickerId, userIds: [] });
      }
      stickerGroups.get(gKey).userIds.push(rx.userId);
    }
  }

  const activeStickersHtml = [...stickerGroups.values()]
    .map((g) => {
      const mine = state.currentUser && g.userIds.includes(state.currentUser.id);
      const who = g.userIds.map((id) => getUser(id).nickname).join('、');
      if (g.type === 'preset') {
        const p = state.presetStickers.find((x) => x.code === g.code) || { emoji: '✨', label: g.code, bg: '#F1EFE9', text: '#333' };
        return `<button class="sticker-pill ${mine ? 'mine' : ''}" style="background:${p.bg};color:${p.text}" title="${esc(who)}" data-note-rx="preset" data-note-code="${esc(g.code)}"><span>${p.emoji}</span><span>${esc(p.label)}</span><strong>${g.userIds.length}</strong></button>`;
      }
      const cs = state.customStickers.find((s) => s.id === g.code);
      if (!cs) return '';
      return `<button class="sticker-pill ${mine ? 'mine' : ''}" style="background:#F3F2EE;color:#1F221E" title="${esc(who)}" data-note-rx="sticker" data-note-code="${esc(g.code)}"><img class="custom-stk-img" src="${esc(cs.imageUrl)}" alt="stk" /><span>${esc(cs.name)}</span><strong>${g.userIds.length}</strong></button>`;
    })
    .join('');

  const allStickerChoicesHtml = [
    ...state.presetStickers.map(
      (p) => `<button class="sticker-pill" style="background:${p.bg};color:${p.text}" data-note-rx="preset" data-note-code="${esc(p.code)}"><span>${p.emoji}</span><span>${esc(p.label)}</span></button>`
    ),
    ...state.customStickers.map(
      (s) => `<button class="sticker-pill" style="background:#fff;color:#1F221E" data-note-rx="sticker" data-note-code="${esc(s.id)}"><img class="custom-stk-img" src="${esc(s.imageUrl)}" alt="stk" /><span>${esc(s.name)}</span></button>`
    )
  ].join('');

  const isRevealed = state.revealedSpoilers.has(rev.id);
  const spoilerCls = rev.isSpoiler ? `spoiler-masked ${isRevealed ? 'revealed' : ''}` : '';
  const imagesHtml = Array.isArray(rev.imageUrls) && rev.imageUrls.length > 0
    ? `<div class="review-images" style="margin-top:10px">${rev.imageUrls.map((u) => `<img src="${esc(u)}" alt="配图" style="width:128px;height:128px" data-zoom-img="${esc(u)}" />`).join('')}</div>`
    : '';

  const sheet = openModal(`
    <div class="modal-head">
      <div style="display:flex;align-items:center;gap:9px">
        ${renderAvatarHtml(author, 'avatar-md')}
        <div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <strong style="font-size:14.5px">${esc(author.nickname)}</strong>
            <span class="status-verb">${esc(statusInfo.verb)}</span>
            ${attInfo ? `<span class="attitude-badge ${attInfo.cls}">${attInfo.label}</span>` : ''}
            ${rev.rating ? `<span class="stars-inline">${renderStars(rev.rating)}</span>` : ''}
          </div>
          <div class="time-text">初评于 ${formatDate(rev.createdAt)}</div>
        </div>
      </div>
      <button class="close-btn" data-close-modal>✕</button>
    </div>

    <!-- 关联作品横幅：点击可去查看同作品下所有人的评价和共享电子书/网盘 -->
    <div class="media-snippet" id="noteJumpMedia">
      ${renderPosterHtml(media)}
      <div class="media-snippet-info">
        <div class="media-title-row">
          <span class="cat-tag">${esc(CATEGORY_META[media.category]?.label || '作品')}</span>
          <span class="media-title">${esc(media.title)}</span>
        </div>
        <div class="media-meta-line">
          ${esc([media.releaseYear, media.regionLanguage, media.creator].filter(Boolean).join(' · '))}
        </div>
        ${(media.watchPlatforms?.length || media.genres?.length) ? `<div class="genre-chips">${renderPlatformChipsHtml(media, 4)}${(media.genres || []).slice(0, 3).map((g) => `<span class="genre-chip">${esc(g)}</span>`).join('')}</div>` : ''}
        <div class="co-review-hint">
          👥 查看该作品全部 ${coReviewsCount} 人评价${resCount ? ` & 📦 ${resCount} 份资源` : ' & 传资源'} →
        </div>
      </div>
    </div>

    <!-- 初评正文 -->
    <div class="review-body ${spoilerCls}" style="margin:12px 0">
      ${rev.isSpoiler ? `<div class="spoiler-banner" data-note-spoiler="${esc(rev.id)}">⚠️ 初评含剧透 · ${isRevealed ? '点击折叠' : '点击拨开查看'}</div>` : ''}
      <div class="spoiler-inner">
        <p class="review-text" style="font-size:15px;line-height:1.65">${rev.content ? renderRichText(rev.content) : '（未写初评文字）'}</p>
        ${imagesHtml}
      </div>
    </div>

    <!-- 时间线追评列表 -->
    ${renderFollowUpsTimelineHtml(rev, Boolean(isMine || state.currentUser?.isAdmin))}

    <!-- 操作按钮行：作者本人可写追评/改初评；其他好友可一键也去评这部 -->
    <div style="display:flex;gap:8px;margin:12px 0">
      ${isMine
        ? `<button type="button" id="btnToggleFuComposer" class="btn-primary" style="flex:1">➕ 写追评</button>
           <button type="button" id="btnNoteEditOrig" class="btn-secondary">改初评</button>`
        : `<button type="button" id="btnAlsoReviewMedia" class="btn-secondary" style="width:100%">✍️ 写我的评价</button>`}
    </div>

    <!-- 作者专属：追加追评展开面板 -->
    ${isMine ? `
    <div id="fuComposerBox" class="card ${autoOpenFollowUp ? '' : 'hidden'}" style="background:var(--bg-accent-soft);border-color:#B7D7C5;margin-bottom:12px">
      <div style="font-weight:700;font-size:13.5px;color:var(--accent);margin-bottom:8px">📌 写追评</div>
      <div class="form-row-2">
        <div class="form-group" style="margin-bottom:8px">
          <label class="form-label">进度标签</label>
          <input id="fuProgressTag" class="form-input" placeholder="如：看到一半 / 二刷" />
        </div>
        <div class="form-group" style="margin-bottom:8px">
          <label class="form-label">更新状态</label>
          <select id="fuNewStatus" class="form-select">
            ${['done', 'doing', 'wish', 'dropped'].map((k) => `<option value="${k}" ${rev.watchStatus === k ? 'selected' : ''}>${getStatusMeta(media.category, k).label}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-row-2" style="margin-bottom:8px">
        <div>
          <label class="form-label">当前态度</label>
          <select id="fuNewAtt" class="form-select">
            ${Object.entries(ATTITUDE_META).map(([k, v]) => `<option value="${k}" ${(rev.attitude || 'recommend') === k ? 'selected' : ''}>${v.label}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="form-label">当前评分</label>
          <select id="fuNewRating" class="form-select">
            ${HALF_STAR_OPTIONS.map((n) => `<option value="${n}" ${Number(rev.rating || 5) === n ? 'selected' : ''}>★ ${n.toFixed(1)} 分</option>`).join('')}
          </select>
        </div>
      </div>
      <textarea id="fuContent" class="form-textarea" rows="3" enterkeyhint="enter" placeholder="补充新的感受（可换行，输入 @ 提好友）..."></textarea>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:7px;flex-wrap:wrap;gap:8px">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <label class="btn-secondary" style="padding:4px 9px;font-size:12px;background:#fff;cursor:pointer">
            📷 附图
            <input id="fuImgFile" type="file" accept="image/*" multiple class="hidden" />
          </label>
          <button type="button" id="btnFuInsertAt" class="btn-secondary" style="padding:4px 9px;font-size:12px;background:#fff">@好友</button>
          <label style="font-size:12px;color:#9A6316;cursor:pointer;display:flex;align-items:center;gap:3px">
            <input type="checkbox" id="fuSpoiler" /> 含剧透
          </label>
        </div>
        <button type="button" id="btnSubmitFollowUp" class="btn-primary">发布追评</button>
      </div>
      <div id="fuImgsPreview" class="review-images"></div>
    </div>` : ''}

    <!-- 表情包贴纸互动区 -->
    <div style="padding:10px 0;border-top:1px dashed var(--border-light)">
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">
        ${activeStickersHtml}
        <button type="button" id="btnNoteToggleStickerTray" class="add-reaction-btn">😊 贴个表情印章</button>
      </div>
      <div id="noteStickerTray" class="sticker-picker-tray hidden">
        <div class="picker-grid" style="margin-bottom:0">${allStickerChoicesHtml}</div>
      </div>
    </div>

    <!-- 小红书式友邻评论盖楼区 -->
    <div class="xhs-comments-section">
      <h4 style="margin:0 0 8px;font-size:13.5px;color:var(--text-secondary)">💬 友邻评论讨论 (${comments.length})</h4>
      ${comments.length
        ? comments
            .map((c) => {
              const cu = getUser(c.userId);
              const isMyC = Boolean(state.currentUser && state.currentUser.id === c.userId);
              const canDelC = Boolean(isMyC || state.currentUser?.isAdmin);
              const cImgs = Array.isArray(c.imageUrls) && c.imageUrls.length > 0
                ? `<div class="comment-imgs">${c.imageUrls.map((u) => `<img src="${esc(u)}" alt="评论截图" data-zoom-img="${esc(u)}" />`).join('')}</div>`
                : '';
              return `
                <div class="xhs-comment-row">
                  ${renderAvatarHtml(cu, 'mini-avatar')}
                  <div style="flex:1;min-width:0">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
                      <span style="font-size:12.5px;font-weight:650;color:var(--text-secondary)">${esc(cu.nickname)} <span style="font-weight:400;color:var(--text-muted);margin-left:4px">${formatDate(c.createdAt)}${c.updatedAt ? ' · 已改' : ''}</span></span>
                      <div style="display:flex;gap:9px;flex-shrink:0">
                        <button type="button" class="text-link-btn accent" data-reply-nick="${esc(cu.nickname)}">回复</button>
                        ${isMyC ? `<button type="button" class="text-link-btn accent" data-edit-comment="${esc(c.id)}">修改</button>` : ''}
                        ${canDelC ? `<button type="button" class="text-link-btn" data-del-comment="${esc(c.id)}">删除</button>` : ''}
                      </div>
                    </div>
                    ${c.commentText ? `<div class="comment-text-body" style="font-size:13.5px;color:var(--text-main);margin-top:2px">${renderRichText(c.commentText)}</div>` : ''}
                    ${cImgs}
                    ${isMyC ? `
                    <div class="comment-edit-box hidden" id="noteEditCmt_${esc(c.id)}">
                      <textarea class="form-textarea" rows="2" enterkeyhint="enter" data-note-cmt-ta="${esc(c.id)}">${esc(c.commentText || '')}</textarea>
                      <div style="display:flex;justify-content:flex-end;gap:6px">
                        <button type="button" class="btn-secondary" style="padding:3px 10px;font-size:12px" data-cancel-edit-cmt="${esc(c.id)}">取消</button>
                        <button type="button" class="btn-primary" style="padding:3px 11px;font-size:12px" data-save-edit-cmt="${esc(c.id)}">保存</button>
                      </div>
                    </div>` : ''}
                  </div>
                </div>`;
            })
            .join('')
        : `<div style="font-size:12.5px;color:var(--text-muted);padding:10px 0">还没有评论，来聊聊吧～</div>`}
    </div>

    <!-- 吸底带图评论发送框 -->
    <div class="xhs-sticky-composer-wrap">
      <div id="noteCommentImgsPreview" class="composer-img-preview-bar hidden"></div>
      <div class="xhs-sticky-composer" id="noteStickyComposerRow" style="align-items:flex-end">
        <label class="btn-secondary" style="border-radius:99px;padding:7px 11px;background:var(--bg-page);cursor:pointer;flex-shrink:0" title="添加图片">
          🖼️
          <input id="noteCommentImgFile" type="file" accept="image/*" multiple class="hidden" />
        </label>
        <textarea id="noteCommentInput" class="form-textarea" rows="1" enterkeyhint="enter" style="border-radius:16px;resize:none;padding:8px 12px;min-height:36px;max-height:112px" placeholder="写评论（可换行，输入 @ 提好友）..."></textarea>
        <button type="button" id="btnNoteSendComment" class="btn-primary" style="border-radius:99px;white-space:nowrap">发送</button>
      </div>
    </div>
  `);

  sheet.querySelector('#noteJumpMedia').onclick = () => openMediaDetailModal(media.id);

  sheet.querySelectorAll('[data-note-spoiler], [data-reveal-spoiler]').forEach((el) => {
    el.onclick = () => {
      const key = el.getAttribute('data-note-spoiler') || el.getAttribute('data-reveal-spoiler');
      if (state.revealedSpoilers.has(key)) state.revealedSpoilers.delete(key);
      else state.revealedSpoilers.add(key);
      openReviewNoteModal(rev.id);
    };
  });

  sheet.querySelectorAll('[data-zoom-img]').forEach((img) => {
    img.onclick = (e) => {
      e.stopPropagation();
      document.getElementById('lightboxImg').src = img.getAttribute('data-zoom-img');
      document.getElementById('lightbox').classList.remove('hidden');
    };
  });

  sheet.querySelectorAll('[data-del-followup]').forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm('确定删除这条追评吗？')) return;
      await api('/api/reviews/delete-followup', 'POST', {
        userId: state.currentUser.id,
        reviewId: rev.id,
        followUpId: btn.getAttribute('data-del-followup')
      });
      toast('已删除追评');
      await bootstrap();
      openReviewNoteModal(rev.id);
    };
  });

  const btnToggleFu = sheet.querySelector('#btnToggleFuComposer');
  if (btnToggleFu) {
    const fuBox = sheet.querySelector('#fuComposerBox');
    const fuTa = sheet.querySelector('#fuContent');
    enableAutoGrow(fuTa, 220);
    attachInlineMentionHelper(fuTa, { triggerBtn: sheet.querySelector('#btnFuInsertAt') });
    const fuImages = [];
    btnToggleFu.onclick = () => {
      fuBox.classList.toggle('hidden');
      if (!fuBox.classList.contains('hidden')) {
        fuTa?.focus();
      }
    };
    if (autoOpenFollowUp) {
      setTimeout(() => fuTa?.focus(), 80);
    }
    sheet.querySelector('#btnNoteEditOrig').onclick = () => openPublishModal(media, rev);

    const paintFuImgs = () => {
      const p = sheet.querySelector('#fuImgsPreview');
      p.innerHTML = fuImages
        .map((u, i) => `<div style="position:relative"><img src="${esc(u)}" alt="fu" /><button type="button" data-rm-fu="${i}" style="position:absolute;top:2px;right:2px;width:18px;height:18px;border-radius:50%;border:none;background:rgba(0,0,0,0.65);color:#fff;font-size:10px">✕</button></div>`)
        .join('');
      p.querySelectorAll('[data-rm-fu]').forEach((b) => {
        b.onclick = () => {
          fuImages.splice(Number(b.getAttribute('data-rm-fu')), 1);
          paintFuImgs();
        };
      });
    };

    sheet.querySelector('#fuImgFile').onchange = async (e) => {
      toast('正在压缩并上传图片...');
      for (const f of [...(e.target.files || [])]) {
        if (fuImages.length >= 4) break;
        fuImages.push(await uploadImageAndGetUrl(f, 920, 0.78));
      }
      paintFuImgs();
    };

    sheet.querySelector('#btnSubmitFollowUp').onclick = async (e) => {
      const btn = e.currentTarget;
      const content = sheet.querySelector('#fuContent').value.trim();
      if (!content && fuImages.length === 0) return toast('先写点追评感受或传张图吧');
      btn.disabled = true;
      btn.textContent = '发布中...';
      try {
        await api('/api/reviews/add-followup', 'POST', {
          userId: state.currentUser.id,
          reviewId: rev.id,
          progressTag: sheet.querySelector('#fuProgressTag').value.trim(),
          newWatchStatus: sheet.querySelector('#fuNewStatus').value,
          newAttitude: sheet.querySelector('#fuNewAtt').value,
          newRating: Number(sheet.querySelector('#fuNewRating').value),
          content,
          imageUrls: fuImages,
          isSpoiler: sheet.querySelector('#fuSpoiler').checked
        });
        toast('📌 追评已追加！');
        await bootstrap();
        openReviewNoteModal(rev.id);
      } catch (err) {
        toast(err.message);
        btn.disabled = false;
        btn.textContent = '✅ 发布追评';
      }
    };
  }

  const btnAlso = sheet.querySelector('#btnAlsoReviewMedia');
  if (btnAlso) {
    btnAlso.onclick = () => {
      if (!ensureLoggedIn()) return;
      const myExisting = state.reviews.find((r) => r.userId === state.currentUser.id && r.mediaId === media.id);
      openPublishModal(media, myExisting || null);
    };
  }

  sheet.querySelector('#btnNoteToggleStickerTray').onclick = () => {
    if (!ensureLoggedIn()) return;
    sheet.querySelector('#noteStickerTray').classList.toggle('hidden');
  };

  sheet.querySelectorAll('[data-note-rx]').forEach((btn) => {
    btn.onclick = async () => {
      if (!ensureLoggedIn()) return;
      await api('/api/reactions/toggle', 'POST', {
        userId: state.currentUser.id,
        reviewId: rev.id,
        reactionType: btn.getAttribute('data-note-rx'),
        codeOrStickerId: btn.getAttribute('data-note-code')
      });
      await bootstrap();
      openReviewNoteModal(rev.id);
    };
  });

  const cInput = sheet.querySelector('#noteCommentInput');
  enableAutoGrow(cInput, 112);
  attachInlineMentionHelper(cInput, {
    anchorEl: sheet.querySelector('#noteStickyComposerRow'),
    placeBefore: true
  });

  sheet.querySelectorAll('[data-reply-nick]').forEach((btn) => {
    btn.onclick = () => {
      const nick = btn.getAttribute('data-reply-nick');
      const prefix = `回复 @${nick} ：`;
      cInput.value = cInput.value ? `${prefix}${cInput.value}` : prefix;
      cInput.focus();
      cInput.dispatchEvent(new Event('input', { bubbles: true }));
    };
  });

  sheet.querySelectorAll('[data-edit-comment]').forEach((btn) => {
    btn.onclick = () => {
      const cid = btn.getAttribute('data-edit-comment');
      const box = sheet.querySelector(`#noteEditCmt_${cid}`);
      if (!box) return;
      box.classList.toggle('hidden');
      const ta = box.querySelector('textarea');
      if (ta && !box.classList.contains('hidden')) {
        enableAutoGrow(ta, 160);
        if (!ta.dataset.mentionBound) {
          ta.dataset.mentionBound = '1';
          attachInlineMentionHelper(ta);
        }
        ta.focus();
      }
    };
  });

  sheet.querySelectorAll('[data-cancel-edit-cmt]').forEach((btn) => {
    btn.onclick = () => {
      const cid = btn.getAttribute('data-cancel-edit-cmt');
      sheet.querySelector(`#noteEditCmt_${cid}`)?.classList.add('hidden');
    };
  });

  sheet.querySelectorAll('[data-save-edit-cmt]').forEach((btn) => {
    btn.onclick = async () => {
      const cid = btn.getAttribute('data-save-edit-cmt');
      const ta = sheet.querySelector(`[data-note-cmt-ta="${cid}"]`);
      const text = ta?.value.trim() || '';
      try {
        await api('/api/reactions/update', 'POST', {
          userId: state.currentUser.id,
          reactionId: cid,
          commentText: text
        });
        toast('评论已修改');
        await bootstrap();
        openReviewNoteModal(rev.id);
      } catch (err) {
        toast(err.message);
      }
    };
  });

  sheet.querySelectorAll('[data-del-comment]').forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm('删除这条评论？')) return;
      await api('/api/reactions/delete', 'POST', {
        userId: state.currentUser.id,
        reactionId: btn.getAttribute('data-del-comment')
      });
      await bootstrap();
      openReviewNoteModal(rev.id);
    };
  });

  const noteCommentImages = [];
  const noteImgPreview = sheet.querySelector('#noteCommentImgsPreview');
  const paintNoteCommentImgs = () => {
    noteImgPreview.classList.toggle('hidden', noteCommentImages.length === 0);
    noteImgPreview.innerHTML = noteCommentImages
      .map((u, idx) => `<div class="composer-img-thumb"><img src="${esc(u)}" alt="评论图" /><button type="button" data-rm-cimg="${idx}">✕</button></div>`)
      .join('');
    noteImgPreview.querySelectorAll('[data-rm-cimg]').forEach((b) => {
      b.onclick = () => {
        noteCommentImages.splice(Number(b.getAttribute('data-rm-cimg')), 1);
        paintNoteCommentImgs();
      };
    });
  };

  sheet.querySelector('#noteCommentImgFile').onchange = async (e) => {
    if (!ensureLoggedIn()) return;
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    toast('正在压缩并上传截图...');
    for (const f of files) {
      if (noteCommentImages.length >= 3) {
        toast('每条评论最多附 3 张截图哦');
        break;
      }
      noteCommentImages.push(await uploadImageAndGetUrl(f, 920, 0.78));
    }
    paintNoteCommentImgs();
    e.target.value = '';
  };

  const submitNoteComment = async () => {
    if (!ensureLoggedIn()) return;
    const text = cInput.value.trim();
    if (!text && noteCommentImages.length === 0) return toast('先写句评论或附张截图吧');
    const sendBtn = sheet.querySelector('#btnNoteSendComment');
    sendBtn.disabled = true;
    try {
      await api('/api/reactions/toggle', 'POST', {
        userId: state.currentUser.id,
        reviewId: rev.id,
        reactionType: 'comment',
        commentText: text,
        imageUrls: noteCommentImages
      });
      toast('💬 评论已发出');
      await bootstrap();
      openReviewNoteModal(rev.id);
    } catch (err) {
      toast(err.message);
      sendBtn.disabled = false;
    }
  };
  sheet.querySelector('#btnNoteSendComment').onclick = submitNoteComment;
  cInput.onkeydown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      submitNoteComment();
    }
  };
}

// === 模态框管理 ===
function requestCloseModal() {
  if (typeof state.beforeBackdropClose === 'function') {
    const allow = state.beforeBackdropClose();
    if (allow === false) return;
  }
  closeModal();
}

function openModal(html) {
  state.beforeBackdropClose = null;
  const backdrop = document.getElementById('modalBackdrop');
  const sheet = document.getElementById('modalSheet');
  sheet.innerHTML = html;
  backdrop.classList.remove('hidden');
  sheet.querySelectorAll('[data-close-modal]').forEach((b) => {
    b.onclick = () => requestCloseModal();
  });
  return sheet;
}

function closeModal() {
  state.beforeBackdropClose = null;
  document.getElementById('modalBackdrop').classList.add('hidden');
  document.getElementById('modalSheet').innerHTML = '';
}

function ensureLoggedIn() {
  if (state.currentUser) return true;
  toast('请先登录或用邀请码创建你的友邻账号');
  openAuthModal();
  return false;
}

// === 模态框 1：作品详情页（同条目多人评价聚合 + @好友投喂）===
function openMediaDetailModal(mediaId) {
  const media = getMedia(mediaId);
  if (!media) return;

  const itemReviews = state.reviews
    .filter((r) => r.mediaId === media.id)
    .sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));

  const rated = itemReviews.filter((r) => r.rating > 0);
  const avg = rated.length
    ? (rated.reduce((s, r) => s + r.rating, 0) / rated.length).toFixed(1)
    : null;
  const recCnt = itemReviews.filter((r) => r.attitude === 'recommend').length;
  const skipCnt = itemReviews.filter((r) => r.attitude === 'skip' || r.watchStatus === 'dropped').length;
  const wishCnt = itemReviews.filter((r) => r.watchStatus === 'wish').length;
  const myRev = state.currentUser
    ? itemReviews.find((r) => r.userId === state.currentUser.id)
    : null;

  const otherFriends = state.users.filter((u) => u.id !== state.currentUser?.id);

  const sheet = openModal(`
    <div class="modal-head">
      <h2>作品档案与友邻评价</h2>
      <button class="close-btn" data-close-modal>✕</button>
    </div>

    <div style="display:flex;gap:14px;margin-bottom:14px">
      ${renderPosterHtml(media, 'lg')}
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
          <span class="cat-tag">${esc(CATEGORY_META[media.category]?.label || '作品')}</span>
          <h3 style="margin:0;font-size:17px">${esc(media.title)}</h3>
        </div>
        <div style="font-size:12.5px;color:var(--text-secondary);margin-top:5px">
          ${esc([media.releaseYear, media.regionLanguage, media.creator].filter(Boolean).join(' · ') || '友邻收录条目')}
        </div>
        <div class="genre-chips" style="margin-top:7px;align-items:center">
          ${renderPlatformChipsHtml(media, 6)}
          ${(media.genres || []).map((g) => `<span class="genre-chip">${esc(g)}</span>`).join('')}
          <button type="button" id="btnQuickEditPlatforms" class="add-reaction-btn" style="padding:1px 8px;font-size:11px">${getPlatformIcon(media.category)} ${media.watchPlatforms?.length ? '改平台' : '+ 平台'}</button>
        </div>
        <div style="margin-top:10px;padding:8px 11px;border-radius:10px;background:var(--bg-page);font-size:12.5px">
          <strong style="color:var(--star-gold);font-size:15px">${avg ? `★ ${avg}` : '暂无评分'}</strong>
          <span style="margin-left:8px;color:var(--text-secondary)">
            ${recCnt} 人强推 · ${wishCnt} 人想看${skipCnt ? ` · ${skipCnt} 人排雷` : ''}
          </span>
        </div>
      </div>
    </div>

    <div id="detailPlatformEditor" class="card hidden" style="margin-bottom:12px;background:var(--bg-page);padding:11px 12px">
      <div class="form-label">${getPlatformIcon(media.category)} 平台（可多选）</div>
      <div id="detailPlatformChips" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px"></div>
      <div style="display:flex;gap:7px">
        <input id="detailCustomPlatform" class="form-input" style="padding:6px 10px;font-size:12.5px" placeholder="补充其他平台" />
        <button type="button" id="btnSaveDetailPlatforms" class="btn-primary" style="white-space:nowrap;padding:6px 13px;font-size:12.5px">保存</button>
      </div>
    </div>

    ${media.summary ? `<p style="margin:0 0 14px;font-size:13.5px;color:var(--text-secondary);background:var(--bg-page);padding:10px 12px;border-radius:10px">${esc(media.summary)}</p>` : ''}

    <div style="display:flex;gap:8px;margin-bottom:14px">
      <button id="btnDetailWriteRev" class="btn-primary" style="flex:1">
        ✍️ ${myRev ? '修改评价' : '写评价 / 标想看'}
      </button>
      <button id="btnToggleMentionBox" class="btn-secondary">📮 @好友</button>
    </div>

    <div id="detailMentionBox" class="card hidden" style="margin-bottom:14px;background:var(--bg-page)">
      <div class="form-label">选择要 @ 的好友：</div>
      <div class="seg-group" id="detailMentionFriends" style="margin-bottom:9px">
        ${otherFriends.map((u) => `<button type="button" class="seg-item" data-dm-uid="${esc(u.id)}">@${esc(u.nickname)}</button>`).join('')}
      </div>
      <div style="display:flex;gap:8px">
        <input id="detailMentionNote" class="form-input" placeholder="附一句留言（选填）" />
        <button id="btnSendDetailMention" class="btn-primary" style="white-space:nowrap">发送</button>
      </div>
    </div>

    <!-- 共享资源区 -->
    <div class="card" style="margin-bottom:14px;background:var(--bg-page)">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
        <strong style="font-size:14px">📦 共享资源 (${state.resources.filter((x) => x.mediaId === media.id).length})</strong>
        <button type="button" id="btnToggleResForm" class="btn-secondary" style="padding:4px 10px;font-size:12px;background:#fff">＋ 添加资源</button>
      </div>

      <div id="resFormBox" class="hidden" style="background:#fff;padding:11px;border-radius:12px;border:1px solid var(--border-light);margin-bottom:10px">
        <div class="seg-group" style="margin-bottom:10px">
          <button type="button" class="seg-item active" id="tabResLink">🔗 网盘 / 外链</button>
          <button type="button" class="seg-item" id="tabResFile">📂 上传文件（≤25MB）</button>
        </div>

        <div id="paneResLink">
          <textarea id="resRawPaste" class="form-textarea" rows="2" placeholder="粘贴网盘分享口令或链接（自动识别提取码）"></textarea>
          <div class="form-row-2" style="margin-top:7px">
            <input id="resUrlInput" class="form-input" placeholder="链接 https://..." />
            <input id="resCodeInput" class="form-input" placeholder="提取码（选填）" />
          </div>
          <div style="display:flex;gap:8px;margin-top:7px">
            <input id="resLinkNote" class="form-input" placeholder="备注（选填）" />
            <button type="button" id="btnSubmitResLink" class="btn-primary" style="white-space:nowrap">保存</button>
          </div>
        </div>

        <div id="paneResFile" class="hidden">
          <div style="font-size:12px;color:var(--text-secondary);margin-bottom:7px">
            支持 EPUB、PDF、TXT、MOBI、DOCX、ZIP（≤25MB）
          </div>
          <input id="resFileInput" type="file" accept=".epub,.pdf,.txt,.mobi,.azw3,.docx,.doc,.md,.zip,.rar,.7z,.mp3,.m4a" class="form-input" />
          <div style="display:flex;gap:8px;margin-top:7px">
            <input id="resFileNote" class="form-input" placeholder="备注（选填）" />
            <button type="button" id="btnSubmitResFile" class="btn-primary" style="white-space:nowrap">上传</button>
          </div>
        </div>
      </div>

      <div id="detailResourceList"></div>
    </div>

    <h4 style="margin:0 0 10px;font-size:14.5px">💬 圈内友邻的不同评价 (${itemReviews.length})</h4>
    <div id="detailReviewsList" class="feed-list">
      ${itemReviews.length
        ? itemReviews.map((r) => renderReviewCardHtml(r, { showMediaSnippet: false })).join('')
        : `<div class="empty-state">还没有人写下评价，快来抢沙发！</div>`}
    </div>
  `);

  // 渲染该作品下的资源列表
  const resListEl = sheet.querySelector('#detailResourceList');
  const itemResources = state.resources.filter((x) => x.mediaId === media.id);
  if (itemResources.length === 0) {
    resListEl.innerHTML = `<div style="font-size:12.5px;color:var(--text-muted)">还没有人挂资源，手头有电子书或网盘链接的朋友欢迎投喂～</div>`;
  } else if (!state.currentUser && !state.config.isDemoSeeded) {
    resListEl.innerHTML = `<div style="font-size:12.5px;color:var(--accent);cursor:pointer" id="btnLoginToSeeRes">🔒 已有友邻分享了 ${itemResources.length} 份资源 · 点击登录圈内账号后查看下载</div>`;
    resListEl.querySelector('#btnLoginToSeeRes').onclick = () => openAuthModal();
  } else {
    resListEl.innerHTML = itemResources
      .map((resItem) => {
        const uploader = getUser(resItem.userId);
        const canDel = state.currentUser && (state.currentUser.id === resItem.userId || state.currentUser.isAdmin);
        if (resItem.kind === 'file') {
          return `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:#fff;border:1px solid var(--border-light);border-radius:10px;margin-bottom:6px">
              <div style="min-width:0;flex:1">
                <div style="font-size:13px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
                  📗 <span class="cat-tag">${esc(resItem.platform || '文件')}</span> ${esc(resItem.fileName)}
                </div>
                <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px">
                  ${formatFileSize(resItem.sizeBytes)} · 由 ${esc(uploader.nickname)} 上传${resItem.note ? ` · ${esc(resItem.note)}` : ''}
                </div>
              </div>
              <div style="display:flex;gap:6px;flex-shrink:0">
                <button type="button" class="btn-primary" style="padding:5px 10px;font-size:12px" data-dl-res="${esc(resItem.id)}">⬇️ 下载</button>
                ${canDel ? `<button type="button" class="btn-secondary" style="padding:5px 8px;font-size:12px" data-del-res="${esc(resItem.id)}">✕</button>` : ''}
              </div>
            </div>`;
        }
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;background:#fff;border:1px solid var(--border-light);border-radius:10px;margin-bottom:6px">
            <div style="min-width:0;flex:1">
              <div style="font-size:13px;font-weight:650">
                ☁️ <span class="cat-tag">${esc(resItem.platform || '网盘')}</span>
                ${resItem.accessCode ? `<span style="color:var(--accent)">提取码: ${esc(resItem.accessCode)}</span>` : '免提取码直达'}
              </div>
              <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px">
                由 ${esc(uploader.nickname)} 分享${resItem.note ? ` · ${esc(resItem.note)}` : ''}
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0">
              <button type="button" class="btn-primary" style="padding:5px 10px;font-size:12px"
                      data-open-res-url="${esc(resItem.url || '')}" data-open-res-code="${esc(resItem.accessCode || '')}">
                ${resItem.accessCode ? '📋 复制码并打开' : '🔗 打开链接'}
              </button>
              ${canDel ? `<button type="button" class="btn-secondary" style="padding:5px 8px;font-size:12px" data-del-res="${esc(resItem.id)}">✕</button>` : ''}
            </div>
          </div>`;
      })
      .join('');
  }

  // 资源交互绑定
  sheet.querySelector('#btnToggleResForm').onclick = () => {
    if (!ensureLoggedIn()) return;
    sheet.querySelector('#resFormBox').classList.toggle('hidden');
  };

  const tabLink = sheet.querySelector('#tabResLink');
  const tabFile = sheet.querySelector('#tabResFile');
  const paneLink = sheet.querySelector('#paneResLink');
  const paneFile = sheet.querySelector('#paneResFile');
  tabLink.onclick = () => {
    tabLink.classList.add('active');
    tabFile.classList.remove('active');
    paneLink.classList.remove('hidden');
    paneFile.classList.add('hidden');
  };
  tabFile.onclick = () => {
    tabFile.classList.add('active');
    tabLink.classList.remove('active');
    paneFile.classList.remove('hidden');
    paneLink.classList.add('hidden');
  };

  sheet.querySelector('#resRawPaste').oninput = (e) => {
    const { url, accessCode } = parseNetdiskShareText(e.target.value);
    if (url) sheet.querySelector('#resUrlInput').value = url;
    if (accessCode) sheet.querySelector('#resCodeInput').value = accessCode;
  };

  sheet.querySelector('#btnSubmitResLink').onclick = async (e) => {
    const btn = e.currentTarget;
    const url = sheet.querySelector('#resUrlInput').value.trim();
    const accessCode = sheet.querySelector('#resCodeInput').value.trim();
    const note = sheet.querySelector('#resLinkNote').value.trim();
    if (!url) return toast('请先粘贴有效的网盘或资源网址');
    btn.disabled = true;
    try {
      await api('/api/resources/add-link', 'POST', {
        userId: state.currentUser.id,
        mediaId: media.id,
        url,
        accessCode,
        note
      });
      toast('☁️ 网盘资源链接已分享！');
      await bootstrap();
      openMediaDetailModal(media.id);
    } catch (err) {
      toast(err.message);
      btn.disabled = false;
    }
  };

  sheet.querySelector('#btnSubmitResFile').onclick = async (e) => {
    const btn = e.currentTarget;
    const file = sheet.querySelector('#resFileInput').files?.[0];
    const note = sheet.querySelector('#resFileNote').value.trim();
    if (!file) return toast('请先选择要上传的 EPUB / PDF / TXT 等文件');
    btn.disabled = true;
    btn.textContent = '上传中...';
    try {
      await uploadResourceBinary(media.id, file, note);
      toast('📗 文件已上传至小馆云端补给站！');
      await bootstrap();
      openMediaDetailModal(media.id);
    } catch (err) {
      toast(err.message);
      btn.disabled = false;
      btn.textContent = '⬆️ 上传文件';
    }
  };

  resListEl.querySelectorAll('[data-open-res-url]').forEach((btn) => {
    btn.onclick = async () => {
      const url = btn.getAttribute('data-open-res-url');
      const code = btn.getAttribute('data-open-res-code');
      if (code && navigator.clipboard) {
        await navigator.clipboard.writeText(code).catch(() => {});
        toast(`📋 已复制提取码 ${code}，正在跳转网盘...`);
      }
      window.open(url, '_blank', 'noopener');
    };
  });

  resListEl.querySelectorAll('[data-dl-res]').forEach((btn) => {
    btn.onclick = async () => {
      btn.disabled = true;
      btn.textContent = '获取中...';
      try {
        const r = await api('/api/resources/download-url', 'POST', {
          userId: state.currentUser?.id || '',
          resourceId: btn.getAttribute('data-dl-res')
        });
        window.open(r.downloadUrl, '_blank');
      } catch (err) {
        toast(err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = '⬇️ 下载';
      }
    };
  });

  resListEl.querySelectorAll('[data-del-res]').forEach((btn) => {
    btn.onclick = async () => {
      if (!confirm('确定移除这份资源吗？（若是直传文件将同步释放云存储空间）')) return;
      try {
        await api('/api/resources/delete', 'POST', {
          userId: state.currentUser.id,
          resourceId: btn.getAttribute('data-del-res')
        });
        toast('已移除资源');
        await bootstrap();
        openMediaDetailModal(media.id);
      } catch (err) {
        toast(err.message);
      }
    };
  });

  sheet.querySelector('#btnDetailWriteRev').onclick = () => {
    if (!ensureLoggedIn()) return;
    openPublishModal(media, myRev);
  };

  const mentionBox = sheet.querySelector('#detailMentionBox');
  sheet.querySelector('#btnToggleMentionBox').onclick = () => {
    if (!ensureLoggedIn()) return;
    mentionBox.classList.toggle('hidden');
  };

  const selectedTo = new Set();
  sheet.querySelectorAll('[data-dm-uid]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.getAttribute('data-dm-uid');
      if (selectedTo.has(id)) selectedTo.delete(id);
      else selectedTo.add(id);
      btn.classList.toggle('active', selectedTo.has(id));
    };
  });

  sheet.querySelector('#btnSendDetailMention').onclick = async () => {
    if (selectedTo.size === 0) return toast('请先点击选择至少一位好友');
    const note = sheet.querySelector('#detailMentionNote').value.trim();
    try {
      await api('/api/recommendations/send', 'POST', {
        fromUserId: state.currentUser.id,
        toUserIds: [...selectedTo],
        mediaId: media.id,
        note
      });
      toast('📮 安利已投递到好友的待吃安利箱！');
      await bootstrap();
      openMediaDetailModal(media.id);
    } catch (err) {
      toast(err.message);
    }
  };

  const platEditBox = sheet.querySelector('#detailPlatformEditor');
  const platSelected = new Set(Array.isArray(media.watchPlatforms) ? media.watchPlatforms : []);
  const paintDetailPlats = () => {
    const presets = PLATFORM_PRESETS_BY_CAT[media.category] || PLATFORM_PRESETS_BY_CAT.other;
    const union = [...new Set([...presets, ...platSelected])];
    const box = sheet.querySelector('#detailPlatformChips');
    box.innerHTML = union
      .map((p) => `<button type="button" class="platform-pick-chip ${platSelected.has(p) ? 'active' : ''}" data-dp-plat="${esc(p)}">${esc(p)}</button>`)
      .join('');
    box.querySelectorAll('[data-dp-plat]').forEach((b) => {
      b.onclick = () => {
        const p = b.getAttribute('data-dp-plat');
        if (platSelected.has(p)) platSelected.delete(p);
        else platSelected.add(p);
        paintDetailPlats();
      };
    });
  };
  sheet.querySelector('#btnQuickEditPlatforms').onclick = () => {
    if (!ensureLoggedIn()) return;
    platEditBox.classList.toggle('hidden');
    paintDetailPlats();
  };
  sheet.querySelector('#btnSaveDetailPlatforms').onclick = async () => {
    const extra = sheet.querySelector('#detailCustomPlatform').value.trim();
    if (extra) extra.split(/[,，、/]+/).map((s) => s.trim()).filter(Boolean).forEach((s) => platSelected.add(s));
    await api('/api/media/update-platforms', 'POST', {
      userId: state.currentUser.id,
      mediaId: media.id,
      watchPlatforms: [...platSelected]
    });
    toast('📺 观看/阅读平台已更新！');
    await bootstrap();
    openMediaDetailModal(media.id);
  };

  bindReviewCardEvents(sheet.querySelector('#detailReviewsList'), async () => {
    await bootstrap();
    openMediaDetailModal(media.id);
  });
}

// === 模态框 2：发布 / 编辑作品与评价（含在线秒搜 + AI 文案解析自动填表）===
function openPublishModal(prefillMedia = null, existingReview = null, loadedDraft = null) {
  if (!ensureLoggedIn()) return;

  const isEditingExisting = Boolean(existingReview?.id);
  let restoredFromAuto = false;
  let seedDraft = loadedDraft;
  if (!isEditingExisting && !prefillMedia && !seedDraft) {
    const auto = loadAutoDraft();
    if (auto && (auto.title || auto.content || (Array.isArray(auto.imageUrls) && auto.imageUrls.length > 0))) {
      seedDraft = auto;
      restoredFromAuto = true;
    }
  }

  const activeDraftId = seedDraft?.draftId || '';

  const draft = {
    mediaId: seedDraft?.mediaId ?? (prefillMedia?.id || ''),
    category: seedDraft?.category || prefillMedia?.category || 'movie',
    title: seedDraft?.title ?? (prefillMedia?.title || ''),
    coverUrl: seedDraft?.coverUrl ?? (prefillMedia?.coverUrl || ''),
    genres: seedDraft?.genres ?? (Array.isArray(prefillMedia?.genres) ? prefillMedia.genres.join('，') : (prefillMedia?.genres || '')),
    watchPlatforms: new Set(
      Array.isArray(seedDraft?.watchPlatforms)
        ? seedDraft.watchPlatforms
        : (Array.isArray(prefillMedia?.watchPlatforms) ? prefillMedia.watchPlatforms : [])
    ),
    customPlatformText: seedDraft?.customPlatformText || '',
    regionLanguage: seedDraft?.regionLanguage ?? (prefillMedia?.regionLanguage || ''),
    releaseYear: seedDraft?.releaseYear ?? (prefillMedia?.releaseYear || ''),
    creator: seedDraft?.creator ?? (prefillMedia?.creator || ''),
    summary: seedDraft?.summary ?? (prefillMedia?.summary || ''),
    externalSource: seedDraft?.externalSource || prefillMedia?.externalSource || 'manual',
    externalId: seedDraft?.externalId || prefillMedia?.externalId || '',

    watchStatus: seedDraft?.watchStatus || existingReview?.watchStatus || 'done',
    attitude: seedDraft?.attitude || existingReview?.attitude || 'recommend',
    rating: Number(seedDraft?.rating ?? existingReview?.rating) || 5,
    content: seedDraft?.content ?? (existingReview?.content || ''),
    imageUrls: Array.isArray(seedDraft?.imageUrls)
      ? [...seedDraft.imageUrls]
      : (Array.isArray(existingReview?.imageUrls) ? [...existingReview.imageUrls] : []),
    isSpoiler: seedDraft?.isSpoiler !== undefined ? Boolean(seedDraft.isSpoiler) : Boolean(existingReview?.isSpoiler),
    mentionIds: new Set(Array.isArray(seedDraft?.mentionIds) ? seedDraft.mentionIds : []),
    mentionNote: seedDraft?.mentionNote || '',
    resPaste: seedDraft?.resPaste || '',
    resCode: seedDraft?.resCode || '',
    resNote: seedDraft?.resNote || ''
  };

  const otherFriends = state.users.filter((u) => u.id !== state.currentUser.id);
  const savedDrafts = !isEditingExisting ? loadSavedDrafts() : [];

  const sheet = openModal(`
    <div class="modal-head">
      <div style="display:flex;align-items:center;gap:8px">
        <h2>${isEditingExisting ? '修改评价' : '＋ 记录作品'}</h2>
        ${!isEditingExisting && savedDrafts.length > 0
          ? `<button type="button" id="btnToggleDraftTray" class="pill-btn" style="padding:3px 10px;font-size:12px">📂 草稿箱 (${savedDrafts.length})</button>`
          : ''}
      </div>
      <button class="close-btn" data-close-modal>✕</button>
    </div>

    <div id="pubDraftTray" class="draft-tray-panel hidden"></div>

    ${restoredFromAuto ? `
    <div id="autoDraftBar" class="draft-restore-bar">
      <span>📝 已恢复上次未发草稿</span>
      <button type="button" id="btnClearAutoDraft" class="text-link-btn" style="color:#8A5A10;font-weight:650">清空重写</button>
    </div>` : ''}

    ${!prefillMedia?.id ? `
    <div style="background:var(--bg-accent-soft);border:1px solid #C6DFD0;border-radius:14px;padding:11px 12px;margin-bottom:13px">
      <div style="display:flex;gap:6px">
        <input id="quickSearchInput" class="form-input" placeholder="输入名称或豆瓣链接，自动填入资料" value="${esc(draft.title)}" />
        <button type="button" id="btnQuickSearch" class="btn-primary" style="white-space:nowrap">🔍 搜索</button>
      </div>
      <div id="searchCandidatesBox" class="search-candidates hidden"></div>

      <details class="ai-mini-toggle">
        <summary>✨ 没搜到？粘贴链接或简介由 AI 识别</summary>
        <div style="margin-top:8px">
          <textarea id="aiRawTextInput" class="form-textarea" rows="2"
                    placeholder="粘贴网页链接或一段作品简介..."></textarea>
          <button type="button" id="btnAiExtract" class="btn-secondary" style="margin-top:6px;width:100%;background:#fff">
            ✨ AI 识别填入
          </button>
        </div>
      </details>
    </div>` : ''}

    <div class="form-group">
      <label class="form-label">作品种类</label>
      <div class="seg-group" id="pubCatGroup">
        ${['movie', 'tv', 'variety', 'novel', 'book', 'podcast', 'music', 'game']
          .map(
            (c) =>
              `<button type="button" class="seg-item ${draft.category === c ? 'active' : ''}" data-pub-cat="${c}">
                 ${CATEGORY_META[c].icon} ${CATEGORY_META[c].label}
               </button>`
          )
          .join('')}
      </div>
    </div>

    <div class="form-group">
      <label class="form-label" id="lblPubTitle">作品名称 *</label>
      <input id="pubTitle" class="form-input" placeholder="如：漫长的季节" value="${esc(draft.title)}" />
      <div id="mergeNotice" class="co-review-hint hidden"></div>
    </div>

    <div class="form-group">
      <label class="form-label">我的状态</label>
      <div class="seg-group" id="pubStatusGroup">
        ${['done', 'doing', 'wish', 'dropped']
          .map(
            (k) =>
              `<button type="button" class="seg-item ${draft.watchStatus === k ? 'active' : ''}" data-pub-st="${k}">${getStatusMeta(draft.category, k).label}</button>`
          )
          .join('')}
      </div>
    </div>

    <div id="ratingSection" class="${draft.watchStatus === 'wish' ? 'hidden' : ''}">
      <div class="form-group">
        <label class="form-label">直观态度</label>
        <div class="seg-group" id="pubAttGroup">
          ${Object.entries(ATTITUDE_META)
            .map(
              ([k, v]) =>
                `<button type="button" class="seg-item ${draft.attitude === k ? 'active' : ''}" data-pub-att="${k}">${v.label}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">星级打分</label>
        <div id="pubStarsPicker" class="half-star-picker-wrap"></div>
      </div>
    </div>

    <div class="form-group">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;gap:8px">
        <label class="form-label" style="margin:0">我的评语</label>
        <div style="display:flex;align-items:center;gap:10px">
          ${otherFriends.length > 0 ? `<button type="button" id="btnPubInsertAt" class="text-link-btn accent">@好友</button>` : ''}
          <label id="lblPubSpoiler" style="font-size:12.5px;color:#9A6316;cursor:pointer;display:flex;align-items:center;gap:4px">
            <input type="checkbox" id="pubSpoiler" ${draft.isSpoiler ? 'checked' : ''} />
            ⚠️ 含剧透
          </label>
        </div>
      </div>
      <textarea id="pubContent" class="form-textarea" rows="4" enterkeyhint="enter" placeholder="聊聊你的感受（支持回车换行，输入 @ 可提好友）...">${esc(draft.content)}</textarea>
    </div>

    <div class="form-group">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px">
        <label class="form-label" style="margin:0">配图（最多 4 张）</label>
        <label class="btn-secondary" style="padding:4px 10px;font-size:12px;cursor:pointer">
          📷 添加图片
          <input id="pubReviewImagesFile" type="file" accept="image/*" multiple class="hidden" />
        </label>
      </div>
      <div id="pubImagesPreview" class="review-images"></div>
    </div>

    <!-- 次要补充信息：统一后置并改为清爽的 Toggle 胶囊开关 -->
    <div class="form-group" style="margin-bottom:10px">
      <label class="form-label">更多选填项</label>
      <div class="opt-toggles-bar">
        <button type="button" class="opt-toggle-btn" data-opt-toggle="platform" id="btnOptPlatform">📺 观看平台</button>
        <button type="button" class="opt-toggle-btn" data-opt-toggle="meta" id="btnOptMeta">📋 作品详情与封面</button>
        ${otherFriends.length > 0 ? `<button type="button" class="opt-toggle-btn" data-opt-toggle="mention" id="btnOptMention">📮 @好友</button>` : ''}
        <button type="button" class="opt-toggle-btn" data-opt-toggle="resource" id="btnOptResource">📦 附带资源</button>
      </div>

      <div id="optPanelPlatform" class="opt-panel hidden">
        <div class="opt-panel-head">
          <span id="lblPubPlatform">📺 观看平台（可多选）</span>
        </div>
        <div id="pubPlatformChips" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:7px"></div>
        <input id="pubCustomPlatform" class="form-input" style="padding:6px 10px;font-size:12.5px" placeholder="其他平台（逗号分隔）" value="${esc(draft.customPlatformText)}" />
      </div>

      <div id="optPanelMeta" class="opt-panel hidden">
        <div class="form-row-2" id="rowGenresRegion">
          <div class="form-group">
            <label class="form-label" id="lblPubGenres">题材标签</label>
            <input id="pubGenres" class="form-input" placeholder="如：悬疑，群像" value="${esc(draft.genres)}" />
          </div>
          <div class="form-group" id="grpPubRegion">
            <label class="form-label">国家 / 语言</label>
            <input id="pubRegion" class="form-input" placeholder="如：中国大陆 · 国语" value="${esc(draft.regionLanguage)}" />
          </div>
        </div>
        <div class="form-row-2">
          <div class="form-group">
            <label class="form-label" id="lblPubCreator">导演 / 作者</label>
            <input id="pubCreator" class="form-input" placeholder="选填" value="${esc(draft.creator)}" />
          </div>
          <div class="form-group">
            <label class="form-label">年份</label>
            <input id="pubYear" type="number" class="form-input" placeholder="如 2025" value="${esc(draft.releaseYear)}" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">封面海报</label>
          <div style="display:flex;gap:8px;align-items:center">
            <input id="pubCoverUrl" class="form-input" placeholder="图片链接（留空自动生成封面）" value="${esc(draft.coverUrl)}" />
            <label class="btn-secondary" style="white-space:nowrap;cursor:pointer">
              🖼️ 上传
              <input id="pubCoverFile" type="file" accept="image/*" class="hidden" />
            </label>
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">简介</label>
          <textarea id="pubSummary" class="form-textarea" rows="2" placeholder="选填">${esc(draft.summary)}</textarea>
        </div>
      </div>

      ${otherFriends.length > 0 ? `
      <div id="optPanelMention" class="opt-panel hidden">
        <div class="opt-panel-head"><span>📮 投递到好友的安利箱</span></div>
        <div class="seg-group" id="pubMentionGroup">
          ${otherFriends.map((u) => `<button type="button" class="seg-item ${draft.mentionIds.has(u.id) ? 'active' : ''}" data-pub-mention="${esc(u.id)}">@${esc(u.nickname)}</button>`).join('')}
        </div>
        <input id="pubMentionNote" class="form-input ${draft.mentionIds.size ? '' : 'hidden'}" style="margin-top:8px" placeholder="附一句留言（选填）" value="${esc(draft.mentionNote)}" />
      </div>` : ''}

      <div id="optPanelResource" class="opt-panel hidden">
        <div class="form-group" style="margin-bottom:8px">
          <label class="form-label">网盘分享口令或链接</label>
          <input id="pubResPaste" class="form-input" placeholder="粘贴网盘分享文案或 https://..." value="${esc(draft.resPaste)}" />
          <div class="form-row-2" style="margin-top:6px">
            <input id="pubResCode" class="form-input" placeholder="提取码（选填）" value="${esc(draft.resCode)}" />
            <input id="pubResNote" class="form-input" placeholder="备注（选填）" value="${esc(draft.resNote)}" />
          </div>
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">或上传文件（EPUB / PDF / TXT / ZIP，≤25MB）</label>
          <input id="pubResFile" type="file" accept=".epub,.pdf,.txt,.mobi,.azw3,.docx,.doc,.md,.zip,.rar,.7z" class="form-input" />
        </div>
      </div>
    </div>

    <div style="display:flex;gap:10px;margin-top:14px">
      ${isEditingExisting
        ? `<button type="button" id="btnDeleteMyRev" class="btn-danger-outline">删除</button>`
        : `<button type="button" id="btnStashDraft" class="btn-secondary" style="padding:11px 14px">存草稿</button>`}
      <button type="button" id="btnSubmitPublish" class="btn-primary" style="flex:1;padding:11px">${isEditingExisting ? '保存修改' : '发布'}</button>
    </div>
  `);

  const openOptPanels = new Set();
  const panelIdMap = {
    platform: 'optPanelPlatform',
    meta: 'optPanelMeta',
    mention: 'optPanelMention',
    resource: 'optPanelResource'
  };

  const syncOptToggleBadges = () => {
    const prof = CATEGORY_FORM_PROFILE[draft.category] || {};
    const pIcon = getPlatformIcon(draft.category);
    const pShort = prof.platformShort || '观看平台';
    const customPCount = (sheet.querySelector('#pubCustomPlatform')?.value || '')
      .split(/[,，、/]+/)
      .map((s) => s.trim())
      .filter(Boolean).length;
    const platCount = draft.watchPlatforms.size + customPCount;
    const btnPlat = sheet.querySelector('#btnOptPlatform');
    if (btnPlat) {
      btnPlat.textContent = platCount > 0 ? `${pIcon} ${pShort} (${platCount})` : `${pIcon} ${pShort}`;
      btnPlat.classList.toggle('has-val', platCount > 0);
      btnPlat.classList.toggle('is-open', openOptPanels.has('platform'));
    }

    const hasMeta = Boolean(
      sheet.querySelector('#pubCoverUrl')?.value.trim() ||
        sheet.querySelector('#pubGenres')?.value.trim() ||
        sheet.querySelector('#pubCreator')?.value.trim() ||
        sheet.querySelector('#pubSummary')?.value.trim()
    );
    const btnMeta = sheet.querySelector('#btnOptMeta');
    if (btnMeta) {
      btnMeta.textContent = hasMeta ? '📋 详情与封面 · 已填' : '📋 详情与封面';
      btnMeta.classList.toggle('has-val', hasMeta);
      btnMeta.classList.toggle('is-open', openOptPanels.has('meta'));
    }

    const btnMention = sheet.querySelector('#btnOptMention');
    if (btnMention) {
      const mCnt = draft.mentionIds.size;
      btnMention.textContent = mCnt > 0 ? `📮 @好友 (${mCnt})` : '📮 @好友';
      btnMention.classList.toggle('has-val', mCnt > 0);
      btnMention.classList.toggle('is-open', openOptPanels.has('mention'));
    }

    const hasRes = Boolean(
      sheet.querySelector('#pubResPaste')?.value.trim() ||
        sheet.querySelector('#pubResFile')?.files?.length
    );
    const btnRes = sheet.querySelector('#btnOptResource');
    if (btnRes) {
      btnRes.textContent = hasRes ? '📦 附带资源 · 已附' : '📦 附带资源';
      btnRes.classList.toggle('has-val', hasRes);
      btnRes.classList.toggle('is-open', openOptPanels.has('resource'));
    }
  };

  sheet.querySelectorAll('[data-opt-toggle]').forEach((btn) => {
    btn.onclick = () => {
      const key = btn.getAttribute('data-opt-toggle');
      const panel = sheet.querySelector(`#${panelIdMap[key]}`);
      if (!panel) return;
      if (openOptPanels.has(key)) {
        openOptPanels.delete(key);
        panel.classList.add('hidden');
      } else {
        openOptPanels.add(key);
        panel.classList.remove('hidden');
      }
      syncOptToggleBadges();
    };
  });

  // 0.5 半星打分器
  const starsBox = sheet.querySelector('#pubStarsPicker');
  const paintStars = () => {
    const val = Math.min(5, Math.max(0.5, Math.round(Number(draft.rating || 5) * 2) / 2));
    draft.rating = val;
    const starSpans = [1, 2, 3, 4, 5]
      .map((n) => {
        const cls = val >= n ? 'full' : val >= n - 0.5 ? 'half' : 'empty';
        return `<span class="star-hit" data-star="${n}"><span class="star-char ${cls}">★</span></span>`;
      })
      .join('');
    starsBox.innerHTML = `
      <div class="half-star-row">${starSpans}</div>
      <span style="font-weight:750;font-size:14.5px;color:var(--star-gold);min-width:44px">${val.toFixed(1)} 分</span>
      <button type="button" class="half-step-btn" id="btnStarMinus">-0.5</button>
      <button type="button" class="half-step-btn" id="btnStarPlus">+0.5</button>
    `;
    starsBox.querySelectorAll('[data-star]').forEach((sp) => {
      sp.onclick = (ev) => {
        const n = Number(sp.getAttribute('data-star'));
        const rect = sp.getBoundingClientRect();
        const clickedLeftHalf = rect.width > 0 && (ev.clientX - rect.left) < rect.width * 0.48;
        if (clickedLeftHalf) {
          draft.rating = n - 0.5;
        } else if (draft.rating === n) {
          draft.rating = Math.max(0.5, n - 0.5);
        } else {
          draft.rating = n;
        }
        paintStars();
      };
    });
    starsBox.querySelector('#btnStarMinus').onclick = () => {
      draft.rating = Math.max(0.5, Math.round((draft.rating - 0.5) * 2) / 2);
      paintStars();
    };
    starsBox.querySelector('#btnStarPlus').onclick = () => {
      draft.rating = Math.min(5, Math.round((draft.rating + 0.5) * 2) / 2);
      paintStars();
    };
  };
  paintStars();

  // 平台多选渲染
  const paintPlatformPicks = () => {
    const presets = PLATFORM_PRESETS_BY_CAT[draft.category] || PLATFORM_PRESETS_BY_CAT.other;
    const allOptions = [...new Set([...presets, ...draft.watchPlatforms])];
    const box = sheet.querySelector('#pubPlatformChips');
    if (!box) return;
    box.innerHTML = allOptions
      .map(
        (p) =>
          `<button type="button" class="platform-pick-chip ${draft.watchPlatforms.has(p) ? 'active' : ''}" data-pick-plat="${esc(p)}">${esc(p)}</button>`
      )
      .join('');
    box.querySelectorAll('[data-pick-plat]').forEach((b) => {
      b.onclick = () => {
        const p = b.getAttribute('data-pick-plat');
        if (draft.watchPlatforms.has(p)) draft.watchPlatforms.delete(p);
        else draft.watchPlatforms.add(p);
        paintPlatformPicks();
        syncOptToggleBadges();
      };
    });
  };
  paintPlatformPicks();
  sheet.querySelector('#pubCustomPlatform').oninput = syncOptToggleBadges;
  ['#pubGenres', '#pubCreator', '#pubCoverUrl', '#pubSummary'].forEach((sel) => {
    const el = sheet.querySelector(sel);
    if (el) el.oninput = syncOptToggleBadges;
  });

  // 同作品归并提醒
  const checkDuplicateHint = () => {
    const notice = sheet.querySelector('#mergeNotice');
    const t = sheet.querySelector('#pubTitle').value.trim().toLowerCase();
    const match = state.mediaItems.find(
      (m) => m.id === draft.mediaId || (m.category === draft.category && m.title.trim().toLowerCase() === t)
    );
    if (match) {
      const cnt = state.reviews.filter((r) => r.mediaId === match.id).length;
      notice.textContent = `💡 已有 ${cnt} 位好友记录过《${match.title}》，发布后自动合并`;
      notice.classList.remove('hidden');
    } else {
      notice.classList.add('hidden');
    }
  };
  sheet.querySelector('#pubTitle').oninput = checkDuplicateHint;
  checkDuplicateHint();

  let userExplicitlyPickedCat = Boolean(prefillMedia?.category);

  // 类别切换联动
  const syncCategoryUI = () => {
    sheet.querySelectorAll('[data-pub-cat]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-pub-cat') === draft.category);
    });
    const prof = CATEGORY_FORM_PROFILE[draft.category] || {};
    sheet.querySelector('#lblPubTitle').textContent = prof.titleLabel || '作品名称 *';
    sheet.querySelector('#pubTitle').placeholder = prof.titlePh || '如：漫长的季节';
    sheet.querySelector('#lblPubPlatform').textContent = prof.platformLabel || '📺 观看平台（可多选）';
    sheet.querySelector('#lblPubGenres').textContent = prof.genresLabel || '题材标签';
    sheet.querySelector('#pubGenres').placeholder = prof.genresPh || '如：悬疑，群像';
    sheet.querySelector('#lblPubCreator').textContent = prof.creatorLabel || '导演 / 作者';
    sheet.querySelector('#grpPubRegion').classList.toggle('hidden', Boolean(prof.hideRegion));
    sheet.querySelector('#lblPubSpoiler').classList.toggle('hidden', Boolean(prof.hideSpoiler));
    sheet.querySelector('#pubContent').placeholder = prof.commentPh || '聊聊你的感受...';

    sheet.querySelectorAll('[data-pub-st]').forEach((b) => {
      const k = b.getAttribute('data-pub-st');
      b.textContent = getStatusMeta(draft.category, k).label;
      b.classList.toggle('active', k === draft.watchStatus);
    });

    paintPlatformPicks();
    checkDuplicateHint();
    syncOptToggleBadges();
  };
  sheet.querySelectorAll('[data-pub-cat]').forEach((btn) => {
    btn.onclick = () => {
      draft.category = btn.getAttribute('data-pub-cat');
      userExplicitlyPickedCat = true;
      syncCategoryUI();
    };
  });
  syncCategoryUI();

  // 状态与态度切换
  sheet.querySelectorAll('[data-pub-st]').forEach((btn) => {
    btn.onclick = () => {
      draft.watchStatus = btn.getAttribute('data-pub-st');
      sheet.querySelectorAll('[data-pub-st]').forEach((b) =>
        b.classList.toggle('active', b.getAttribute('data-pub-st') === draft.watchStatus)
      );
      sheet.querySelector('#ratingSection').classList.toggle('hidden', draft.watchStatus === 'wish');
      if (draft.watchStatus === 'dropped') {
        draft.attitude = 'skip';
        draft.rating = 2;
        sheet.querySelectorAll('[data-pub-att]').forEach((b) =>
          b.classList.toggle('active', b.getAttribute('data-pub-att') === 'skip')
        );
        paintStars();
      }
    };
  });

  sheet.querySelectorAll('[data-pub-att]').forEach((btn) => {
    btn.onclick = () => {
      draft.attitude = btn.getAttribute('data-pub-att');
      sheet.querySelectorAll('[data-pub-att]').forEach((b) =>
        b.classList.toggle('active', b.getAttribute('data-pub-att') === draft.attitude)
      );
    };
  });

  // 在线检索
  const btnSearch = sheet.querySelector('#btnQuickSearch');
  const searchInput = sheet.querySelector('#quickSearchInput');
  const candBox = sheet.querySelector('#searchCandidatesBox');
  if (btnSearch && searchInput) {
    const runSearch = async () => {
      const q = searchInput.value.trim() || sheet.querySelector('#pubTitle').value.trim();
      if (!q) return toast('请输入作品名称或链接');
      btnSearch.disabled = true;
      btnSearch.textContent = '搜索中...';
      try {
        const searchCat = userExplicitlyPickedCat ? draft.category : 'all';
        const res = await api(`/api/media/search?q=${encodeURIComponent(q)}&category=${encodeURIComponent(searchCat)}`);
        const list = res.results || [];
        candBox.classList.remove('hidden');
        if (list.length === 0) {
          candBox.innerHTML = `<div style="padding:10px;font-size:12.5px;color:var(--text-secondary)">未搜到现成条目，可展开下方用 AI 识别，或直接填名称发布</div>`;
        } else {
          candBox.innerHTML = list
            .map(
              (item, i) => `
              <div class="cand-item" data-cand-idx="${i}">
                ${renderPosterHtml(item)}
                <div style="flex:1;min-width:0">
                  <div style="font-weight:650;font-size:13.5px;display:flex;align-items:center;gap:5px;flex-wrap:wrap">
                    <span class="cat-tag">${esc(CATEGORY_META[item.category]?.label || item.category)}</span>
                    ${item.sourceBadge ? `<span class="source-badge">${esc(item.sourceBadge)}</span>` : ''}
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(item.title)}</span>
                    ${item.inClub ? `<span class="attitude-badge attitude-recommend" style="font-size:10.5px">圈内已有</span>` : ''}
                  </div>
                  <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px">
                    ${esc([item.releaseYear, item.regionLanguage, item.creator].filter(Boolean).join(' · '))}
                  </div>
                </div>
              </div>`
            )
            .join('');
          candBox.querySelectorAll('[data-cand-idx]').forEach((el) => {
            el.onclick = async () => {
              const picked = list[Number(el.getAttribute('data-cand-idx'))];
              draft.mediaId = picked.inClub ? picked.id : '';
              draft.category = picked.category || draft.category;
              draft.externalSource = picked.externalSource || 'manual';
              draft.externalId = picked.externalId || '';
              if (Array.isArray(picked.watchPlatforms)) {
                picked.watchPlatforms.forEach((p) => draft.watchPlatforms.add(p));
              }
              sheet.querySelector('#pubTitle').value = picked.title || '';
              sheet.querySelector('#pubGenres').value = (picked.genres || []).join('，');
              sheet.querySelector('#pubRegion').value = picked.regionLanguage || '';
              sheet.querySelector('#pubCreator').value = picked.creator || '';
              sheet.querySelector('#pubYear').value = picked.releaseYear || '';
              sheet.querySelector('#pubCoverUrl').value = picked.coverUrl || '';
              sheet.querySelector('#pubSummary').value = picked.summary || '';
              syncCategoryUI();
              candBox.classList.add('hidden');
              toast('已自动填入作品资料');

              if (!picked.summary && picked.doubanUrl) {
                try {
                  const enr = await api(`/api/media/enrich?url=${encodeURIComponent(picked.doubanUrl)}&category=${encodeURIComponent(draft.category)}`);
                  if (enr.detail) {
                    if (enr.detail.summary && !sheet.querySelector('#pubSummary').value) {
                      sheet.querySelector('#pubSummary').value = enr.detail.summary;
                    }
                    if (enr.detail.coverUrl && !sheet.querySelector('#pubCoverUrl').value) {
                      sheet.querySelector('#pubCoverUrl').value = enr.detail.coverUrl;
                    }
                    if (enr.detail.creator && !sheet.querySelector('#pubCreator').value) {
                      sheet.querySelector('#pubCreator').value = enr.detail.creator;
                    }
                    syncOptToggleBadges();
                  }
                } catch {
                  // ignore optional enrich error
                }
              }
            };
          });
        }
      } catch (err) {
        toast(err.message);
      } finally {
        btnSearch.disabled = false;
        btnSearch.textContent = '🔍 搜索';
      }
    };
    btnSearch.onclick = runSearch;
    searchInput.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        runSearch();
      }
    };
  }

  // AI 识别填入
  const btnAiExtract = sheet.querySelector('#btnAiExtract');
  if (btnAiExtract) {
    btnAiExtract.onclick = async () => {
      const raw = sheet.querySelector('#aiRawTextInput').value.trim() || sheet.querySelector('#pubTitle').value.trim();
      if (!raw) return toast('请粘贴链接或作品简介');
      btnAiExtract.disabled = true;
      btnAiExtract.textContent = '识别中...';
      try {
        const res = await api('/api/ai/parse', 'POST', { text: raw, category: draft.category });
        const p = res.parsed;
        draft.category = p.category || draft.category;
        draft.externalSource = 'ai_parsed';
        if (Array.isArray(p.watchPlatforms)) {
          p.watchPlatforms.forEach((plat) => draft.watchPlatforms.add(plat));
        }
        sheet.querySelector('#pubTitle').value = p.title || '';
        if (p.coverUrl) sheet.querySelector('#pubCoverUrl').value = p.coverUrl;
        sheet.querySelector('#pubGenres').value = (p.genres || []).join('，');
        sheet.querySelector('#pubRegion').value = p.regionLanguage || '';
        sheet.querySelector('#pubCreator').value = p.creator || '';
        sheet.querySelector('#pubYear').value = p.releaseYear || '';
        sheet.querySelector('#pubSummary').value = p.summary || '';
        syncCategoryUI();
        toast('已识别并填入资料');
      } catch (err) {
        toast(err.message);
      } finally {
        btnAiExtract.disabled = false;
        btnAiExtract.textContent = '✨ AI 识别填入';
      }
    };
  }

  // 上传封面
  sheet.querySelector('#pubCoverFile').onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      toast('正在上传封面...');
      const cloudUrl = await uploadImageAndGetUrl(file, 540, 0.82);
      sheet.querySelector('#pubCoverUrl').value = cloudUrl;
      syncOptToggleBadges();
      toast('封面已上传');
    } catch (err) {
      toast(err.message);
    }
  };

  // 上传评价配图（最多 4 张）
  const paintReviewImages = () => {
    const box = sheet.querySelector('#pubImagesPreview');
    box.innerHTML = draft.imageUrls
      .map(
        (u, idx) => `
        <div style="position:relative">
          <img src="${esc(u)}" alt="img" />
          <button type="button" data-rm-img="${idx}"
                  style="position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:50%;border:none;background:rgba(0,0,0,0.65);color:#fff;font-size:11px;cursor:pointer">✕</button>
        </div>`
      )
      .join('');
    box.querySelectorAll('[data-rm-img]').forEach((b) => {
      b.onclick = () => {
        draft.imageUrls.splice(Number(b.getAttribute('data-rm-img')), 1);
        paintReviewImages();
      };
    });
  };
  paintReviewImages();

  sheet.querySelector('#pubReviewImagesFile').onchange = async (e) => {
    const files = [...(e.target.files || [])];
    if (files.length) toast('正在上传图片...');
    for (const f of files) {
      if (draft.imageUrls.length >= 4) {
        toast('最多添加 4 张图片');
        break;
      }
      const cloudUrl = await uploadImageAndGetUrl(f, 920, 0.78);
      draft.imageUrls.push(cloudUrl);
    }
    paintReviewImages();
  };

  // @好友勾选
  const mentionNoteInput = sheet.querySelector('#pubMentionNote');
  sheet.querySelectorAll('[data-pub-mention]').forEach((btn) => {
    btn.onclick = () => {
      const uid = btn.getAttribute('data-pub-mention');
      if (draft.mentionIds.has(uid)) draft.mentionIds.delete(uid);
      else draft.mentionIds.add(uid);
      btn.classList.toggle('active', draft.mentionIds.has(uid));
      if (mentionNoteInput) {
        mentionNoteInput.classList.toggle('hidden', draft.mentionIds.size === 0);
      }
      syncOptToggleBadges();
    };
  });

  // 删除记录
  const delBtn = sheet.querySelector('#btnDeleteMyRev');
  if (delBtn && existingReview?.id) {
    delBtn.onclick = async () => {
      if (!confirm('确定删除这条评价记录吗？')) return;
      await api('/api/reviews/delete', 'POST', {
        userId: state.currentUser.id,
        reviewId: existingReview.id
      });
      closeModal();
      toast('已删除');
      await bootstrap();
    };
  }

  const pubContentTa = sheet.querySelector('#pubContent');
  enableAutoGrow(pubContentTa, 280);
  attachInlineMentionHelper(pubContentTa, { triggerBtn: sheet.querySelector('#btnPubInsertAt') });
  enableAutoGrow(sheet.querySelector('#pubSummary'), 180);

  const collectDraftSnapshot = () => ({
    draftId: activeDraftId || '',
    mediaId: draft.mediaId,
    category: draft.category,
    title: sheet.querySelector('#pubTitle')?.value || '',
    coverUrl: sheet.querySelector('#pubCoverUrl')?.value || '',
    genres: sheet.querySelector('#pubGenres')?.value || '',
    watchPlatforms: [...draft.watchPlatforms],
    customPlatformText: sheet.querySelector('#pubCustomPlatform')?.value || '',
    regionLanguage: sheet.querySelector('#pubRegion')?.value || '',
    releaseYear: sheet.querySelector('#pubYear')?.value || '',
    creator: sheet.querySelector('#pubCreator')?.value || '',
    summary: sheet.querySelector('#pubSummary')?.value || '',
    externalSource: draft.externalSource,
    externalId: draft.externalId,
    watchStatus: draft.watchStatus,
    attitude: draft.attitude,
    rating: draft.rating,
    content: pubContentTa?.value || '',
    imageUrls: [...draft.imageUrls],
    isSpoiler: Boolean(sheet.querySelector('#pubSpoiler')?.checked),
    mentionIds: [...draft.mentionIds],
    mentionNote: mentionNoteInput ? mentionNoteInput.value : '',
    resPaste: sheet.querySelector('#pubResPaste')?.value || '',
    resCode: sheet.querySelector('#pubResCode')?.value || '',
    resNote: sheet.querySelector('#pubResNote')?.value || ''
  });

  const initialSnapshotJson = JSON.stringify(collectDraftSnapshot());

  const syncAutoDraftNow = () => {
    if (isEditingExisting) return false;
    const snap = collectDraftSnapshot();
    const hasMeaningful = Boolean(
      snap.title.trim() || snap.content.trim() || snap.imageUrls.length > 0 || snap.resPaste.trim()
    );
    if (hasMeaningful) {
      saveAutoDraft(snap);
      return true;
    }
    clearAutoDraft();
    return false;
  };

  if (!isEditingExisting) {
    sheet.addEventListener('input', () => syncAutoDraftNow());
    sheet.addEventListener('change', () => syncAutoDraftNow());
    sheet.addEventListener('click', (ev) => {
      if (ev.target.closest('button')) setTimeout(syncAutoDraftNow, 0);
    });
  }

  state.beforeBackdropClose = () => {
    if (!isEditingExisting) {
      const saved = syncAutoDraftNow();
      if (saved) toast('已自动存至草稿，下次点「记一笔」可继续');
      if (state.activeTab === 'me') renderMeTab();
      return true;
    }
    const nowJson = JSON.stringify(collectDraftSnapshot());
    if (nowJson !== initialSnapshotJson) {
      return confirm('修改尚未保存，确定放弃并退出吗？');
    }
    return true;
  };

  const btnClearAuto = sheet.querySelector('#btnClearAutoDraft');
  if (btnClearAuto) {
    btnClearAuto.onclick = () => {
      clearAutoDraft();
      openPublishModal(null, null, {
        category: 'movie',
        title: '',
        content: '',
        imageUrls: [],
        watchPlatforms: []
      });
    };
  }

  const btnToggleTray = sheet.querySelector('#btnToggleDraftTray');
  const draftTrayEl = sheet.querySelector('#pubDraftTray');
  if (btnToggleTray && draftTrayEl) {
    const paintDraftTray = () => {
      const list = loadSavedDrafts();
      btnToggleTray.textContent = `📂 草稿箱 (${list.length})`;
      if (list.length === 0) {
        draftTrayEl.classList.add('hidden');
        btnToggleTray.classList.add('hidden');
        return;
      }
      draftTrayEl.innerHTML = list
        .map(
          (d) => `
          <div class="draft-row">
            <div style="min-width:0;flex:1;cursor:pointer" data-pick-saved-draft="${esc(d.draftId)}">
              <div style="font-size:13px;font-weight:650">${esc(d.title || '未填作品名')} <span class="cat-tag">${esc(CATEGORY_META[d.category]?.label || '')}</span></div>
              <div style="font-size:12px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc((d.content || '暂无评语').slice(0, 38))}</div>
            </div>
            <div style="display:flex;gap:5px;flex-shrink:0">
              <button type="button" class="btn-primary" style="padding:3px 9px;font-size:12px" data-pick-saved-draft="${esc(d.draftId)}">载入</button>
              <button type="button" class="btn-secondary" style="padding:3px 7px;font-size:12px" data-rm-saved-draft="${esc(d.draftId)}">✕</button>
            </div>
          </div>`
        )
        .join('');
      draftTrayEl.querySelectorAll('[data-pick-saved-draft]').forEach((el) => {
        el.onclick = () => {
          const picked = loadSavedDrafts().find((x) => x.draftId === el.getAttribute('data-pick-saved-draft'));
          if (picked) openPublishModal(null, null, picked);
        };
      });
      draftTrayEl.querySelectorAll('[data-rm-saved-draft]').forEach((b) => {
        b.onclick = () => {
          removeSavedDraft(b.getAttribute('data-rm-saved-draft'));
          paintDraftTray();
        };
      });
    };
    btnToggleTray.onclick = () => {
      draftTrayEl.classList.toggle('hidden');
      if (!draftTrayEl.classList.contains('hidden')) paintDraftTray();
    };
  }

  const btnStashDraft = sheet.querySelector('#btnStashDraft');
  if (btnStashDraft) {
    btnStashDraft.onclick = () => {
      const snap = collectDraftSnapshot();
      if (!snap.title.trim() && !snap.content.trim() && snap.imageUrls.length === 0) {
        return toast('先写点内容或填个作品名再存草稿吧');
      }
      upsertSavedDraft(snap);
      clearAutoDraft();
      closeModal();
      toast('📂 已存入草稿箱');
      if (state.activeTab === 'me') renderMeTab();
    };
  }

  const pubResPaste = sheet.querySelector('#pubResPaste');
  if (pubResPaste) {
    pubResPaste.oninput = (e) => {
      const { url, accessCode } = parseNetdiskShareText(e.target.value);
      if (url) pubResPaste.dataset.cleanUrl = url;
      if (accessCode) sheet.querySelector('#pubResCode').value = accessCode;
      syncOptToggleBadges();
    };
  }
  const pubResFile = sheet.querySelector('#pubResFile');
  if (pubResFile) pubResFile.onchange = syncOptToggleBadges;

  // 提交发布
  sheet.querySelector('#btnSubmitPublish').onclick = async (e) => {
    const btn = e.currentTarget;
    const title = sheet.querySelector('#pubTitle').value.trim();
    if (!title) return toast('请填写作品名称');

    const rawPaste = pubResPaste ? pubResPaste.value.trim() : '';
    const parsedLink = parseNetdiskShareText(rawPaste);
    const attachedLink = parsedLink.url
      ? {
          url: parsedLink.url,
          accessCode: sheet.querySelector('#pubResCode')?.value.trim() || parsedLink.accessCode,
          note: sheet.querySelector('#pubResNote')?.value.trim() || ''
        }
      : null;
    const attachedFile = sheet.querySelector('#pubResFile')?.files?.[0] || null;

    btn.disabled = true;
    btn.textContent = '发布中...';
    const customPlats = (sheet.querySelector('#pubCustomPlatform')?.value || '')
      .split(/[,，、/]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const finalPlatforms = [...new Set([...draft.watchPlatforms, ...customPlats])];

    try {
      const res = await api('/api/reviews/upsert', 'POST', {
        userId: state.currentUser.id,
        media: {
          id: draft.mediaId,
          category: draft.category,
          title,
          coverUrl: sheet.querySelector('#pubCoverUrl').value.trim(),
          genres: sheet.querySelector('#pubGenres').value,
          watchPlatforms: finalPlatforms,
          regionLanguage: sheet.querySelector('#pubRegion').value.trim(),
          releaseYear: sheet.querySelector('#pubYear').value.trim(),
          creator: sheet.querySelector('#pubCreator').value.trim(),
          summary: sheet.querySelector('#pubSummary').value.trim(),
          externalSource: draft.externalSource,
          externalId: draft.externalId
        },
        review: {
          watchStatus: draft.watchStatus,
          attitude: draft.watchStatus === 'wish' ? null : draft.attitude,
          rating: draft.watchStatus === 'wish' ? null : draft.rating,
          content: pubContentTa.value.trim(),
          imageUrls: draft.imageUrls,
          isSpoiler: sheet.querySelector('#pubSpoiler').checked
        },
        mentionUserIds: [...draft.mentionIds],
        mentionNote: mentionNoteInput ? mentionNoteInput.value.trim() : '',
        attachedLink
      });

      if (attachedFile && res.mediaItem?.id) {
        btn.textContent = '正在上传附件...';
        await uploadResourceBinary(
          res.mediaItem.id,
          attachedFile,
          sheet.querySelector('#pubResNote')?.value.trim() || ''
        );
      }

      if (!isEditingExisting) {
        clearAutoDraft();
        if (activeDraftId) removeSavedDraft(activeDraftId);
      }
      closeModal();
      toast(res.mergedExisting ? '已发布并归并至同作品条目' : '发布成功');
      await bootstrap();
    } catch (err) {
      toast(err.message);
      btn.disabled = false;
      btn.textContent = isEditingExisting ? '保存修改' : '发布';
    }
  };
}

// === 模态框 3：登录 / 凭圈子邀请码注册 ===
function openAuthModal() {
  const sheet = openModal(`
    <div class="modal-head">
      <h2>🔑 友邻账号登录 / 加入小馆</h2>
      <button class="close-btn" data-close-modal>✕</button>
    </div>

    <div class="seg-group" style="margin-bottom:14px">
      <button type="button" class="seg-item active" id="tabBtnRegister">✨ 凭邀请码加入新账号</button>
      <button type="button" class="seg-item" id="tabBtnLogin">👋 已有账号登录</button>
    </div>

    <div id="boxRegister">
      <div class="form-group">
        <label class="form-label">朋友圈专属邀请码 *</label>
        <input id="regInvite" class="form-input" placeholder="向馆主索取（当前默认体验码: FRIENDS）" value="${state.config.isDemoSeeded ? 'FRIENDS' : ''}" />
      </div>
      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">你的昵称 *</label>
          <input id="regNickname" class="form-input" placeholder="大家熟悉的名字" />
        </div>
        <div class="form-group">
          <label class="form-label">设置简单登录口令 (4位+) *</label>
          <input id="regPin" type="password" class="form-input" placeholder="如 1234，下次换手机登录用" />
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">一句话口味签名（选填）</label>
        <input id="regBio" class="form-input" placeholder="如：悬疑剧十级学者 / 播客重度听众" />
      </div>
      <button id="btnDoRegister" class="btn-primary" style="width:100%;padding:11px">加入我们的小馆</button>
    </div>

    <div id="boxLogin" class="hidden">
      <div class="form-group">
        <label class="form-label">昵称</label>
        <input id="loginNickname" class="form-input" placeholder="输入你在小馆的昵称" />
      </div>
      <div class="form-group">
        <label class="form-label">登录口令</label>
        <input id="loginPin" type="password" class="form-input" placeholder="输入你的口令（演示账号口令均为 1234）" />
      </div>
      <button id="btnDoLogin" class="btn-primary" style="width:100%;padding:11px">登录</button>
    </div>
  `);

  const tabReg = sheet.querySelector('#tabBtnRegister');
  const tabLog = sheet.querySelector('#tabBtnLogin');
  const boxReg = sheet.querySelector('#boxRegister');
  const boxLog = sheet.querySelector('#boxLogin');

  tabReg.onclick = () => {
    tabReg.classList.add('active');
    tabLog.classList.remove('active');
    boxReg.classList.remove('hidden');
    boxLog.classList.add('hidden');
  };
  tabLog.onclick = () => {
    tabLog.classList.add('active');
    tabReg.classList.remove('active');
    boxLog.classList.remove('hidden');
    boxReg.classList.add('hidden');
  };

  sheet.querySelector('#btnDoRegister').onclick = async () => {
    try {
      const res = await api('/api/auth/register', 'POST', {
        inviteCode: sheet.querySelector('#regInvite').value,
        nickname: sheet.querySelector('#regNickname').value,
        pin: sheet.querySelector('#regPin').value,
        bio: sheet.querySelector('#regBio').value
      });
      state.currentUser = res.user;
      localStorage.setItem('fmd_user_id', res.user.id);
      closeModal();
      toast(`🎉 欢迎加入，${res.user.nickname}！`);
      await bootstrap();
    } catch (err) {
      toast(err.message);
    }
  };

  sheet.querySelector('#btnDoLogin').onclick = async () => {
    try {
      const res = await api('/api/auth/login', 'POST', {
        nickname: sheet.querySelector('#loginNickname').value,
        pin: sheet.querySelector('#loginPin').value
      });
      state.currentUser = res.user;
      localStorage.setItem('fmd_user_id', res.user.id);
      closeModal();
      toast(`欢迎回来，${res.user.nickname}！`);
      await bootstrap();
    } catch (err) {
      toast(err.message);
    }
  };
}

// === 模态框 4：个人头像、配色、签名与微信互动提醒绑定 ===
function openProfileEditModal(focusWx = false) {
  const me = state.currentUser;
  if (!me) return;
  let avatarUrl = me.avatarUrl || '';
  let avatarColor = me.avatarColor || '#2A6B4C';
  let clearWxTokenFlag = false;
  const colors = ['#2E6F4E', '#C26D53', '#4A6B82', '#8C6239', '#6C5B7B', '#3D7A74', '#B85D6F'];

  const sheet = openModal(`
    <div class="modal-head">
      <h2>编辑我的个人名片</h2>
      <button class="close-btn" data-close-modal>✕</button>
    </div>
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;flex-wrap:wrap">
      <div id="profAvatarPreview">${renderAvatarHtml(me, 'avatar-md')}</div>
      <label class="btn-secondary" style="cursor:pointer">
        📷 上传头像
        <input id="profAvatarFile" type="file" accept="image/*" class="hidden" />
      </label>
      <button type="button" id="btnClearAvatarImg" class="btn-secondary">纯色文字头像</button>
    </div>
    <div class="form-group">
      <label class="form-label">头像主题色</label>
      <div style="display:flex;gap:8px">
        ${colors
          .map(
            (c) => `<button type="button" data-pick-color="${c}"
                     style="width:28px;height:28px;border-radius:50%;background:${c};border:2px solid ${avatarColor === c ? '#111' : 'transparent'};cursor:pointer"></button>`
          )
          .join('')}
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">昵称</label>
      <input id="profNickname" class="form-input" value="${esc(me.nickname)}" />
    </div>
    <div class="form-group">
      <label class="form-label">口味签名</label>
      <input id="profBio" class="form-input" value="${esc(me.bio || '')}" placeholder="如：无限流与悬疑剧爱好者" />
    </div>

    <div id="wxPushBox" style="padding:11px 12px;border-radius:12px;background:var(--bg-page);border:1px solid var(--border-light);margin-bottom:14px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap">
        <span style="font-size:13px;font-weight:650">💬 微信互动通知 <span id="wxStatusBadge" class="${me.hasWxPush ? 'attitude-badge attitude-recommend' : 'genre-chip'}">${me.hasWxPush ? '已开启' : '未开启'}</span></span>
        <a href="https://www.pushplus.plus" target="_blank" rel="noopener" style="font-size:12px;color:var(--accent);font-weight:600;text-decoration:none">扫码领免费 Token ↗</a>
      </div>
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px;line-height:1.45">
        微信扫码登录 PushPlus 并关注公众号后，复制你的 Token 贴在下方，被评论或被 @ 时微信就会弹卡片直达该帖。
      </div>
      <div style="display:flex;gap:6px">
        <input id="profWxToken" type="password" class="form-input" placeholder="${me.hasWxPush ? '已绑定（留空保持不变，输入新值可覆盖）' : '粘贴你的 PushPlus Token'}" />
        <button type="button" id="btnTestWxPush" class="btn-secondary" style="white-space:nowrap;background:#fff">🔔 测试</button>
        ${me.hasWxPush ? `<button type="button" id="btnUnbindWxPush" class="btn-secondary" style="white-space:nowrap">停用</button>` : ''}
      </div>
    </div>

    <button id="btnSaveProfile" class="btn-primary" style="width:100%;padding:10px">保存个人资料</button>
  `);

  if (focusWx) {
    setTimeout(() => sheet.querySelector('#profWxToken')?.focus(), 80);
  }

  const repaintPreview = () => {
    const nn = sheet.querySelector('#profNickname').value || me.nickname;
    sheet.querySelector('#profAvatarPreview').innerHTML = renderAvatarHtml(
      { nickname: nn, avatarUrl, avatarColor },
      'avatar-md'
    );
  };

  sheet.querySelector('#profAvatarFile').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    toast('正在压缩并上传头像...');
    avatarUrl = await uploadImageAndGetUrl(f, 240, 0.85);
    repaintPreview();
  };
  sheet.querySelector('#btnClearAvatarImg').onclick = () => {
    avatarUrl = '';
    repaintPreview();
  };
  sheet.querySelectorAll('[data-pick-color]').forEach((b) => {
    b.onclick = () => {
      avatarColor = b.getAttribute('data-pick-color');
      repaintPreview();
    };
  });

  const btnUnbind = sheet.querySelector('#btnUnbindWxPush');
  if (btnUnbind) {
    btnUnbind.onclick = () => {
      clearWxTokenFlag = true;
      sheet.querySelector('#profWxToken').value = '';
      sheet.querySelector('#profWxToken').placeholder = '已标记停用（点下方保存生效）';
      const badge = sheet.querySelector('#wxStatusBadge');
      badge.className = 'genre-chip';
      badge.textContent = '待停用';
      btnUnbind.classList.add('hidden');
    };
  }

  sheet.querySelector('#btnTestWxPush').onclick = async (e) => {
    const btn = e.currentTarget;
    const tok = sheet.querySelector('#profWxToken').value.trim();
    btn.disabled = true;
    btn.textContent = '发送中...';
    try {
      const res = await api('/api/profile/test-wx-push', 'POST', {
        userId: me.id,
        wxPushToken: tok
      });
      clearWxTokenFlag = false;
      state.currentUser = res.user;
      const badge = sheet.querySelector('#wxStatusBadge');
      badge.className = 'attitude-badge attitude-recommend';
      badge.textContent = '已开启';
      toast('✅ 测试卡片已推到微信，快去微信看看！');
    } catch (err) {
      toast(err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = '🔔 测试';
    }
  };

  sheet.querySelector('#btnSaveProfile').onclick = async () => {
    try {
      const tok = sheet.querySelector('#profWxToken').value.trim();
      const res = await api('/api/profile/update', 'POST', {
        userId: me.id,
        nickname: sheet.querySelector('#profNickname').value,
        bio: sheet.querySelector('#profBio').value,
        avatarColor,
        avatarUrl,
        wxPushToken: tok || undefined,
        clearWxPushToken: clearWxTokenFlag && !tok
      });
      state.currentUser = res.user;
      closeModal();
      toast('个人名片已更新');
      await bootstrap();
    } catch (err) {
      toast(err.message);
    }
  };
}

// === 模态框 5：上传圈内自定义梗图表情包 ===
function openStickerUploadModal() {
  if (!ensureLoggedIn()) return;
  let stickerDataUrl = '';
  const sheet = openModal(`
    <div class="modal-head">
      <h2>😊 上传圈内专属表情包</h2>
      <button class="close-btn" data-close-modal>✕</button>
    </div>
    <div class="form-group">
      <label class="form-label">选择表情图片（自动裁切压缩为小尺寸贴纸）</label>
      <input id="stkFileInput" type="file" accept="image/*" class="form-input" />
      <div id="stkPreview" style="margin-top:8px"></div>
    </div>
    <div class="form-group">
      <label class="form-label">表情包名字（2～8 字，如：笑死 / 催眠神作）</label>
      <input id="stkNameInput" class="form-input" maxlength="12" placeholder="给这张梗图起个短名字" />
    </div>
    <button id="btnSaveSticker" class="btn-primary" style="width:100%;padding:10px">保存表情包供全圈使用</button>
  `);

  sheet.querySelector('#stkFileInput').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    toast('正在压缩并上传贴纸...');
    stickerDataUrl = await uploadImageAndGetUrl(f, 200, 0.85);
    sheet.querySelector('#stkPreview').innerHTML =
      `<img src="${esc(stickerDataUrl)}" style="width:64px;height:64px;object-fit:contain;border-radius:8px;border:1px solid var(--border-light)" />`;
  };

  sheet.querySelector('#btnSaveSticker').onclick = async () => {
    const name = sheet.querySelector('#stkNameInput').value.trim();
    if (!stickerDataUrl || !name) return toast('请选择图片并填写表情名称');
    try {
      await api('/api/stickers/create', 'POST', {
        userId: state.currentUser.id,
        name,
        imageUrl: stickerDataUrl
      });
      closeModal();
      toast('🎉 新表情包已加入圈内贴纸库！');
      await bootstrap();
    } catch (err) {
      toast(err.message);
    }
  };
}

// === 模态框 6：圈子管理、AI API 接入与一键清空演示数据 ===
function openSettingsModal() {
  const cfg = state.config || {};
  if (!cfg.isDemoSeeded && !state.currentUser?.isAdmin) {
    toast('🔒 只有小馆创始人（馆主）可以打开管理设置');
    return;
  }
  const presetBtns = AI_PROVIDER_PRESETS.map(
    (p, idx) => `<button type="button" class="pill-btn" style="font-size:12px;padding:4px 10px" data-ai-preset="${idx}">${esc(p.name)}</button>`
  ).join('');

  const storageText =
    state.storageMode === 'supabase'
      ? '☁️ 已连接 Supabase 云端数据库（多端实时永久同步）'
      : '💻 当前使用本地文件存储 data/db.json（本地永久保存，线上部署可接入 Supabase）';

  const usedMB = ((cfg.usedStorageBytes || 0) / (1024 * 1024)).toFixed(2);

  const sheet = openModal(`
    <div class="modal-head">
      <h2>⚙️ 馆主专属后台设置（仅你可见）</h2>
      <button class="close-btn" data-close-modal>✕</button>
    </div>

    <div style="font-size:12px;padding:9px 12px;border-radius:10px;background:var(--bg-accent-soft);color:var(--accent);margin-bottom:13px;line-height:1.6">
      <div>存储状态：${esc(storageText)}</div>
      <div>📦 直传电子书/PDF 空间占用：<strong>${usedMB} MB</strong> / 1024 MB 免费额度（百度/夸克等网盘链接占 0 MB）</div>
    </div>

    <div class="form-row-2">
      <div class="form-group">
        <label class="form-label">小馆名称</label>
        <input id="cfgClubName" class="form-input" value="${esc(cfg.clubName || '友邻小馆')}" />
      </div>
      <div class="form-group">
        <label class="form-label">朋友注册邀请码</label>
        <input id="cfgInviteCode" class="form-input" placeholder="如 FRIENDS2027" value="${esc(cfg.inviteCode || 'FRIENDS')}" />
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">顶部副标题</label>
      <input id="cfgSubtitle" class="form-input" value="${esc(cfg.clubSubtitle || '')}" />
    </div>

    <div style="padding:12px;border-radius:14px;background:var(--bg-page);border:1px solid var(--border-light);margin-bottom:13px">
      <div style="font-weight:700;font-size:13.5px;margin-bottom:6px">
        🤖 接入你的 AI API 额度 ${cfg.hasAiKey ? '<span class="attitude-badge attitude-recommend">已配置 Key</span>' : '<span class="attitude-badge attitude-okay">当前使用本地规则兜底</span>'}
      </div>
      <div style="font-size:12px;color:var(--text-secondary);margin-bottom:8px">
        点击下方常用服务商可自动填好接口地址（你的 Key 仅保存在服务端，绝不会暴露在前端网页里）：
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px">${presetBtns}</div>

      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">API Base URL</label>
          <input id="cfgAiBaseUrl" class="form-input" value="${esc(cfg.aiBaseUrl || 'https://api.deepseek.com/v1')}" />
        </div>
        <div class="form-group">
          <label class="form-label">模型名称 (Model)</label>
          <input id="cfgAiModel" class="form-input" value="${esc(cfg.aiModel || 'deepseek-chat')}" />
        </div>
      </div>
      <div class="form-group" style="margin-bottom:8px">
        <label class="form-label">API Key（留空或保持 **** 则不覆盖原 Key）</label>
        <div style="display:flex;gap:8px">
          <input id="cfgAiKey" type="password" class="form-input" placeholder="${esc(cfg.maskedAiKey || 'sk-...')}" />
          <button type="button" id="btnTestAiKey" class="btn-secondary" style="white-space:nowrap">🔌 测试连接</button>
        </div>
      </div>
    </div>

    <details style="margin-bottom:14px;background:var(--bg-page);padding:10px 12px;border-radius:12px;border:1px solid var(--border-light)">
      <summary style="font-size:13px;font-weight:650;cursor:pointer">🌐 进阶可选：TMDB 影视海报 Key 与 Supabase 云数据库</summary>
      <div style="margin-top:10px">
        <div class="form-group">
          <label class="form-label">TMDB API Key（可选，填入后搜国产剧/综艺/韩剧自带官方高清中文海报）</label>
          <input id="cfgTmdbKey" type="password" class="form-input" placeholder="${esc(cfg.maskedTmdbKey || '不填也可用免费 iTunes/GoogleBooks + AI 补全')}" />
        </div>
        <div class="form-group">
          <label class="form-label">Supabase Project URL（部署上线发给微信朋友时填写）</label>
          <input id="cfgSbUrl" class="form-input" placeholder="https://xxxx.supabase.co" value="${esc(cfg.supabaseUrl || '')}" />
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Supabase Service Role Key</label>
          <input id="cfgSbKey" type="password" class="form-input" placeholder="${cfg.hasSupabase ? '已连接（留空保持不变）' : 'eyJhbGci...'}" />
        </div>
      </div>
    </details>

    <button id="btnSaveSettings" class="btn-primary" style="width:100%;padding:11px;margin-bottom:12px">💾 保存全部设置</button>

    <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px dashed var(--border-light)">
      <span style="font-size:12px;color:var(--text-muted)">体验完示例数据后，可一键清空正式拉朋友入驻：</span>
      ${cfg.isDemoSeeded
        ? `<button type="button" id="btnClearDemo" class="btn-danger-outline">🧹 清空演示数据</button>`
        : `<button type="button" id="btnRestoreDemo" class="btn-secondary">恢复演示示例</button>`}
    </div>
  `);

  sheet.querySelectorAll('[data-ai-preset]').forEach((btn) => {
    btn.onclick = () => {
      const p = AI_PROVIDER_PRESETS[Number(btn.getAttribute('data-ai-preset'))];
      sheet.querySelector('#cfgAiBaseUrl').value = p.baseUrl;
      sheet.querySelector('#cfgAiModel').value = p.model;
      toast(`已填入 ${p.name} 接口地址与推荐模型，粘贴 API Key 即可`);
    };
  });

  sheet.querySelector('#btnTestAiKey').onclick = async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = '连接中...';
    try {
      const r = await api('/api/admin/test-ai', 'POST', {
        userId: state.currentUser?.id || '',
        aiBaseUrl: sheet.querySelector('#cfgAiBaseUrl').value.trim(),
        aiModel: sheet.querySelector('#cfgAiModel').value.trim(),
        aiApiKey: sheet.querySelector('#cfgAiKey').value.trim()
      });
      toast(`✅ 连接成功！模型回复：${r.reply}`);
    } catch (err) {
      toast(`❌ ${err.message}`);
    } finally {
      btn.disabled = false;
      btn.textContent = '🔌 测试连接';
    }
  };

  sheet.querySelector('#btnSaveSettings').onclick = async () => {
    try {
      const r = await api('/api/admin/settings', 'POST', {
        userId: state.currentUser?.id || '',
        clubName: sheet.querySelector('#cfgClubName').value,
        clubSubtitle: sheet.querySelector('#cfgSubtitle').value,
        inviteCode: sheet.querySelector('#cfgInviteCode').value,
        aiBaseUrl: sheet.querySelector('#cfgAiBaseUrl').value,
        aiModel: sheet.querySelector('#cfgAiModel').value,
        aiApiKey: sheet.querySelector('#cfgAiKey').value,
        tmdbApiKey: sheet.querySelector('#cfgTmdbKey').value,
        supabaseUrl: sheet.querySelector('#cfgSbUrl').value,
        supabaseServiceKey: sheet.querySelector('#cfgSbKey').value
      });
      closeModal();
      toast(`✅ ${r.message}`);
      await bootstrap();
    } catch (err) {
      toast(err.message);
    }
  };

  const clearBtn = sheet.querySelector('#btnClearDemo');
  if (clearBtn) {
    clearBtn.onclick = async () => {
      const adminNickname = prompt('清空全部示例数据后，请设置你自己的馆主昵称：', '我');
      if (!adminNickname) return;
      const adminPin = prompt('请设置你的馆主登录口令（至少4位）：', '1234') || '1234';
      const r = await api('/api/admin/reset-demo', 'POST', {
        userId: state.currentUser?.id || '',
        adminNickname,
        adminPin
      });
      state.currentUser = r.adminUser;
      localStorage.setItem('fmd_user_id', r.adminUser.id);
      closeModal();
      toast(r.message);
      await bootstrap();
    };
  }

  const restoreBtn = sheet.querySelector('#btnRestoreDemo');
  if (restoreBtn) {
    restoreBtn.onclick = async () => {
      const check = prompt('⚠️ 警告：恢复演示示例会覆盖当前小馆里的全部正式记录！如确定恢复，请手动输入大写 DEMO：');
      if (check !== 'DEMO') return;
      await api('/api/admin/reset-demo', 'POST', {
        userId: state.currentUser?.id || '',
        mode: 'restore_seed'
      });
      localStorage.removeItem('fmd_user_id');
      closeModal();
      toast('已恢复初始演示示例数据');
      await bootstrap();
    };
  }
}

// === 全局事件绑定 ===
document.querySelectorAll('.nav-tab').forEach((btn) => {
  btn.onclick = () => {
    state.activeTab = btn.getAttribute('data-tab');
    renderActiveTab();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
});

document.getElementById('brandHomeBtn').onclick = () => {
  state.activeTab = 'feed';
  renderActiveTab();
};

document.getElementById('fabPublish').onclick = () => openPublishModal();
document.getElementById('btnOpenSettings').onclick = () => openSettingsModal();
document.getElementById('btnUserHeader').onclick = () => {
  if (state.currentUser) {
    state.activeTab = 'me';
    renderActiveTab();
  } else {
    openAuthModal();
  }
};

document.getElementById('modalBackdrop').onclick = (e) => {
  if (e.target.id === 'modalBackdrop') requestCloseModal();
};

document.getElementById('lightbox').onclick = () => {
  document.getElementById('lightbox').classList.add('hidden');
};

const btnDismissNy = document.getElementById('btnDismissNyBanner');
if (btnDismissNy) {
  btnDismissNy.onclick = () => {
    sessionStorage.setItem('fmd_ny2027_dismissed', '1');
    syncNewYearBanner();
  };
}

syncNewYearBanner();
const nyRemainMs = NY_2027_BANNER_EXPIRES_AT - Date.now();
if (nyRemainMs > 0 && nyRemainMs < 2147483647) {
  setTimeout(syncNewYearBanner, nyRemainMs + 500);
}

bootstrap();
