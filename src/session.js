// جلسات موقّعة داخل الكوكيز (Stateless HMAC-SHA256)
// تعمل محلياً وعلى Vercel Serverless بدون الحاجة لتخزين في الذاكرة
const crypto = require('crypto');

const COOKIE_NAME = 'affairs.sid';
const MAX_AGE = 60 * 60 * 24 * 14; // أسبوعين بالثواني

function secret() {
  return process.env.SESSION_SECRET || 'dev-secret-change-me';
}

function isSecure(req) {
  if (process.env.VERCEL === '1') return true;
  if ((process.env.BASE_URL || '').startsWith('https://')) return true;
  const proto = String((req && req.headers && req.headers['x-forwarded-proto']) || '');
  return proto.split(',')[0].trim() === 'https';
}

function hmac(value) {
  return crypto.createHmac('sha256', secret()).update(value).digest('base64url');
}

function sign(payloadObj) {
  const data = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  return `${data}.${hmac(data)}`;
}

function verify(token) {
  if (!token || typeof token !== 'string') return {};
  const idx = token.indexOf('.');
  if (idx <= 0) return {};
  const data = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  if (!sig) return {};

  const expected = hmac(data);
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return {};

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (_) {
    return {};
  }
}

function parseCookies(req) {
  const header = req && req.headers && req.headers.cookie;
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(v);
    } catch (_) {
      out[k] = v;
    }
  }
  return out;
}

function sessionMiddleware(req, res, next) {
  const cookies = parseCookies(req);
  req.session = verify(cookies[COOKIE_NAME]);
  next();
}

function formatCookie(value, maxAge, req) {
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`
  ];
  if (isSecure(req)) parts.push('Secure');
  return parts.join('; ');
}

function setSession(req, res, data) {
  req.session = { ...(data || {}) };
  res.append('Set-Cookie', formatCookie(sign(req.session), MAX_AGE, req));
}

function clearSession(req, res) {
  req.session = {};
  res.append('Set-Cookie', formatCookie('', 0, req));
}

module.exports = { sessionMiddleware, setSession, clearSession, COOKIE_NAME };
