const CATEGORY_LABELS = {
  movie: '电影',
  tv: '电视剧',
  variety: '综艺',
  novel: '小说/网文',
  book: '图书',
  podcast: '播客',
  music: '歌曲/音乐',
  game: '游戏',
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

const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

// === 0. 直接解析豆瓣读书/豆瓣电影链接或通过豆瓣镜像索引库 NeoDB 抓取 ===
export async function fetchFromWebPageUrl(targetUrl, categoryHint = '') {
  const cleanUrl = String(targetUrl || '').trim();
  if (!/^https?:\/\//i.test(cleanUrl)) return null;

  // 1) 优先通过开放书影音索引 NeoDB 的 fetch 接口（支持豆瓣读书/电影/播客 URL 秒转结构化数据与无防盗链高清图）
  try {
    const neoFetchUrl = 'https://neodb.social/api/catalog/fetch?url=' + encodeURIComponent(cleanUrl);
    const neoResp = await fetchWithTimeout(neoFetchUrl, { headers: { Accept: 'application/json' } }, 6500);
    if (neoResp.ok) {
      const item = await neoResp.json();
      if (item && (item.title || item.display_title)) {
        return mapNeoDbItem(item, categoryHint);
      }
    }
  } catch {
    // 忽略并走网页直抓兜底
  }

  // 2) 直接请求豆瓣或网文页面 HTML 提取 OpenGraph 与 JSON-LD 元数据
  try {
    const htmlResp = await fetchWithTimeout(
      cleanUrl,
      {
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'text/html,application/xhtml+xml'
        }
      },
      7000
    );
    if (!htmlResp.ok) return null;
    const html = await htmlResp.text();

    const ogTitle =
      html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<title>([^<]+)<\/title>/i)?.[1] ||
      '';
    const ogImg =
      html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1] || '';
    const ogDesc =
      html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
      '';

    let ldAuthor = '';
    let ldYear = null;
    const ldMatch = html.match(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i);
    if (ldMatch) {
      try {
        const ld = JSON.parse(ldMatch[1].trim());
        const authors = Array.isArray(ld.author)
          ? ld.author.map((a) => a?.name).filter(Boolean)
          : ld.author?.name
            ? [ld.author.name]
            : [];
        const directors = Array.isArray(ld.director)
          ? ld.director.map((d) => d?.name).filter(Boolean)
          : ld.director?.name
            ? [ld.director.name]
            : [];
        ldAuthor = [...authors, ...directors].slice(0, 3).join(' / ');
        const ym = String(ld.datePublished || '').match(/\d{4}/);
        if (ym) ldYear = Number(ym[0]);
      } catch {
        // ignore broken ld+json
      }
    }

    const title = decodeHtmlEntities(ogTitle).replace(/\s*\(豆瓣\)\s*$/, '').trim();
    if (!title) return null;

    let cat = categoryHint && categoryHint !== 'all' ? categoryHint : 'book';
    if (cleanUrl.includes('book.douban')) cat = categoryHint === 'novel' ? 'novel' : 'book';
    else if (cleanUrl.includes('movie.douban')) cat = categoryHint === 'tv' || categoryHint === 'variety' ? categoryHint : 'movie';
    else if (cleanUrl.includes('music.douban')) cat = 'music';
    else if (cleanUrl.includes('steampowered')) cat = 'game';

    return {
      category: cat,
      title,
      coverUrl: decodeHtmlEntities(ogImg),
      genres: [],
      regionLanguage: '中文',
      watchPlatforms: [],
      releaseYear: ldYear,
      creator: decodeHtmlEntities(ldAuthor),
      summary: decodeHtmlEntities(ogDesc).slice(0, 220),
      externalSource: 'douban_web',
      externalId: cleanUrl,
      inClub: false
    };
  } catch {
    return null;
  }
}

