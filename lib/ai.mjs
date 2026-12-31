const CATEGORY_LABELS = {
  movie: '电影',
  tv: '电视剧',
  variety: '综艺',
  novel: '小说/网文',
  book: '图书',
  podcast: '播客',
  other: '其他'
};

const TMDB_GENRE_MAP = {
  28: '动作', 12: '冒险', 16: '动画', 35: '喜剧', 80: '犯罪', 99: '纪录片',
  18: '剧情', 10751: '家庭', 14: '奇幻', 36: '历史', 27: '恐怖', 10402: '音乐',
  9648: '悬疑', 10749: '爱情', 878: '科幻', 53: '惊悚', 10752: '战争',
  10759: '动作冒险', 10762: '儿童', 10764: '真人秀/综艺', 10765: '科幻奇幻',
  10767: '脱口秀', 10768: '政治历史'
};

const REGION_MAP = {
  CN: '中国大陆', HK: '中国香港', TW: '中国台湾', JP: '日本', KR: '韩国',
  US: '美国', GB: '英国', FR: '法国', DE: '德国', TH: '泰国', IN: '印度',
  zh: '中文', en: '英语', ja: '日语', ko: '韩语', fr: '法语', es: '西班牙语'
};

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// === 1. 公开免费数据源搜索（TMDB + Apple iTunes + Google Books + TVMaze）===
export async function searchExternalMedia(query, category, config, existingMedia = []) {
  const q = String(query || '').trim();
  if (!q) return [];

  const normQ = q.toLowerCase();
  // 先优先匹配圈子里已经有人创建过的条目，方便归并评价
  const localMatches = existingMedia
    .filter((m) => {
      const catOk = !category || category === 'all' || m.category === category;
      return catOk && (
        m.title.toLowerCase().includes(normQ) ||
        (m.creator && m.creator.toLowerCase().includes(normQ))
      );
    })
    .slice(0, 5)
    .map((m) => ({
      ...m,
      inClub: true
    }));

  const tasks = [];

  // (A) 电影 / 电视剧 / 综艺：若配置了 TMDB API Key 则优先用 TMDB 中文库
  if (config.tmdbApiKey && (!category || ['all', 'movie', 'tv', 'variety'].includes(category))) {
    tasks.push(searchTMDB(q, category, config.tmdbApiKey));
  }

  // (B) 播客 / 电影 / 电子书：Apple iTunes Search API（免费免 Key，国内直连快，海报高清）
  if (!category || ['all', 'podcast', 'movie', 'book', 'novel'].includes(category)) {
    tasks.push(searchItunes(q, category));
  }

  // (C) 出版图书 / 小说：Google Books API（免费免 Key）
  if (!category || ['all', 'book', 'novel'].includes(category)) {
    tasks.push(searchGoogleBooks(q));
  }

  // (D) 剧集 / 综艺免费补充源：TVMaze API（免 Key）
  if (!config.tmdbApiKey && (!category || ['all', 'tv', 'variety'].includes(category))) {
    tasks.push(searchTVMaze(q));
  }

  const settled = await Promise.allSettled(tasks);
  const remoteResults = [];
  for (const s of settled) {
    if (s.status === 'fulfilled' && Array.isArray(s.value)) {
      remoteResults.push(...s.value);
    }
  }

  // 按外部 ID 或标题+类别去重
  const seen = new Set(localMatches.map((m) => `${m.category}::${m.title.trim().toLowerCase()}`));
  const merged = [...localMatches];
  for (const item of remoteResults) {
    const key = `${item.category}::${String(item.title || '').trim().toLowerCase()}`;
    if (!item.title || seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
    if (merged.length >= 14) break;
  }

  return merged;
}

async function searchTMDB(query, categoryHint, apiKey) {
  const endpoint = categoryHint === 'movie'
    ? 'search/movie'
    : (categoryHint === 'tv' || categoryHint === 'variety')
      ? 'search/tv'
      : 'search/multi';
  const url = `https://api.themoviedb.org/3/${endpoint}?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(query)}&language=zh-CN&include_adult=false`;
  const resp = await fetchWithTimeout(url);
  if (!resp.ok) return [];
  const data = await resp.json();
  return (data.results || [])
    .filter((r) => r.media_type !== 'person')
    .slice(0, 6)
    .map((r) => {
      const isTv = r.media_type === 'tv' || Boolean(r.first_air_date) || endpoint === 'search/tv';
      const genres = (r.genre_ids || []).map((id) => TMDB_GENRE_MAP[id]).filter(Boolean).slice(0, 3);
      const isVariety = isTv && ((r.genre_ids || []).includes(10764) || (r.genre_ids || []).includes(10767) || categoryHint === 'variety');
      const dateStr = r.release_date || r.first_air_date || '';
      const lang = REGION_MAP[r.original_language] || r.original_language || '';
      const origin = Array.isArray(r.origin_country) && r.origin_country[0]
        ? (REGION_MAP[r.origin_country[0]] || r.origin_country[0])
        : '';
      return {
        category: isVariety ? 'variety' : (isTv ? 'tv' : 'movie'),
        title: r.title || r.name || '',
        coverUrl: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
        genres,
        regionLanguage: [origin, lang].filter(Boolean).join(' · '),
        releaseYear: dateStr ? Number(dateStr.slice(0, 4)) || null : null,
        creator: '',
        summary: (r.overview || '').slice(0, 180),
        externalSource: 'tmdb',
        externalId: `tmdb_${isTv ? 'tv' : 'movie'}_${r.id}`,
        inClub: false
      };
    });
}

async function searchItunes(query, categoryHint) {
  let mediaParam = 'all';
  if (categoryHint === 'podcast') mediaParam = 'podcast';
  else if (categoryHint === 'movie') mediaParam = 'movie';
  else if (categoryHint === 'book' || categoryHint === 'novel') mediaParam = 'ebook';

  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&country=CN&media=${mediaParam}&limit=6`;
  const resp = await fetchWithTimeout(url);
  if (!resp.ok) return [];
  const data = await resp.json();
  return (data.results || [])
    .map((r) => {
      let cat = 'other';
      if (r.kind === 'podcast' || r.wrapperType === 'track' && r.feedUrl) cat = 'podcast';
      else if (r.kind === 'feature-movie') cat = 'movie';
      else if (r.kind === 'tv-episode') cat = 'tv';
      else if (r.kind === 'ebook') cat = categoryHint === 'novel' ? 'novel' : 'book';
      else if (categoryHint && categoryHint !== 'all') cat = categoryHint;
      else return null;

      const hiResArt = r.artworkUrl100
        ? r.artworkUrl100.replace('100x100bb', '600x600bb')
        : '';
      const year = r.releaseDate ? Number(String(r.releaseDate).slice(0, 4)) || null : null;
      return {
        category: cat,
        title: r.collectionName || r.trackName || '',
        coverUrl: hiResArt,
        genres: r.primaryGenreName ? [r.primaryGenreName] : [],
        regionLanguage: REGION_MAP[r.country] || r.country || '中文',
        releaseYear: year,
        creator: r.artistName || '',
        summary: String(r.longDescription || r.description || '').replace(/<[^>]+>/g, '').slice(0, 180),
        externalSource: 'itunes',
        externalId: `itunes_${r.collectionId || r.trackId}`,
        inClub: false
      };
    })
    .filter(Boolean);
}

async function searchGoogleBooks(query) {
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=5`;
  const resp = await fetchWithTimeout(url);
  if (!resp.ok) return [];
  const data = await resp.json();
  return (data.items || []).map((item) => {
    const info = item.volumeInfo || {};
    let thumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
    if (thumb.startsWith('http://')) thumb = 'https://' + thumb.slice(7);
    const yearMatch = String(info.publishedDate || '').match(/\d{4}/);
    return {
      category: 'book',
      title: info.title || '',
      coverUrl: thumb,
      genres: Array.isArray(info.categories) ? info.categories.slice(0, 3) : [],
      regionLanguage: REGION_MAP[info.language] || info.language || '',
      releaseYear: yearMatch ? Number(yearMatch[0]) : null,
      creator: Array.isArray(info.authors) ? info.authors.join(' / ') : '',
      summary: String(info.description || '').slice(0, 180),
      externalSource: 'google_books',
      externalId: `gbook_${item.id}`,
      inClub: false
    };
  });
}

async function searchTVMaze(query) {
  const url = `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`;
  const resp = await fetchWithTimeout(url);
  if (!resp.ok) return [];
  const data = await resp.json();
  return (data || []).slice(0, 5).map((entry) => {
    const s = entry.show || {};
    const isVariety = ['Variety', 'Reality', 'Talk Show', 'Game Show'].includes(s.type);
    const country = s.network?.country?.code || s.webChannel?.country?.code || '';
    return {
      category: isVariety ? 'variety' : 'tv',
      title: s.name || '',
      coverUrl: s.image?.original || s.image?.medium || '',
      genres: Array.isArray(s.genres) ? s.genres.slice(0, 3) : [],
      regionLanguage: [REGION_MAP[country] || country, s.language].filter(Boolean).join(' · '),
      releaseYear: s.premiered ? Number(s.premiered.slice(0, 4)) || null : null,
      creator: s.network?.name || s.webChannel?.name || '',
      summary: String(s.summary || '').replace(/<[^>]+>/g, '').slice(0, 180),
      externalSource: 'tvmaze',
      externalId: `tvmaze_${s.id}`,
      inClub: false
    };
  });
}

// === 2. 通用 OpenAI 兼容大模型调用封装 ===
export async function callLLM(messages, config, temperature = 0.4) {
  if (!config.aiApiKey) {
    throw new Error('NO_AI_KEY');
  }
  const url = `${config.aiBaseUrl}/chat/completions`;
  const resp = await fetchWithTimeout(
    url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.aiApiKey}`
      },
      body: JSON.stringify({
        model: config.aiModel || 'deepseek-chat',
        messages,
        temperature
      })
    },
    22000
  );

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`AI 接口调用失败 (${resp.status}): ${errText.slice(0, 200)}`);
  }
  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content || '';
  return content.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

function extractJsonFromText(raw) {
  const cleaned = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/```json/gi, '')
    .replace(/```/g, '')
    .trim();
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
  }
  return JSON.parse(cleaned);
}

// === 3. AI 功能 A：从网文文案 / 杂乱推荐语 / 作品名自动提取元数据（给朋友减负）===
export async function aiParseMediaText(rawText, categoryHint, config) {
  const text = String(rawText || '').trim();
  if (!text) throw new Error('请输入作品名称或简介文案');

  if (config.aiApiKey) {
    try {
      const sysPrompt = `你是一个精通全球电影、电视剧、综艺、中文网络小说（晋江/起点/番茄/长佩/豆瓣阅读）、出版图书和中文/英文播客的书影音资料整理助手。
请根据用户提供的作品名称、链接文字或杂乱推荐文案，识别或补全该作品的真实元数据，并严格输出单个 JSON 对象（不要输出任何额外解释）：
{
  "title": "作品标准名称（去掉书名号）",
  "category": "只能取以下之一: movie | tv | variety | novel | book | podcast | other",
  "genres": ["题材标签1", "题材标签2", "题材标签3"],
  "regionLanguage": "国家/地区与语言，例如：中国大陆 · 国语、韩国 · 韩语、中国大陆 · 中文网文",
  "releaseYear": 2024,
  "creator": "导演 / 作者 / 主播名称（未知可留空字符串）",
  "summary": "60~120字精炼客观的作品简介，不要剧透大结局"
}`;
      const userPrompt = `用户指定倾向分类: ${categoryHint || '自动判断'}\n用户输入内容:\n${text}`;
      const reply = await callLLM(
        [
          { role: 'system', content: sysPrompt },
          { role: 'user', content: userPrompt }
        ],
        config,
        0.2
      );
      const parsed = extractJsonFromText(reply);
      return {
        category: CATEGORY_LABELS[parsed.category] ? parsed.category : (categoryHint || 'novel'),
        title: String(parsed.title || text).replace(/^[《「【]|[》」】]$/g, '').trim(),
        genres: Array.isArray(parsed.genres) ? parsed.genres.slice(0, 4).map(String) : [],
        regionLanguage: String(parsed.regionLanguage || '中文'),
        releaseYear: Number(parsed.releaseYear) || null,
        creator: String(parsed.creator || ''),
        summary: String(parsed.summary || '').slice(0, 220),
        aiMode: 'live_api'
      };
    } catch (err) {
      if (err.message !== 'NO_AI_KEY') {
        console.warn('[AI Parse] 回退本地规则解析:', err.message);
      }
    }
  }

  // 未配置 AI API Key 时的本地智能规则提取兜底（确保开箱即可丝滑体验）
  const bookMatch = text.match(/《([^》]+)》/) || text.match(/「([^」]+)」/);
  const title = bookMatch ? bookMatch[1].trim() : text.split(/[\n，。！？—\-:：]/)[0].trim().slice(0, 32);
  const authorMatch = text.match(/(?:作者|导演|主播|by|BY)[:：\s]*([^\n，。,；;]{2,18})/);
  let detectedCat = categoryHint && categoryHint !== 'all' ? categoryHint : 'novel';
  if (/播客|单集|小宇宙|FM|主播/i.test(text)) detectedCat = 'podcast';
  else if (/综艺|真人秀|喜人|脱口秀|恋综/.test(text)) detectedCat = 'variety';
  else if (/电影|院线|导演|银幕/.test(text)) detectedCat = 'movie';
  else if (/电视剧|韩剧|日剧|美剧|第.+集/.test(text)) detectedCat = 'tv';
  else if (/晋江|起点|番茄|无限流|穿书|修仙|重生|古言|现言|网文|章/.test(text)) detectedCat = 'novel';

  const keywordPool = [
    '悬疑', '无限流', '群像', '喜剧', '女性成长', '科幻', '奇幻', '甜宠',
    '穿书', '推理', '治愈', '家庭', '职场', '犯罪', '历史', '文化观察', '真案'
  ];
  const genres = keywordPool.filter((kw) => text.includes(kw)).slice(0, 3);
  if (genres.length === 0) genres.push(CATEGORY_LABELS[detectedCat] || '精选');

  let regionLanguage = '中国大陆 · 中文';
  if (/韩剧|韩国/.test(text)) regionLanguage = '韩国 · 韩语';
  else if (/日剧|日本|动漫/.test(text)) regionLanguage = '日本 · 日语';
  else if (/美剧|英剧|欧美|English/i.test(text)) regionLanguage = '欧美 · 英语';

  return {
    category: detectedCat,
    title: title || '未命名作品',
    genres,
    regionLanguage,
    releaseYear: new Date().getFullYear(),
    creator: authorMatch ? authorMatch[1].trim() : '',
    summary: text.length > 20 ? text.slice(0, 140) : `由好友录入的${CATEGORY_LABELS[detectedCat]}条目《${title}》。（在右上角「设置」填入你的 AI API Key 后，仅输名字即可由大模型自动联网回忆补全完整题材与简介）`,
    aiMode: 'local_fallback'
  };
}

// === 4. AI 功能 B：学习个人评价历史，生成口味画像与相似推荐 ===
export async function aiBuildTasteProfile(user, userReviews, mediaMap, config) {
  const enriched = userReviews
    .map((r) => {
      const m = mediaMap.get(r.mediaId);
      if (!m) return null;
      return {
        title: m.title,
        category: CATEGORY_LABELS[m.category] || m.category,
        genres: m.genres,
        status: r.watchStatus,
        attitude: r.attitude,
        rating: r.rating,
        comment: r.content
      };
    })
    .filter(Boolean);

  if (config.aiApiKey && enriched.length > 0) {
    const sysPrompt = `你是一位懂书影音、网文与播客的私人文化买手。请根据这位朋友在熟人小圈子里的打分、强推与弃坑记录，提炼 TA 的独特审美画像，并推荐 3 部 TA 还没在列表里记录过、但极可能戳中 TA 的高口碑作品（跨影视/小说/播客均可）。
严格输出如下 JSON：
{
  "tasteTags": ["4~6字的鲜明口味标签1", "标签2", "标签3"],
  "tasteSummary": "50~90字温暖敏锐的第二人称口味侧写（用“你...”开头）",
  "aiRecommendations": [
    { "title": "推荐作品名", "category": "movie|tv|variety|novel|book|podcast", "reason": "35~60字贴合其历史喜好的定制推荐理由" }
  ]
}`;
    const reply = await callLLM(
      [
        { role: 'system', content: sysPrompt },
        { role: 'user', content: `用户昵称：${user.nickname}\n历史评价记录 JSON：\n${JSON.stringify(enriched)}` }
      ],
      config,
      0.6
    );
    const parsed = extractJsonFromText(reply);
    return {
      tasteTags: Array.isArray(parsed.tasteTags) ? parsed.tasteTags.slice(0, 4) : ['杂食鉴赏家'],
      tasteSummary: String(parsed.tasteSummary || ''),
      aiRecommendations: Array.isArray(parsed.aiRecommendations) ? parsed.aiRecommendations.slice(0, 3) : [],
      lastReviewCount: userReviews.length,
      source: 'live_api',
      updatedAt: new Date().toISOString()
    };
  }

  // 本地无 Key 智能统计回退
  const tagFreq = new Map();
  for (const item of enriched) {
    if (item.attitude === 'skip' || item.status === 'dropped') continue;
    for (const g of item.genres || []) {
      tagFreq.set(g, (tagFreq.get(g) || 0) + 1);
    }
  }
  const topGenres = [...tagFreq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([g]) => `${g}爱好者`);

  return {
    tasteTags: topGenres.length > 0 ? topGenres : ['高品味探索者', '小馆常驻友邻'],
    tasteSummary: `你目前已记录了 ${enriched.length} 部书影音播客，偏好鲜明、绝不盲从大众评分。（配置 AI API Key 后可解锁大模型深度口味侧写与跨题材精准私荐）`,
    aiRecommendations: [
      { title: '重启人生（ブラッシュアップライフ）', category: 'tv', reason: '轻盈幽默的日常轮回神剧，好友闲聊式的台词节奏极度舒适。' },
      { title: '诡秘之主', category: 'novel', reason: '世界观架构严密、群像刻画生动的现象级长篇幻想悬疑网文。' },
      { title: '忽左忽右', category: 'podcast', reason: '视野开阔的历史与文化深度对谈播客，通勤散步绝佳伴侣。' }
    ],
    lastReviewCount: userReviews.length,
    source: 'local_fallback',
    updatedAt: new Date().toISOString()
  };
}

// === 5. AI 功能 C：聚会多人选片终结者（求多个好友的最大公约数推荐）===
export async function aiPartyRecommend(selectedUsers, allReviews, mediaMap, sceneNote, config) {
  const watchedIds = new Set();
  const profilesDesc = selectedUsers.map((u) => {
    const uRevs = allReviews.filter((r) => r.userId === u.id);
    uRevs.forEach((r) => {
      if (r.watchStatus === 'done' || r.watchStatus === 'dropped') watchedIds.add(r.mediaId);
    });
    const loved = uRevs
      .filter((r) => r.attitude === 'recommend' || (r.rating && r.rating >= 4))
      .map((r) => mediaMap.get(r.mediaId)?.title)
      .filter(Boolean);
    const hated = uRevs
      .filter((r) => r.attitude === 'skip' || r.watchStatus === 'dropped')
      .map((r) => mediaMap.get(r.mediaId)?.title)
      .filter(Boolean);
    return `${u.nickname}（喜欢：${loved.join('、') || '暂无'}；排雷弃坑：${hated.join('、') || '无'}）`;
  });

  if (config.aiApiKey) {
    const sysPrompt = `你是朋友圈聚会选片/选综艺/选播客裁判。请根据到场几位好友各自的喜好与雷区，避开他们已经看过的作品，推荐 3 部能让在场所有人都看得开心的“最大公约数佳作”。
严格输出 JSON：
{
  "headline": "一句幽默精准的合拍度总结（30字内）",
  "picks": [
    { "title": "作品名", "category": "movie|tv|variety|podcast", "reason": "为什么能同时讨好这几位朋友（50字内）" }
  ]
}`;
    const reply = await callLLM(
      [
        { role: 'system', content: sysPrompt },
        {
          role: 'user',
          content: `到场好友：\n${profilesDesc.join('\n')}\n聚会场景需求：${sceneNote || '周末聚餐轻松合看'}\n需避开已看作品：${[...watchedIds].map((id) => mediaMap.get(id)?.title).filter(Boolean).join('、')}`
        }
      ],
      config,
      0.65
    );
    const parsed = extractJsonFromText(reply);
    return {
      headline: parsed.headline || '已为你们锁定三部零踩雷公约数好片！',
      picks: Array.isArray(parsed.picks) ? parsed.picks.slice(0, 3) : [],
      source: 'live_api'
    };
  }

  const names = selectedUsers.map((u) => u.nickname).join('、');
  return {
    headline: `${names} 口味交集锁定：节奏明快、有笑有梗且绝不催眠！`,
    picks: [
      { title: '利刃出鞘 (Knives Out)', category: 'movie', reason: '全员戏精的古典庄园悬疑喜剧，反转密集不闷场，聚餐合看气氛绝佳。' },
      { title: '快乐再出发 第一季', category: 'variety', reason: '熟人局穷游造梗天花板，随便点开一期都能让全场笑出鹅叫。' },
      { title: '年会不能停！', category: 'movie', reason: '笑点密集又解气的高分荒诞喜剧，朋友坐一起吐槽共鸣感拉满。' }
    ],
    source: 'local_fallback'
  };
}

// === 6. AI 功能 D：月度榜单毒舌/温馨圈子观察语 ===
export async function aiGenerateMonthlyDigest(monthStr, digestStats, config) {
  if (config.aiApiKey) {
    const sysPrompt = `你是熟人书影音小圈子的月刊主编，请根据本月好友们的观影读书播客统计摘要，写一段 60~110 字、像老朋友一样幽默灵动又有温度的「月度圈子精神状态观察语」（不要用公文腔，要有朋友间调侃的活人感）。直接输出纯文本段落即可。`;
    const reply = await callLLM(
      [
        { role: 'system', content: sysPrompt },
        { role: 'user', content: `月份：${monthStr}\n本月统计数据：${JSON.stringify(digestStats)}` }
      ],
      config,
      0.7
    );
    return { text: reply.replace(/^["“]|["”]$/g, ''), source: 'live_api' };
  }

  const topTitle = digestStats.consensusTop?.[0]?.title || '好作品';
  const mvpName = digestStats.activeUsers?.[0]?.nickname || '大家';
  const divTitle = digestStats.controversyTop?.[0]?.title;
  return {
    text: `${monthStr} 小馆精神状态报告：本月「${mvpName}」凭借惊人阅片量喜提劳模称号，《${topTitle}》毫无悬念拿下圈内全票强推${divTitle ? `，而《${divTitle}》则成功让友邻们吵出了本年度最大分差` : ''}。愿下个月大家继续互相投喂好精神食粮，绝不踩雷！`,
    source: 'local_fallback'
  };
}
