import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSeedDatabase } from './seed.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PROJECT_ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(PROJECT_ROOT, 'data');
const LOCAL_DB_FILE = path.join(DATA_DIR, 'db.json');
const TMP_DB_FILE = '/tmp/friends_mini_douban_db.json';
const ENV_LOCAL_FILE = path.join(PROJECT_ROOT, '.env.local');
const ENV_FILE = path.join(PROJECT_ROOT, '.env');

function parseEnvFile(filePath) {
  const result = {};
  if (!fs.existsSync(filePath)) return result;
  const content = fs.readFileSync(filePath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

export function getRuntimeConfig() {
  const fileEnv = {
    ...parseEnvFile(ENV_FILE),
    ...parseEnvFile(ENV_LOCAL_FILE)
  };
  const get = (k, fallback = '') => process.env[k] || fileEnv[k] || fallback;
  return {
    clubName: get('CLUB_NAME', '友邻小馆'),
    inviteCode: get('INVITE_CODE', 'FRIENDS'),
    adminSecret: get('ADMIN_SECRET', 'admin888'),
    aiBaseUrl: get('AI_BASE_URL', 'https://api.deepseek.com/v1').replace(/\/+$/, ''),
    aiApiKey: get('AI_API_KEY', ''),
    aiModel: get('AI_MODEL', 'deepseek-chat'),
    tmdbApiKey: get('TMDB_API_KEY', ''),
    supabaseUrl: get('SUPABASE_URL', '').replace(/\/+$/, ''),
    supabaseServiceKey: get('SUPABASE_SERVICE_KEY', '')
  };
}

export function saveLocalEnvUpdates(updates) {
  const current = parseEnvFile(ENV_LOCAL_FILE);
  const merged = { ...current };
  for (const [k, v] of Object.entries(updates)) {
    if (v !== undefined && v !== null) {
      merged[k] = String(v).trim();
    }
  }
  const lines = [
    '# 由应用「圈子管理与 AI 配置」自动保存（请勿将此文件上传至公开代码库）',
    ...Object.entries(merged).map(([k, v]) => `${k}=${v}`)
  ];
  try {
    fs.writeFileSync(ENV_LOCAL_FILE, lines.join('\n') + '\n', 'utf-8');
    return { persistedToFile: true };
  } catch {
    // 在只读 Serverless 环境（如 Vercel）下写入内存环境变量并提示在 Vercel 面板配置
    for (const [k, v] of Object.entries(merged)) {
      process.env[k] = v;
    }
    return { persistedToFile: false };
  }
}

function resolveWritableDbPath() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.accessSync(DATA_DIR, fs.constants.W_OK);
    return LOCAL_DB_FILE;
  } catch {
    return TMP_DB_FILE;
  }
}

function buildLocalSbHeaders(supabaseKey, extra = {}) {
  const headers = { apikey: supabaseKey, ...extra };
  if (supabaseKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${supabaseKey}`;
  }
  return headers;
}

async function supabaseGetState(supabaseUrl, supabaseKey) {
  const url = `${supabaseUrl}/rest/v1/club_kv_store?key=eq.main_state&select=value`;
  const resp = await fetch(url, {
    headers: buildLocalSbHeaders(supabaseKey, { Accept: 'application/json' })
  });
  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`Supabase 读取失败 (${resp.status}): ${errText.slice(0, 180)}`);
  }
  const rows = await resp.json();
  if (Array.isArray(rows) && rows.length > 0 && rows[0].value) {
    return rows[0].value;
  }
  return null;
}

async function supabaseSaveState(supabaseUrl, supabaseKey, state) {
  const url = `${supabaseUrl}/rest/v1/club_kv_store`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: buildLocalSbHeaders(supabaseKey, {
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
    const errText = await resp.text();
    throw new Error(`Supabase 写入失败 (${resp.status}): ${errText.slice(0, 180)}`);
  }
}

export async function loadDatabase() {
  const cfg = getRuntimeConfig();
  if (cfg.supabaseUrl && cfg.supabaseServiceKey) {
    try {
      let cloudState = await supabaseGetState(cfg.supabaseUrl, cfg.supabaseServiceKey);
      if (!cloudState) {
        cloudState = createSeedDatabase();
        cloudState.meta.clubName = cfg.clubName || cloudState.meta.clubName;
        cloudState.meta.inviteCode = cfg.inviteCode || cloudState.meta.inviteCode;
        await supabaseSaveState(cfg.supabaseUrl, cfg.supabaseServiceKey, cloudState);
      }
      return { db: normalizeDb(cloudState, cfg), storageMode: 'supabase' };
    } catch (err) {
      console.error('[Store] Supabase 连接异常，自动回退本地存储:', err.message);
    }
  }

  const dbPath = resolveWritableDbPath();
  if (!fs.existsSync(dbPath)) {
    const initial = createSeedDatabase();
    initial.meta.clubName = cfg.clubName || initial.meta.clubName;
    initial.meta.inviteCode = cfg.inviteCode || initial.meta.inviteCode;
    fs.writeFileSync(dbPath, JSON.stringify(initial, null, 2), 'utf-8');
    return { db: normalizeDb(initial, cfg), storageMode: dbPath === LOCAL_DB_FILE ? 'local_file' : 'ephemeral_tmp' };
  }

  const raw = fs.readFileSync(dbPath, 'utf-8');
  const parsed = JSON.parse(raw);
  return { db: normalizeDb(parsed, cfg), storageMode: dbPath === LOCAL_DB_FILE ? 'local_file' : 'ephemeral_tmp' };
}

export async function saveDatabase(db) {
  const cfg = getRuntimeConfig();
  if (cfg.supabaseUrl && cfg.supabaseServiceKey) {
    await supabaseSaveState(cfg.supabaseUrl, cfg.supabaseServiceKey, db);
    return 'supabase';
  }
  const dbPath = resolveWritableDbPath();
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
  return dbPath === LOCAL_DB_FILE ? 'local_file' : 'ephemeral_tmp';
}

function normalizeDb(db, cfg) {
  db.meta = db.meta || {};
  db.meta.clubName = db.meta.clubName || cfg.clubName || '友邻小馆';
  db.meta.clubSubtitle = db.meta.clubSubtitle || '只属于我们几个人的书影音播客小角落';
  db.meta.inviteCode = db.meta.inviteCode || cfg.inviteCode || 'FRIENDS';
  db.users = Array.isArray(db.users) ? db.users : [];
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

export function maskSecret(secret) {
  if (!secret) return '';
  if (secret.length <= 8) return '****';
  return `${secret.slice(0, 4)}****${secret.slice(-4)}`;
}
