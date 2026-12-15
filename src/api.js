// واجهات API الخاصة بالصفحات (بعد تسجيل الدخول) + الواجهات العامة
const express = require('express');
const bcrypt = require('bcryptjs');
const { db, save, newId } = require('./db');
const { publicUser } = require('./auth');

const router = express.Router();

/* ---------- أدوات مساعدة ---------- */
function currentUser(req) {
  return req.session.userId ? db().users.find(u => u.id === req.session.userId) : null;
}

function requireAuth(req, res, next) {
  const user = currentUser(req);
  if (!user) return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
  req.user = user;
  next();
}

const clean = (v, max = 2000) => String(v == null ? '' : v).trim().slice(0, max);
const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

function notify(userId, text) {
  db().notifications.push({ id: newId(), userId, text, read: false, createdAt: new Date().toISOString() });
}

/* =================== واجهات عامة =================== */
router.get('/api/public/home', (req, res) => {
  const d = db();
  res.json({
    news: [...d.news].sort((a, b) => new Date(b.date) - new Date(a.date)),
    faq: d.faq
  });
});

router.get('/api/public/site', (req, res) => {
  res.json({ discordInvite: process.env.DISCORD_INVITE_URL || '#' });
});

/* =================== كل ما بعده يحتاج تسجيل دخول =================== */
router.use('/api', requireAuth);

/* ---------- لوحة التحكم ---------- */
router.get('/api/dashboard', (req, res) => {
  const d = db();
  const uid = req.user.id;
  res.json({
    forms: d.forms.filter(f => f.open).map(f => ({ id: f.id, title: f.title, description: f.description })),
    tickets: d.tickets.filter(t => t.userId === uid).sort(byNewest).slice(0, 5),
    submissions: d.submissions.filter(s => s.userId === uid).sort(byNewest).slice(0, 5)
      .map(s => ({ ...s, formTitle: (d.forms.find(f => f.id === s.formId) || {}).title || 'نموذج محذوف' })),
    cases: d.cases.filter(c => c.againstUserId === uid).sort(byNewest).slice(0, 5),
    events: d.events
  });
});

/* ---------- النماذج ---------- */
router.get('/api/forms', (req, res) => {
  const d = db();
  res.json({
    forms: d.forms.filter(f => f.open),
    submissions: d.submissions.filter(s => s.userId === req.user.id).sort(byNewest)
      .map(s => ({ ...s, formTitle: (d.forms.find(f => f.id === s.formId) || {}).title || 'نموذج محذوف' }))
  });
});

router.post('/api/forms/:id/submit', async (req, res, next) => {
  try {
    const d = db();
    const form = d.forms.find(f => f.id === req.params.id && f.open);
    if (!form) return res.status(404).json({ error: 'النموذج غير متاح' });

    if (d.submissions.some(s => s.formId === form.id && s.userId === req.user.id && s.status === 'pending')) {
      return res.status(409).json({ error: 'لديك تقديم سابق قيد المراجعة على هذا النموذج' });
    }

    const input = (req.body && req.body.answers) || {};
    const answers = {};
    for (const q of form.questions) {
      const v = clean(input[q.id], 5000);
      if (q.required && !v) return res.status(400).json({ error: `الحقل "${q.label}" مطلوب` });
      answers[q.id] = v;
    }
    const sub = { id: newId(), formId: form.id, userId: req.user.id, answers, status: 'pending', createdAt: new Date().toISOString() };
    d.submissions.push(sub);
    notify(req.user.id, `تم استلام تقديمك على "${form.title}" وهو الآن قيد المراجعة.`);
    await save();
    res.json({ submission: sub });
  } catch (err) {
    next(err);
  }
});

/* ---------- التذاكر ---------- */
router.get('/api/tickets', (req, res) => {
  res.json({ tickets: db().tickets.filter(t => t.userId === req.user.id).sort(byNewest) });
});

router.post('/api/tickets', async (req, res, next) => {
  try {
    const title = clean(req.body.title, 120);
    const category = clean(req.body.category, 40) || 'عام';
    const message = clean(req.body.message, 4000);
    if (!title || !message) return res.status(400).json({ error: 'العنوان والرسالة مطلوبة' });

    const d = db();
    const ticket = {
      id: newId(),
      number: d.tickets.length + 1,
      userId: req.user.id,
      title, category, status: 'open',
      messages: [{ from: req.user.displayName || req.user.username, staff: false, text: message, createdAt: new Date().toISOString() }],
      createdAt: new Date().toISOString()
    };
    d.tickets.push(ticket);
    notify(req.user.id, `تم فتح التذكرة #${ticket.number} بنجاح.`);
    await save();
    res.json({ ticket });
  } catch (err) {
    next(err);
  }
});

