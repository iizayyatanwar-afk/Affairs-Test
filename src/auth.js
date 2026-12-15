// مسارات تسجيل الدخول: ديسكورد + اسم المستخدم/الإيميل وكلمة المرور
const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { db, save, newId } = require('./db');
const { setSession, clearSession } = require('./session');

const router = express.Router();

const DISCORD_API = 'https://discord.com/api/v10';

function discordConfigured() {
  return Boolean(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET);
}

function getOrigin(req) {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/$/, '');
  const host = (req && req.headers && (req.headers['x-forwarded-host'] || req.headers.host)) || process.env.VERCEL_URL;
  if (host) {
    const cleanHost = String(host).split(',')[0].trim();
    const protoHeader = req && req.headers && req.headers['x-forwarded-proto'];
    const proto = protoHeader
      ? String(protoHeader).split(',')[0].trim()
      : (cleanHost.startsWith('localhost') || cleanHost.startsWith('127.0.0.1') ? 'http' : 'https');
    return `${proto}://${cleanHost}`;
  }
  return `http://localhost:${process.env.PORT || 3000}`;
}

function redirectUri(req) {
  return process.env.DISCORD_REDIRECT_URI || `${getOrigin(req)}/auth/discord/callback`;
}

// ما يرجع للمتصفح عن المستخدم (بدون كلمة المرور)
function publicUser(u) {
  if (!u) return null;
  let avatarUrl = null;
  if (u.discordId && u.discordAvatar) {
    avatarUrl = `https://cdn.discordapp.com/avatars/${u.discordId}/${u.discordAvatar}.png?size=128`;
  }
  return {
    id: u.id,
    username: u.username,
    displayName: u.displayName || u.username,
    email: u.email || null,
    avatarUrl,
    discordLinked: Boolean(u.discordId),
    discordUsername: u.discordUsername || null,
    hasPassword: Boolean(u.passwordHash),
    rank: u.rank || 'مواطن',
    points: u.points || 0,
    role: u.role || 'member',
    createdAt: u.createdAt
  };
}

function findUserByLogin(login) {
  const v = String(login || '').trim().toLowerCase();
  return db().users.find(u =>
    (u.username && u.username.toLowerCase() === v) ||
    (u.email && u.email.toLowerCase() === v)
  );
}

function uniqueUsername(base) {
  let name = String(base || 'user').replace(/[^a-zA-Z0-9_.\u0600-\u06FF]/g, '').slice(0, 24) || 'user';
  let candidate = name;
  let i = 1;
  while (db().users.some(u => u.username.toLowerCase() === candidate.toLowerCase())) {
    candidate = `${name}${i++}`;
  }
  return candidate;
}

// حماية بسيطة من محاولات التخمين
const attempts = new Map();
function tooManyAttempts(ip) {
  const now = Date.now();
  const rec = attempts.get(ip) || { count: 0, first: now };
  if (now - rec.first > 15 * 60 * 1000) { rec.count = 0; rec.first = now; }
  rec.count++;
  attempts.set(ip, rec);
  return rec.count > 20;
}

