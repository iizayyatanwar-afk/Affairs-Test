const path = require('path');
const express = require('express');
const { ensureDb } = require('./db');
const { sessionMiddleware } = require('./session');
const auth = require('./auth');
const api = require('./api');

const ROOT = path.join(__dirname, '..');
const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

/* ---------- الملفات العامة (CSS / JS / الصور / index.html) ---------- */
app.use(express.static(path.join(ROOT, 'public'), { extensions: ['html'] }));

app.use(express.json({ limit: '200kb' }));
app.use(sessionMiddleware);

/* ---------- تحميل قاعدة البيانات قبل معالجة الطلبات ---------- */
app.use(async (req, res, next) => {
  try {
    await ensureDb();
    next();
  } catch (err) {
    next(err);
  }
});

/* ---------- تسجيل الدخول + API ---------- */
app.use(auth.router);
app.use(api.router);

/* ---------- الصفحات المحمية (تحتاج تسجيل دخول) ---------- */
const protectedPages = ['dashboard', 'guide', 'live', 'leaderboard', 'forms', 'tickets', 'cases', 'settings'];

for (const page of protectedPages) {
  app.get(`/${page}`, (req, res) => {
    if (!api.currentUser(req)) {
      return res.redirect(`/?login=1&next=${encodeURIComponent('/' + page)}`);
    }
    res.sendFile(path.join(ROOT, 'views', `${page}.html`));
  });
}

app.get('/', (req, res) => {
  res.sendFile(path.join(ROOT, 'public', 'index.html'));
});

/* ---------- 404 ---------- */
app.use((req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'غير موجود' });
  res.redirect('/');
});

/* ---------- معالجة الأخطاء ---------- */
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ error: 'حدث خطأ في السيرفر' });
  }
  res.status(500).send('حدث خطأ في السيرفر');
});

module.exports = app;