router.post('/api/tickets/:id/reply', async (req, res, next) => {
  try {
    const t = db().tickets.find(x => x.id === req.params.id && x.userId === req.user.id);
    if (!t) return res.status(404).json({ error: 'التذكرة غير موجودة' });
    if (t.status !== 'open') return res.status(400).json({ error: 'التذكرة مغلقة' });
    const text = clean(req.body.text, 4000);
    if (!text) return res.status(400).json({ error: 'اكتب رسالة' });
    t.messages.push({ from: req.user.displayName || req.user.username, staff: false, text, createdAt: new Date().toISOString() });
    await save();
    res.json({ ticket: t });
  } catch (err) {
    next(err);
  }
});

router.post('/api/tickets/:id/close', async (req, res, next) => {
  try {
    const t = db().tickets.find(x => x.id === req.params.id && x.userId === req.user.id);
    if (!t) return res.status(404).json({ error: 'التذكرة غير موجودة' });
    t.status = 'closed';
    await save();
    res.json({ ticket: t });
  } catch (err) {
    next(err);
  }
});

/* ---------- القضايا ---------- */
router.get('/api/cases', (req, res) => {
  res.json({ cases: db().cases.filter(c => c.againstUserId === req.user.id).sort(byNewest) });
});

/* ---------- التقويم ---------- */
router.get('/api/events', (req, res) => {
  res.json({ events: db().events });
});

/* ---------- الإشعارات ---------- */
router.get('/api/notifications', (req, res) => {
  const list = db().notifications.filter(n => n.userId === req.user.id).sort(byNewest).slice(0, 30);
  res.json({ notifications: list, unread: list.filter(n => !n.read).length });
});

router.post('/api/notifications/read', async (req, res, next) => {
  try {
    db().notifications.forEach(n => { if (n.userId === req.user.id) n.read = true; });
    await save();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/* ---------- الدليل / البث / المتصدرين ---------- */
router.get('/api/guide', (req, res) => res.json({ guide: db().guide }));

router.get('/api/streams', (req, res) => res.json({ streams: db().streams }));

router.get('/api/leaderboard', (req, res) => {
  const list = db().users
    .map(u => publicUser(u))
    .sort((a, b) => b.points - a.points || new Date(a.createdAt) - new Date(b.createdAt))
    .slice(0, 50)
    .map(u => ({ id: u.id, displayName: u.displayName, username: u.username, avatarUrl: u.avatarUrl, rank: u.rank, points: u.points }));
  res.json({ leaderboard: list, me: req.user.id });
});

/* ---------- الإعدادات / الحساب ---------- */
router.patch('/api/me', async (req, res, next) => {
  try {
    const name = clean(req.body.displayName, 32);
    if (name.length < 2) return res.status(400).json({ error: 'الاسم الظاهر قصير جداً' });
    req.user.displayName = name;
    await save();
    res.json({ user: publicUser(req.user) });
  } catch (err) {
    next(err);
  }
});

router.post('/api/me/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword, email } = req.body || {};
    const u = req.user;
    if (u.passwordHash && !bcrypt.compareSync(String(currentPassword || ''), u.passwordHash)) {
      return res.status(400).json({ error: 'كلمة المرور الحالية غير صحيحة' });
    }
    if (String(newPassword || '').length < 6) {
      return res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل' });
    }
    // حسابات ديسكورد بدون إيميل: نسمح بإضافة إيميل حتى يقدر يدخل بالإيميل أيضاً
    if (!u.email && email) {
      const mail = clean(email, 120).toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return res.status(400).json({ error: 'البريد الإلكتروني غير صحيح' });
      if (db().users.some(x => x.email === mail)) return res.status(409).json({ error: 'البريد الإلكتروني مستخدم مسبقاً' });
      u.email = mail;
    }
    u.passwordHash = bcrypt.hashSync(String(newPassword), 10);
    await save();
    res.json({ user: publicUser(u) });
  } catch (err) {
    next(err);
  }
});

router.post('/api/me/unlink-discord', async (req, res, next) => {
  try {
    const u = req.user;
    if (!u.passwordHash) {
      return res.status(400).json({ error: 'عيّن كلمة مرور أولاً قبل فك ربط ديسكورد حتى لا تفقد حسابك' });
    }
    delete u.discordId; delete u.discordUsername; delete u.discordAvatar;
    await save();
    res.json({ user: publicUser(u) });
  } catch (err) {
    next(err);
  }
});

module.exports = { router, currentUser };