/* ========== إنشاء حساب ========== */
router.post('/api/auth/register', async (req, res, next) => {
  try {
    const { username, email, password } = req.body || {};
    const uname = String(username || '').trim();
    const mail = String(email || '').trim().toLowerCase();

    if (!/^[a-zA-Z0-9_.\u0600-\u06FF]{3,24}$/.test(uname)) {
      return res.status(400).json({ error: 'اسم المستخدم يجب أن يكون من 3 إلى 24 حرف (حروف وأرقام و _ . فقط)' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      return res.status(400).json({ error: 'البريد الإلكتروني غير صحيح' });
    }
    if (String(password || '').length < 6) {
      return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
    }
    const users = db().users;
    if (users.some(u => u.username.toLowerCase() === uname.toLowerCase())) {
      return res.status(409).json({ error: 'اسم المستخدم مستخدم مسبقاً' });
    }
    if (users.some(u => u.email && u.email.toLowerCase() === mail)) {
      return res.status(409).json({ error: 'البريد الإلكتروني مستخدم مسبقاً' });
    }

    const user = {
      id: newId(),
      username: uname,
      displayName: uname,
      email: mail,
      passwordHash: bcrypt.hashSync(String(password), 10),
      role: users.length === 0 ? 'admin' : 'member',
      rank: 'مواطن',
      points: 0,
      createdAt: new Date().toISOString()
    };
    users.push(user);
    db().notifications.push({
      id: newId(), userId: user.id, read: false, createdAt: new Date().toISOString(),
      text: 'أهلاً بك! تم إنشاء حسابك بنجاح.'
    });
    await save();

    setSession(req, res, { userId: user.id });
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

/* ========== تسجيل الدخول باليوزر/الإيميل ========== */
router.post('/api/auth/login', (req, res) => {
  if (tooManyAttempts(req.ip)) {
    return res.status(429).json({ error: 'محاولات كثيرة، حاول بعد 15 دقيقة' });
  }
  const { login, password } = req.body || {};
  const user = findUserByLogin(login);
  if (!user || !user.passwordHash || !bcrypt.compareSync(String(password || ''), user.passwordHash)) {
    return res.status(401).json({ error: 'اسم المستخدم/الإيميل أو كلمة المرور غير صحيحة' });
  }
  attempts.delete(req.ip);
  setSession(req, res, { userId: user.id });
  res.json({ user: publicUser(user) });
});

/* ========== تسجيل الخروج ========== */
router.post('/api/auth/logout', (req, res) => {
  clearSession(req, res);
  res.json({ ok: true });
});

/* ========== المستخدم الحالي ========== */
router.get('/api/auth/me', (req, res) => {
  const user = req.session.userId && db().users.find(u => u.id === req.session.userId);
  res.json({ user: publicUser(user), discordEnabled: discordConfigured() });
});

/* ========== تسجيل الدخول عبر ديسكورد ========== */
router.get('/auth/discord', (req, res) => {
  if (!discordConfigured()) {
    return res.redirect('/?login=1&error=' + encodeURIComponent('تسجيل الدخول عبر ديسكورد غير مفعّل بعد (أضف بيانات ديسكورد في ملف .env)'));
  }
  const state = crypto.randomBytes(16).toString('hex');
  setSession(req, res, { userId: req.session.userId || null, oauthState: state });
  const params = new URLSearchParams({
    client_id: process.env.DISCORD_CLIENT_ID,
    redirect_uri: redirectUri(req),
    response_type: 'code',
    scope: 'identify email',
    state,
    prompt: 'none'
  });
  res.redirect(`https://discord.com/oauth2/authorize?${params}`);
});

router.get('/auth/discord/callback', async (req, res) => {
  const fail = msg => res.redirect('/?login=1&error=' + encodeURIComponent(msg));
  const { code, state, error } = req.query;

  if (error) return fail('تم إلغاء تسجيل الدخول عبر ديسكورد');
  if (!code || !state || state !== req.session.oauthState) return fail('طلب غير صالح، حاول مرة أخرى');

  try {
    // 1) تبديل الكود بتوكن
    const tokenRes = await fetch(`${DISCORD_API}/oauth2/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID,
        client_secret: process.env.DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code: String(code),
        redirect_uri: redirectUri(req)
      })
    });
    if (!tokenRes.ok) return fail('فشل التحقق من ديسكورد');
    const token = await tokenRes.json();

    // 2) جلب بيانات المستخدم من ديسكورد
    const meRes = await fetch(`${DISCORD_API}/users/@me`, {
      headers: { Authorization: `${token.token_type} ${token.access_token}` }
    });
    if (!meRes.ok) return fail('تعذر جلب بيانات حساب ديسكورد');
    const d = await meRes.json();

    const users = db().users;
    let user = users.find(u => u.discordId === d.id);
    const current = req.session.userId && users.find(u => u.id === req.session.userId);

    if (current) {
      // ربط ديسكورد بحساب موجود (من صفحة الإعدادات)
      if (user && user.id !== current.id) {
        setSession(req, res, { userId: current.id });
        return res.redirect('/settings?error=' + encodeURIComponent('حساب الديسكورد هذا مربوط بحساب آخر'));
      }
      user = current;
    }

    if (!user) {
      // حساب جديد عن طريق ديسكورد
      user = {
        id: newId(),
        username: uniqueUsername(d.username),
        displayName: d.global_name || d.username,
        email: d.email && d.verified && !users.some(u => u.email === d.email.toLowerCase()) ? d.email.toLowerCase() : null,
        passwordHash: null,
        role: users.length === 0 ? 'admin' : 'member',
        rank: 'مواطن',
        points: 0,
        createdAt: new Date().toISOString()
      };
      users.push(user);
      db().notifications.push({
        id: newId(), userId: user.id, read: false, createdAt: new Date().toISOString(),
        text: 'أهلاً بك! تم إنشاء حسابك عن طريق ديسكورد.'
      });
    }

    user.discordId = d.id;
    user.discordUsername = d.username;
    user.discordAvatar = d.avatar || null;
    if (!user.displayName) user.displayName = d.global_name || d.username;
    await save();

    setSession(req, res, { userId: user.id });
    if (current) return res.redirect('/settings?linked=1');
    res.redirect('/dashboard');
  } catch (e) {
    console.error('Discord OAuth error:', e);
    fail('حدث خطأ أثناء الاتصال بديسكورد');
  }
});

module.exports = { router, publicUser };