function mapNeoDbItem(it, categoryHint = '') {
  const rawCat = String(it.category || '').toLowerCase();
  let cat = 'book';
  if (rawCat === 'movie') cat = 'movie';
  else if (rawCat === 'tv') {
    const gStr = (it.genre || []).join(' ');
    cat = /真人秀|综艺|脱口秀/.test(gStr) || categoryHint === 'variety' ? 'variety' : 'tv';
  } else if (rawCat === 'podcast') cat = 'podcast';
  else if (rawCat === 'music' || rawCat === 'album') cat = 'music';
  else if (rawCat === 'game') cat = 'game';
  else if (rawCat === 'book') {
    cat = categoryHint === 'novel' || /网文|晋江|起点|番茄|小说/.test(String(it.brief || '')) ? 'novel' : 'book';
  } else if (categoryHint && categoryHint !== 'all') {
    cat = categoryHint;
  }

  const creators = [
    ...(Array.isArray(it.artist) ? it.artist : []),
    ...(Array.isArray(it.developer) ? it.developer : []),
    ...(Array.isArray(it.author) ? it.author : []),
    ...(Array.isArray(it.director) ? it.director : [])
  ]
    .filter(Boolean)
    .slice(0, 3)
    .join(' / ');

  const area = Array.isArray(it.area) ? it.area.join(' / ') : String(it.area || '');
  const lang = Array.isArray(it.language) ? it.language.join(' / ') : String(it.language || '');
  const yearMatch = String(it.year || it.pub_year || '').match(/\d{4}/);

  return {
    category: cat,
    title: String(it.display_title || it.title || '').trim(),
    coverUrl: it.cover_image_url || '',
    genres: Array.isArray(it.genre) ? it.genre.slice(0, 4) : [],
    regionLanguage: [area, lang].filter(Boolean).join(' · ') || '中文',
    watchPlatforms: [],
    releaseYear: yearMatch ? Number(yearMatch[0]) : null,
    creator: creators,
    summary: String(it.brief || '').replace(/\s+/g, ' ').trim().slice(0, 200),
    externalSource: 'neodb_douban',
    externalId: `neodb_${it.uuid || it.id || it.url || ''}`,
    sourceBadge: '豆瓣/NeoDB',
    inClub: false
  };
}

async function searchNeoDB(query, categoryHint) {
  let neoCat = '';
  if (categoryHint === 'movie') neoCat = '&category=movie';
  else if (categoryHint === 'tv' || categoryHint === 'variety') neoCat = '&category=tv';
  else if (categoryHint === 'book' || categoryHint === 'novel') neoCat = '&category=book';
  else if (categoryHint === 'podcast') neoCat = '&category=podcast';
  else if (categoryHint === 'music') neoCat = '&category=music';
  else if (categoryHint === 'game') neoCat = '&category=game';

  const url = 'https://neodb.social/api/catalog/search?query=' + encodeURIComponent(query) + neoCat;
  const resp = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 6500);
  if (!resp.ok) return [];
  const data = await resp.json();
  const list = Array.isArray(data) ? data : (data.data || data.results || []);
  return list
    .slice(0, 6)
    .map((it) => mapNeoDbItem(it, categoryHint))
    .filter((x) => Boolean(x.title));
}

