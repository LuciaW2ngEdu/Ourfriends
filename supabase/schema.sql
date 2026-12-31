-- ============================================================================
-- 朋友间的小型豆瓣 (友邻小馆) — Supabase 云端数据库一键建表脚本
-- 使用方式：打开 Supabase 项目的 SQL Editor -> 新建查询 -> 粘贴全部内容 -> 点击 Run
-- ============================================================================

-- 1. 应用全局键值存储表（用于轻量持久化圈子设置、用户、作品、评价、表情包与安利箱数据，兼容零配置直连）
CREATE TABLE IF NOT EXISTS public.club_kv_store (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.club_kv_store ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON TABLE public.club_kv_store TO service_role;

-- 2. 结构化关系表（供后续扩展海量数据查询与 SQL 统计使用）
CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  avatar_url TEXT DEFAULT '',
  avatar_color TEXT DEFAULT '#2E6F4E',
  bio TEXT DEFAULT '',
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.media_items (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('movie', 'tv', 'variety', 'novel', 'book', 'podcast', 'other')),
  title TEXT NOT NULL,
  cover_url TEXT DEFAULT '',
  genres TEXT[] DEFAULT '{}',
  region_language TEXT DEFAULT '',
  release_year INT,
  creator TEXT DEFAULT '',
  summary TEXT DEFAULT '',
  external_source TEXT DEFAULT 'manual',
  external_id TEXT DEFAULT '',
  created_by TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_items_cat_title ON public.media_items (category, title);

CREATE TABLE IF NOT EXISTS public.reviews (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  media_id TEXT NOT NULL REFERENCES public.media_items(id) ON DELETE CASCADE,
  watch_status TEXT NOT NULL CHECK (watch_status IN ('wish', 'doing', 'done', 'dropped')),
  attitude TEXT CHECK (attitude IN ('recommend', 'okay', 'skip')),
  rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
  content TEXT DEFAULT '',
  image_urls TEXT[] DEFAULT '{}',
  is_spoiler BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, media_id)
);

CREATE TABLE IF NOT EXISTS public.custom_stickers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  image_url TEXT NOT NULL,
  uploaded_by TEXT REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.review_reactions (
  id TEXT PRIMARY KEY,
  review_id TEXT NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reaction_type TEXT NOT NULL CHECK (reaction_type IN ('preset', 'sticker', 'comment')),
  code_or_sticker_id TEXT,
  comment_text TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.recommendations (
  id TEXT PRIMARY KEY,
  media_id TEXT NOT NULL REFERENCES public.media_items(id) ON DELETE CASCADE,
  from_user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  to_user_id TEXT NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  note TEXT DEFAULT '',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'reviewed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.taste_profiles (
  user_id TEXT PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  taste_tags TEXT[] DEFAULT '{}',
  taste_summary TEXT DEFAULT '',
  ai_recommendations JSONB DEFAULT '[]',
  last_review_count INT DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
