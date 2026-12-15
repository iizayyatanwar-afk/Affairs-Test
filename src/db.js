// قاعدة البيانات: تدعم ملف JSON محلياً (أو /tmp على Vercel)
// وتدعم Upstash Redis / Vercel KV للحفظ الدائم على Vercel
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const seed = require('./seed');

const KV_URL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '');
const KV_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const useRedis = Boolean(KV_URL && KV_TOKEN);

const DB_FILE = process.env.VERCEL === '1'
  ? path.join(os.tmpdir(), 'affairs-db.json')
  : path.join(__dirname, '..', 'data', 'db.json');

let data = null;

function mergeSeed(obj) {
  const fresh = seed();
  let changed = false;
  for (const key of Object.keys(fresh)) {
    if (obj[key] === undefined) {
      obj[key] = fresh[key];
      changed = true;
    }
  }
  return changed;
}

async function redisCmd(commandArray) {
  const res = await fetch(KV_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KV_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(commandArray)
  });
  if (!res.ok) {
    throw new Error(`Redis error: ${res.status}`);
  }
  const json = await res.json();
  return json.result;
}

function loadLocalSync() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_FILE)) {
    data = seed();
    saveLocalSync();
  } else {
    data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    if (mergeSeed(data)) saveLocalSync();
  }
  return data;
}

function saveLocalSync() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmp = `${DB_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, DB_FILE);
}

async function ensureDb() {
  if (useRedis) {
    const raw = await redisCmd(['GET', 'affairs:db']);
    if (!raw) {
      data = seed();
      await save();
    } else {
      data = JSON.parse(raw);
      if (mergeSeed(data)) await save();
    }
    return data;
  }
  if (!data) loadLocalSync();
  return data;
}

async function save() {
  if (useRedis) {
    await redisCmd(['SET', 'affairs:db', JSON.stringify(data)]);
    return;
  }
  saveLocalSync();
}

function db() {
  if (!data) {
    if (useRedis) throw new Error('Database not initialized; ensureDb() must run first');
    loadLocalSync();
  }
  return data;
}

function newId() {
  return crypto.randomBytes(8).toString('hex');
}

module.exports = { db, ensureDb, save, newId, useRedis };