async function searchDoubanSuggest(query, categoryHint) {
  const results = [];
  const wantBook = !categoryHint || ['all', 'novel', 'book'].includes(categoryHint);
  const wantMovie = !categoryHint || ['all', 'movie', 'tv', 'variety'].includes(categoryHint);

  const reqs = [];
  if (wantBook) {
    reqs.push(
      fetchWithTimeout(
        'https://book.douban.com/j/subject_suggest?q=' + encodeURIComponent(query),
        { headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' } },
        5000
      )
        .then((r) => (r.ok ? r.json() : []))
        .then((arr) =>
          (Array.isArray(arr) ? arr : []).slice(0, 5).map((b) => ({
            category: categoryHint === 'novel' ? 'novel' : 'book',
            title: String(b.title || '').trim(),
            coverUrl: String(b.pic || '').replace(/\/view\/subject\/s\//, '/view/subject/l/'),
            genres: [],
            regionLanguage: '中文',
            watchPlatforms: [],
            releaseYear: b.year ? Number(String(b.year).slice(0, 4)) || null : null,
            creator: String(b.author_name || '').trim(),
            summary: '',
            externalSource: 'douban_book',
            externalId: `douban_book_${b.id || b.title}`,
            doubanUrl: b.url || '',
            sourceBadge: '豆瓣读书',
            inClub: false
          }))
        )
        .catch(() => [])
    );
  }

  if (wantMovie) {
    reqs.push(
      fetchWithTimeout(
        'https://movie.douban.com/j/subject_suggest?q=' + encodeURIComponent(query),
        { headers: { 'User-Agent': BROWSER_UA, Accept: 'application/json' } },
        5000
      )
        .then((r) => (r.ok ? r.json() : []))
        .then((arr) =>
          (Array.isArray(arr) ? arr : [])
            .filter((m) => m.type !== 'celebrity')
            .slice(0, 5)
            .map((m) => ({
              category: m.episode ? (categoryHint === 'variety' ? 'variety' : 'tv') : 'movie',
              title: String(m.title || '').trim(),
              coverUrl: String(m.img || '').replace(/\/view\/photo\/s_ratio_poster\//, '/view/photo/m_ratio_poster/'),
              genres: [],
              regionLanguage: '',
              watchPlatforms: [],
              releaseYear: m.year ? Number(String(m.year).slice(0, 4)) || null : null,
              creator: String(m.sub_title || '').trim(),
              summary: '',
              externalSource: 'douban_movie',
              externalId: `douban_movie_${m.id || m.title}`,
              doubanUrl: m.url || '',
              sourceBadge: '豆瓣电影',
              inClub: false
            }))
        )
        .catch(() => [])
    );
  }

  const settled = await Promise.all(reqs);
  for (const list of settled) results.push(...list);
  return results;
}

// === 1. 公开免费数据源联合搜索（豆瓣读书/电影 + NeoDB + TMDB + iTunes + Google Books）===
export async function searchExternalMedia(query, category, config, existingMedia = []) {
  const q = String(query || '').trim();
  if (!q) return [];

  // 如果用户直接把豆瓣链接粘贴进搜索框，直接精准抓取该豆瓣页面
  const urlInQuery = q.match(/https?:\/\/[^\s]+/i)?.[0];
  if (urlInQuery) {
    const directItem = await fetchFromWebPageUrl(urlInQuery, category);
    if (directItem) return [directItem];
  }

  const normQ = q.toLowerCase();
  const localMatches = existingMedia
    .filter((m) => {
      const catOk = !category || category === 'all' || m.category === category;
      return (
        catOk &&
        (m.title.toLowerCase().includes(normQ) || (m.creator && m.creator.toLowerCase().includes(normQ)))
      );
    })
    .slice(0, 5)
    .map((m) => ({ ...m, inClub: true }));

  const tasks = [];

  // (A) 豆瓣同源书影音索引 NeoDB + 豆瓣读书/电影官方联想接口（网文、中文小说、国产剧综首选）
  tasks.push(searchNeoDB(q, category));
  tasks.push(searchDoubanSuggest(q, category));

  // (B) TMDB 中文影视库
  if (config.tmdbApiKey && (!category || ['all', 'movie', 'tv', 'variety'].includes(category))) {
    tasks.push(searchTMDB(q, category, config.tmdbApiKey));
  }

  // (C) Apple iTunes（歌曲单曲/专辑 & 播客高清封面首选）
  if (!category || ['all', 'music', 'podcast', 'movie', 'book', 'novel'].includes(category)) {
    tasks.push(searchItunes(q, category));
  }

  // (D) Steam 中文商店公开接口（游戏秒搜首选）
  if (!category || ['all', 'game'].includes(category)) {
    tasks.push(searchSteamGames(q));
  }

  // (E) Google Books
  if (!category || ['all', 'book', 'novel'].includes(category)) {
    tasks.push(searchGoogleBooks(q));
  }

  // (F) TVMaze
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

  const seen = new Set(localMatches.map((m) => `${m.category}::${m.title.trim().toLowerCase()}`));
  const merged = [...localMatches];
  for (const item of remoteResults) {
    const key = `${item.category}::${String(item.title || '').trim().toLowerCase()}`;
    if (!item.title) continue;
    if (seen.has(key)) {
      // 如果前一个源缺封面或简介，用后一个源补齐
      const existing = merged.find((x) => `${x.category}::${x.title.trim().toLowerCase()}` === key);
      if (existing && !existing.inClub) {
        if (!existing.coverUrl && item.coverUrl) existing.coverUrl = item.coverUrl;
        if (!existing.summary && item.summary) existing.summary = item.summary;
        if ((!existing.genres || existing.genres.length === 0) && item.genres?.length) existing.genres = item.genres;
        if (!existing.creator && item.creator) existing.creator = item.creator;
      }
      continue;
    }
    seen.add(key);
    merged.push(item);
    if (merged.length >= 16) break;
  }

  return merged;
}

async function searchTMDB(query, categoryHint, apiKey) {
  const endpoint =
    categoryHint === 'movie'
      ? 'search/movie'
      : categoryHint === 'tv' || categoryHint === 'variety'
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
      const isVariety =
        isTv &&
        ((r.genre_ids || []).includes(10764) || (r.genre_ids || []).includes(10767) || categoryHint === 'variety');
      const dateStr = r.release_date || r.first_air_date || '';
      const lang = REGION_MAP[r.original_language] || r.original_language || '';
      const origin =
        Array.isArray(r.origin_country) && r.origin_country[0]
          ? REGION_MAP[r.origin_country[0]] || r.origin_country[0]
          : '';
      return {
        category: isVariety ? 'variety' : isTv ? 'tv' : 'movie',
        title: r.title || r.name || '',
        coverUrl: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
        genres,
        regionLanguage: [origin, lang].filter(Boolean).join(' · '),
        watchPlatforms: [],
        releaseYear: dateStr ? Number(dateStr.slice(0, 4)) || null : null,
        creator: '',
        summary: (r.overview || '').slice(0, 180),
        externalSource: 'tmdb',
        externalId: `tmdb_${isTv ? 'tv' : 'movie'}_${r.id}`,
        sourceBadge: 'TMDB',
        inClub: false
      };
    });
}

async function searchItunes(query, categoryHint) {
  let mediaParam = 'all';
  if (categoryHint === 'podcast') mediaParam = 'podcast';
  else if (categoryHint === 'music') mediaParam = 'music';
  else if (categoryHint === 'movie') mediaParam = 'movie';
  else if (categoryHint === 'book' || categoryHint === 'novel') mediaParam = 'ebook';

  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&country=CN&media=${mediaParam}&limit=6`;
  const resp = await fetchWithTimeout(url);
  if (!resp.ok) return [];
  const data = await resp.json();
  return (data.results || [])
    .map((r) => {
      let cat = 'other';
      if (r.kind === 'podcast' || (r.wrapperType === 'track' && r.feedUrl)) cat = 'podcast';
      else if (r.kind === 'song' || (r.wrapperType === 'collection' && r.collectionType === 'Album')) cat = 'music';
      else if (r.kind === 'feature-movie') cat = 'movie';
      else if (r.kind === 'tv-episode') cat = 'tv';
      else if (r.kind === 'ebook') cat = categoryHint === 'novel' ? 'novel' : 'book';
      else if (categoryHint && categoryHint !== 'all') cat = categoryHint;
      else return null;

      const hiResArt = r.artworkUrl100 ? r.artworkUrl100.replace('100x100bb', '600x600bb') : '';
      const year = r.releaseDate ? Number(String(r.releaseDate).slice(0, 4)) || null : null;
      const isSong = r.kind === 'song';
      const title = isSong ? (r.trackName || r.collectionName || '') : (r.collectionName || r.trackName || '');
      const songAlbumNote = isSong && r.collectionName ? `收录于专辑《${r.collectionName}》` : '';
      return {
        category: cat,
        title,
        coverUrl: hiResArt,
        genres: r.primaryGenreName ? [r.primaryGenreName] : [],
        regionLanguage: cat === 'music' || cat === 'podcast' ? '' : (REGION_MAP[r.country] || r.country || '中文'),
        watchPlatforms: cat === 'podcast' ? ['Apple Podcasts'] : (cat === 'music' ? ['Apple Music'] : []),
        releaseYear: year,
        creator: r.artistName || '',
        summary: songAlbumNote || String(r.longDescription || r.description || '').replace(/<[^>]+>/g, '').slice(0, 180),
        externalSource: 'itunes',
        externalId: `itunes_${r.trackId || r.collectionId}`,
        sourceBadge: cat === 'music' ? 'Apple Music' : 'iTunes',
        inClub: false
      };
    })
    .filter(Boolean);
}

async function searchSteamGames(query) {
  const url = 'https://store.steampowered.com/api/storesearch/?term=' + encodeURIComponent(query) + '&l=schinese&cc=cn';
  const resp = await fetchWithTimeout(url, { headers: { Accept: 'application/json' } }, 5500);
  if (!resp.ok) return [];
  const data = await resp.json();
  return (data.items || []).slice(0, 5).map((g) => ({
    category: 'game',
    title: String(g.name || '').trim(),
    coverUrl: String(g.tiny_image || '').replace('/capsule_231x87', '/header'),
    genres: [],
    regionLanguage: '',
    watchPlatforms: ['Steam'],
    releaseYear: null,
    creator: '',
    summary: '',
    externalSource: 'steam',
    externalId: `steam_${g.id}`,
    sourceBadge: 'Steam',
    inClub: false
  }));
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
      watchPlatforms: [],
      releaseYear: yearMatch ? Number(yearMatch[0]) : null,
      creator: Array.isArray(info.authors) ? info.authors.join(' / ') : '',
      summary: String(info.description || '').slice(0, 180),
      externalSource: 'google_books',
      externalId: `gbook_${item.id}`,
      sourceBadge: 'Books',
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
      watchPlatforms: s.webChannel?.name ? [s.webChannel.name] : [],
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
    28000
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

// === 3. AI 功能 A：结合豆瓣读书/电影实时抓取 + AI 智能补全（含网文封面、介绍与流媒体平台）===
export async function aiParseMediaText(rawText, categoryHint, config) {
  const text = String(rawText || '').trim();
  if (!text) throw new Error('请输入作品名称、豆瓣链接或简介文案');

  // 第 1 步：如果包含豆瓣网址则直抓豆瓣页面；否则先去豆瓣/NeoDB 查一把真实封面与简介喂给 AI 做事实锚定！
  let grounded = null;
  const embeddedUrl = text.match(/https?:\/\/[^\s]+/i)?.[0];
  if (embeddedUrl) {
    grounded = await fetchFromWebPageUrl(embeddedUrl, categoryHint);
  } else {
    const bookMatch = text.match(/《([^》]+)》/) || text.match(/「([^」]+)」/);
    const guessTitle = bookMatch ? bookMatch[1].trim() : text.split(/[\n，。！？—\-:：]/)[0].trim().slice(0, 28);
    if (guessTitle) {
      const [neoList, dbList, extraList] = await Promise.all([
        searchNeoDB(guessTitle, categoryHint).catch(() => []),
        searchDoubanSuggest(guessTitle, categoryHint).catch(() => []),
        categoryHint === 'music'
          ? searchItunes(guessTitle, 'music').catch(() => [])
          : categoryHint === 'game'
            ? searchSteamGames(guessTitle).catch(() => [])
            : Promise.resolve([])
      ]);
      grounded = neoList[0] || extraList[0] || dbList[0] || null;
      // 如果命中了豆瓣读书短条目但缺简介，顺手抓一下该豆瓣条目页拿完整简介和高清封面
      if (grounded && !grounded.summary && grounded.doubanUrl) {
        const fullDb = await fetchFromWebPageUrl(grounded.doubanUrl, categoryHint);
        if (fullDb) {
          grounded = {
            ...grounded,
            coverUrl: fullDb.coverUrl || grounded.coverUrl,
            summary: fullDb.summary || grounded.summary,
            creator: grounded.creator || fullDb.creator
          };
        }
      }
    }
  }

  if (config.aiApiKey) {
    try {
      const sysPrompt = `你是一个精通全球电影、电视剧、综艺、中文网络小说（晋江/起点/番茄/长佩/豆瓣阅读）、出版图书、播客、歌曲音乐与主机/PC/独立游戏的文化资料整理助手。
请结合用户输入以及系统预抓取到的参考资料（如有），识别或补全该作品的真实元数据，并严格输出单个 JSON 对象（不要输出任何额外解释）：
{
  "title": "作品标准名称（去掉书名号）",
  "category": "只能取以下之一: movie | tv | variety | novel | book | podcast | music | game | other",
  "genres": ["题材或曲风/游戏玩法标签1", "标签2"],
  "regionLanguage": "影视小说可填国家/语言，歌曲/播客/游戏请留空字符串",
  "watchPlatforms": ["常见平台，如：腾讯视频、B站、Netflix、晋江文学城、小宇宙、网易云音乐、QQ音乐、Apple Music、Steam、Switch、PS5；不确定可留空数组"],
  "releaseYear": 2024,
  "creator": "导演 / 作者 / 主播 / 歌手 / 游戏开发商（未知可留空字符串）",
  "summary": "40~110字精炼客观介绍（若是单曲可写所属专辑或曲风特色，不要剧透）"
}`;
      const userPrompt = `用户倾向分类: ${categoryHint || '自动判断'}
用户输入内容:
${text}

豆瓣/公开库预抓取参考资料:
${grounded ? JSON.stringify(grounded) : '未命中现成条目，请基于你的知识库与用户文案提取'}`;

      const reply = await callLLM(
        [
          { role: 'system', content: sysPrompt },
          { role: 'user', content: userPrompt }
        ],
        config,
        0.2
      );
      const parsed = extractJsonFromText(reply);
      const finalCat = CATEGORY_LABELS[parsed.category] ? parsed.category : grounded?.category || categoryHint || 'novel';
      const isLightCat = ['music', 'podcast', 'game'].includes(finalCat);
      return {
        category: finalCat,
        title: String(parsed.title || grounded?.title || text).replace(/^[《「【]|[》」】]$/g, '').trim(),
        coverUrl: grounded?.coverUrl || '',
        genres: Array.isArray(parsed.genres) && parsed.genres.length > 0
          ? parsed.genres.slice(0, 4).map(String)
          : grounded?.genres || [],
        regionLanguage: isLightCat ? '' : String(parsed.regionLanguage || grounded?.regionLanguage || '中文'),
        watchPlatforms: Array.isArray(parsed.watchPlatforms) && parsed.watchPlatforms.length > 0
          ? parsed.watchPlatforms.slice(0, 3).map(String)
          : grounded?.watchPlatforms || [],
        releaseYear: Number(parsed.releaseYear) || grounded?.releaseYear || null,
        creator: String(parsed.creator || grounded?.creator || ''),
        summary: String(parsed.summary || grounded?.summary || '').slice(0, 240),
        aiMode: grounded?.coverUrl ? 'douban_plus_ai' : 'live_api'
      };
    } catch (err) {
      if (err.message !== 'NO_AI_KEY') {
        console.warn('[AI Parse] 回退豆瓣预抓取/本地规则:', err.message);
      }
    }
  }

  if (grounded) {
    return {
      ...grounded,
      aiMode: 'douban_direct'
    };
  }

  // 本地无 Key 兜底
  const bookMatch = text.match(/《([^》]+)》/) || text.match(/「([^」]+)」/);
  const title = bookMatch ? bookMatch[1].trim() : text.split(/[\n，。！？—\-:：]/)[0].trim().slice(0, 32);
  const authorMatch = text.match(/(?:作者|导演|主播|歌手|开发商|by|BY)[:：\s]*([^\n，。,；;]{2,18})/);
  let detectedCat = categoryHint && categoryHint !== 'all' ? categoryHint : 'novel';
  if (/播客|单集|小宇宙|FM|主播/i.test(text)) detectedCat = 'podcast';
  else if (/网易云|QQ音乐|Apple Music|Spotify|单曲|专辑|歌词|编曲|歌手/i.test(text)) detectedCat = 'music';
  else if (/Steam|Switch|PS5|Xbox|通关|联机|手游|肉鸽|手柄|游戏/i.test(text)) detectedCat = 'game';
  else if (/综艺|真人秀|喜人|脱口秀|恋综/.test(text)) detectedCat = 'variety';
  else if (/电影|院线|导演|银幕/.test(text)) detectedCat = 'movie';
  else if (/电视剧|韩剧|日剧|美剧|第.+集/.test(text)) detectedCat = 'tv';

  const platformKeywords = [
    '腾讯视频', '爱奇艺', '优酷', '芒果TV', 'B站', 'Netflix', '网飞',
    '晋江', '起点', '番茄小说', '微信读书', '豆瓣阅读', '长佩', '小宇宙', '百度网盘',
    '网易云音乐', 'QQ音乐', 'Apple Music', 'Spotify', '汽水音乐', 'Steam', 'Switch', 'PS5'
  ];
  const watchPlatforms = platformKeywords.filter((p) => text.includes(p)).slice(0, 3);

  const keywordPool = [
    '悬疑', '无限流', '群像', '喜剧', '女性成长', '科幻', '奇幻', '甜宠',
    '穿书', '推理', '治愈', '家庭', '职场', '犯罪', '历史', '末世',
    '双人联机', '独立游戏', '解谜', '种田', '肉鸽', 'R&B', '摇滚', '民谣'
  ];
  const genres = keywordPool.filter((kw) => text.includes(kw)).slice(0, 3);
  if (genres.length === 0) genres.push(CATEGORY_LABELS[detectedCat] || '精选');

  return {
    category: detectedCat,
    title: title || '未命名作品',
    coverUrl: '',
    genres,
    regionLanguage: ['music', 'podcast', 'game'].includes(detectedCat) ? '' : '中国大陆 · 中文',
    watchPlatforms,
    releaseYear: new Date().getFullYear(),
    creator: authorMatch ? authorMatch[1].trim() : '',
    summary: text.slice(0, 180),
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
    const sysPrompt = `你是一位懂书影音、网文、播客、音乐与游戏的私人文化买手。请根据这位朋友在熟人小圈子里的打分、强推与弃坑记录，提炼 TA 的独特审美画像，并推荐 3 部 TA 还没在列表里记录过、但极可能戳中 TA 的高口碑作品（跨影视/小说/播客/音乐/游戏均可）。
严格输出如下 JSON：
{
  "tasteTags": ["4~6字的鲜明口味标签1", "标签2", "标签3"],
  "tasteSummary": "50~90字温暖敏锐的第二人称口味侧写（用“你...”开头）",
  "aiRecommendations": [
    { "title": "推荐作品名", "category": "movie|tv|variety|novel|book|podcast|music|game", "reason": "35~60字贴合其历史喜好的定制推荐理由" }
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
    tasteSummary: `你目前已记录了 ${enriched.length} 部作品，偏好鲜明、绝不盲从大众评分。`,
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

// === 5. AI 功能 C：聚会多人选片终结者 ===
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
    const sysPrompt = `你是朋友圈聚会选片/选综艺/选联机游戏/选播客裁判。请根据到场几位好友各自的喜好与雷区，避开他们已经看过的作品，推荐 3 部能让在场所有人都开心享受的“最大公约数佳作”（可含合看电影/综艺或多人联机派对游戏）。
严格输出 JSON：
{
  "headline": "一句幽默精准的合拍度总结（30字内）",
  "picks": [
    { "title": "作品名", "category": "movie|tv|variety|podcast|game", "reason": "为什么能同时讨好这几位朋友（50字内）" }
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

// === 6. AI 功能 D：月度榜单观察语 ===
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
