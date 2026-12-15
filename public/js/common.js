/* =========================================================
   Affairs Web - سكربت مشترك لكل الصفحات
   (الهيدر، الفوتر، نافذة تسجيل الدخول، الإشعارات...)
   ========================================================= */

/* ---------- إعدادات الموقع (غيّرها براحتك) ---------- */
const SITE = {
  name: 'البلدة الغامضة',
  logo: 'MT',
  footerName: 'MTRP Police',
  heroTitle: 'شرطة',
  heroHighlight: 'البلدة الغامضة',
  heroSubtitle: 'الموقع الرسمي لشرطة البلدة الغامضة'
};

/* ---------- الأيقونات (SVG) ---------- */
const ICON_PATHS = {
  discord: '<path fill="currentColor" stroke="none" d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.61 1.25a18.27 18.27 0 0 0-5.49 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.89 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.05 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-2a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1 0-.12l.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.07 0a.07.07 0 0 1 .08 0l.37.3a.08.08 0 0 1 0 .12c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.1c.36.7.78 1.37 1.23 2a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.05c.5-5.18-.84-9.67-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.15-1.09-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.95 2.42-2.16 2.42z"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
  clipboard: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 14h6"/><path d="M9 18h4"/>',
  calendar: '<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/>',
  ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  gavel: '<path d="m14.5 12.5-8 8a2.12 2.12 0 1 1-3-3l8-8"/><path d="m16 16 6-6"/><path d="m8 8 6-6"/><path d="m9 7 8 8"/><path d="m21 11-8-8"/>',
  arrowLeft: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  arrowUp: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
  layout: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  radio: '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'
};

function icon(name, cls = '') {
  return `<svg class="${cls}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON_PATHS[name] || ''}</svg>`;
}

/* ---------- أدوات ---------- */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const LOCALE = 'ar-u-ca-gregory-nu-latn';
function fmtDate(d, opts = { year: 'numeric', month: 'short', day: 'numeric' }) {
  return new Intl.DateTimeFormat(LOCALE, opts).format(new Date(d));
}
function fmtDateTime(d) {
  const x = new Date(d);
  const p = n => String(n).padStart(2, '0');
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())} ${p(x.getHours())}:${p(x.getMinutes())}`;
}
function timeAgo(d) {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'الآن';
  if (s < 3600) return `قبل ${Math.floor(s / 60)} دقيقة`;
  if (s < 86400) return `قبل ${Math.floor(s / 3600)} ساعة`;
  if (s < 2592000) return `قبل ${Math.floor(s / 86400)} يوم`;
  return fmtDate(d);
}

async function api(url, options = {}) {
  const opts = { credentials: 'same-origin', headers: {}, ...options };
  if (opts.body && typeof opts.body !== 'string') {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(url, opts);
  let data = {};
  try { data = await res.json(); } catch (_) {}
  if (res.status === 401 && !url.startsWith('/api/auth/')) {
    location.href = '/?login=1&next=' + encodeURIComponent(location.pathname);
    throw new Error(data.error || 'غير مصرح');
  }
  if (!res.ok) throw new Error(data.error || 'حدث خطأ غير متوقع');
  return data;
}

function toast(msg, type = '') {
  let box = $('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  box.appendChild(t);
  setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3500);
}

function avatarHtml(user, cls = 'avatar') {
  const name = (user && (user.displayName || user.username)) || '?';
  if (user && user.avatarUrl) return `<span class="${cls}"><img src="${esc(user.avatarUrl)}" alt="" referrerpolicy="no-referrer"></span>`;
  return `<span class="${cls}">${esc(name.trim().charAt(0).toUpperCase())}</span>`;
}

function emptyState(iconName, text, extra = '') {
  return `<div class="empty">${icon(iconName)}<div>${esc(text)}</div>${extra}</div>`;
}

/* ---------- Modal عام ---------- */
function openModal(html, { size = '', onClose } = {}) {
  const back = document.createElement('div');
  back.className = 'modal-backdrop';
  back.innerHTML = `<div class="modal ${size}" role="dialog" aria-modal="true">
      <button class="icon-btn modal-close" aria-label="إغلاق">${icon('x')}</button>
      ${html}
    </div>`;
  document.body.appendChild(back);
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => back.classList.add('open'));

  const close = () => {
    back.classList.remove('open');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    setTimeout(() => back.remove(), 200);
    if (onClose) onClose();
  };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  back.addEventListener('mousedown', e => { if (e.target === back) close(); });
  $('.modal-close', back).addEventListener('click', close);
  return { el: $('.modal', back), close };
}

function setLoading(btn, loading, text) {
  if (loading) {
    btn.dataset.label = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span>${text ? ' ' + text : ''}`;
  } else {
    btn.disabled = false;
    if (btn.dataset.label) btn.innerHTML = btn.dataset.label;
  }
}

/* ---------- الحالة العامة ---------- */
const App = { user: null, discordEnabled: false };

/* ---------- الهيدر ---------- */
function renderHeader({ overHero = false } = {}) {
  const page = document.body.dataset.page || 'home';
  const u = App.user;

  const links = [
    { id: 'home', href: '/', label: 'الرئيسية' },
    { id: 'guide', href: '/guide', label: 'الدليل' },
    ...(u ? [{ id: 'dashboard', href: '/dashboard', label: 'لوحة التحكم' }] : []),
    { id: 'live', href: '/live', label: 'البث المباشر' },
    { id: 'leaderboard', href: '/leaderboard', label: 'المتصدرين' }
  ];

  const actions = u ? `
      <a class="icon-btn" href="/settings" title="الإعدادات">${icon('gear')}</a>
      <div class="dropdown-wrap">
        <button class="icon-btn" id="notifBtn" title="الإشعارات">${icon('bell')}<span class="badge-dot hidden" id="notifBadge"></span></button>
        <div class="dropdown notif-dropdown" id="notifMenu">
          <div class="dropdown-head"><div class="name">الإشعارات</div></div>
          <div class="notif-list" id="notifList"><div class="empty" style="min-height:90px">جاري التحميل...</div></div>
        </div>
      </div>
      <div class="dropdown-wrap">
        <button class="avatar-btn" id="userBtn" title="${esc(u.displayName)}">${avatarHtml(u)}</button>
        <div class="dropdown" id="userMenu">
          <div class="dropdown-head">${avatarHtml(u)}<div><div class="name">${esc(u.displayName)}</div><div class="sub">@${esc(u.username)}</div></div></div>
          <a href="/dashboard">${icon('layout')} لوحة التحكم</a>
          <a href="/forms">${icon('file')} نماذجي</a>
          <a href="/tickets">${icon('ticket')} تذاكري</a>
          <a href="/cases">${icon('gavel')} القضايا</a>
          <a href="/settings">${icon('gear')} الإعدادات</a>
          <button class="item danger" id="logoutBtn">${icon('logout')} تسجيل الخروج</button>
        </div>
      </div>` : `
      <a class="icon-btn hide-mobile" href="/settings" title="الإعدادات">${icon('gear')}</a>
      <button class="btn btn-primary btn-sm" data-open-login>${icon('discord')} تسجيل الدخول</button>`;

  const header = document.createElement('header');
  header.className = 'site-header' + (overHero ? ' over-hero' : '');
  header.innerHTML = `
    <div class="container header-inner">
      <a href="/" class="brand"><span class="brand-logo">${esc(SITE.logo)}</span><span>${esc(SITE.name)}</span></a>
      <nav class="main-nav" id="mainNav">
        ${links.map(l => `<a href="${l.href}" class="${l.id === page ? 'active' : ''}">${l.label}</a>`).join('')}
      </nav>
      <div class="header-actions">
        ${actions}
        <button class="icon-btn menu-toggle" id="menuToggle" aria-label="القائمة">${icon('menu')}</button>
      </div>
    </div>`;
  document.body.prepend(header);

  // قائمة الجوال
  $('#menuToggle', header).addEventListener('click', () => $('#mainNav').classList.toggle('open'));

  // الهيدر الشفاف فوق الـ Hero
  if (overHero) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (u) {
    setupDropdown('#userBtn', '#userMenu');
    setupDropdown('#notifBtn', '#notifMenu', markNotificationsRead);
    $('#logoutBtn').addEventListener('click', logout);
    loadNotifications();
  }
}

function setupDropdown(btnSel, menuSel, onOpen) {
  const btn = $(btnSel), menu = $(menuSel);
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const willOpen = !menu.classList.contains('open');
    $$('.dropdown.open').forEach(d => d.classList.remove('open'));
    if (willOpen) { menu.classList.add('open'); if (onOpen) onOpen(); }
  });
  menu.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', () => menu.classList.remove('open'));
}

async function loadNotifications() {
  try {
    const { notifications, unread } = await api('/api/notifications');
    const badge = $('#notifBadge');
    if (unread > 0) { badge.textContent = unread > 9 ? '9+' : unread; badge.classList.remove('hidden'); }
    else badge.classList.add('hidden');
    $('#notifList').innerHTML = notifications.length
      ? notifications.map(n => `<div class="notif-item ${n.read ? '' : 'unread'}"><div>${esc(n.text)}<time>${timeAgo(n.createdAt)}</time></div></div>`).join('')
      : `<div class="empty" style="min-height:110px">${icon('bell')}<div>لا توجد إشعارات</div></div>`;
  } catch (_) {}
}

async function markNotificationsRead() {
  const badge = $('#notifBadge');
  if (badge.classList.contains('hidden')) return;
  try { await api('/api/notifications/read', { method: 'POST' }); badge.classList.add('hidden'); } catch (_) {}
}

async function logout() {
  try { await api('/api/auth/logout', { method: 'POST' }); } catch (_) {}
  location.href = '/';
}

/* ---------- الفوتر ---------- */
async function renderFooter() {
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="container footer-inner">
      <div class="footer-brand"><span class="brand-logo">${esc(SITE.logo)}</span> ${esc(SITE.footerName)} © ${new Date().getFullYear()}</div>
      <nav class="footer-links">
        <a href="/guide">القوانين</a>
        <a href="#" data-policy="privacy">الخصوصية</a>
        <a href="#" data-policy="terms">الشروط</a>
        <a href="#" id="discordLink" target="_blank" rel="noopener">ديسكورد</a>
      </nav>
    </div>`;
  document.body.appendChild(footer);

  $$('[data-policy]', footer).forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const privacy = a.dataset.policy === 'privacy';
    openModal(`<h2>${privacy ? 'سياسة الخصوصية' : 'شروط الاستخدام'}</h2>
      <p class="modal-sub">${privacy
        ? 'نحتفظ فقط بالبيانات اللازمة لتشغيل حسابك (اسم المستخدم، البريد، ومعرّف ديسكورد عند الربط). كلمات المرور مشفّرة ولا يمكن لأحد الاطلاع عليها، ولا نشارك بياناتك مع أي طرف ثالث.'
        : 'باستخدامك للموقع فإنك توافق على الالتزام بقوانين السيرفر واحترام جميع الأعضاء. يحق للإدارة إيقاف أي حساب يخالف القوانين.'}</p>`);
  }));

  try {
    const { discordInvite } = await api('/api/public/site');
    $('#discordLink').href = discordInvite;
  } catch (_) {}
}

/* ---------- نافذة تسجيل الدخول ---------- */
function openLogin({ tab = 'login', error = '' } = {}) {
  const next = new URLSearchParams(location.search).get('next') || '/dashboard';
  const safeNext = next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';

  const { el, close } = openModal(`
    <div class="auth-head">
      <div class="brand-logo">${esc(SITE.logo)}</div>
      <h2>أهلاً بك في ${esc(SITE.name)}</h2>
      <p class="modal-sub" style="margin-bottom:0">سجّل دخولك للوصول إلى لوحة التحكم</p>
    </div>

    <a class="btn btn-discord btn-lg btn-block" href="/auth/discord">${icon('discord')} تسجيل الدخول عبر ديسكورد</a>
    <div class="divider">أو</div>

    <div class="auth-tabs">
      <button type="button" data-tab="login">تسجيل الدخول</button>
      <button type="button" data-tab="register">حساب جديد</button>
    </div>

    <div class="form-error" id="authError"></div>

    <form id="loginForm" autocomplete="on" novalidate>
      <div class="field">
        <label for="lg-login">اسم المستخدم أو البريد الإلكتروني</label>
        <div class="input-wrap">${icon('user')}<input class="input" id="lg-login" name="login" autocomplete="username" placeholder="username أو email@example.com" required></div>
      </div>
      <div class="field">
        <label for="lg-pass">كلمة المرور</label>
        <div class="input-wrap">${icon('lock')}<input class="input" id="lg-pass" name="password" type="password" autocomplete="current-password" placeholder="••••••••" required>
          <button type="button" class="toggle-pass" tabindex="-1">${icon('eye')}</button></div>
      </div>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${icon('login')} دخول</button>
    </form>

    <form id="registerForm" class="hidden" autocomplete="on" novalidate>
      <div class="field">
        <label for="rg-user">اسم المستخدم</label>
        <div class="input-wrap">${icon('user')}<input class="input" id="rg-user" name="username" autocomplete="username" placeholder="مثال: ahmed_99" required></div>
      </div>
      <div class="field">
        <label for="rg-mail">البريد الإلكتروني</label>
        <div class="input-wrap">${icon('mail')}<input class="input" id="rg-mail" name="email" type="email" autocomplete="email" placeholder="email@example.com" required></div>
      </div>
      <div class="field">
        <label for="rg-pass">كلمة المرور</label>
        <div class="input-wrap">${icon('lock')}<input class="input" id="rg-pass" name="password" type="password" autocomplete="new-password" placeholder="6 أحرف على الأقل" required>
          <button type="button" class="toggle-pass" tabindex="-1">${icon('eye')}</button></div>
      </div>
      <div class="field">
        <label for="rg-pass2">تأكيد كلمة المرور</label>
        <div class="input-wrap">${icon('lock')}<input class="input" id="rg-pass2" name="password2" type="password" autocomplete="new-password" placeholder="أعد كتابة كلمة المرور" required></div>
      </div>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${icon('user')} إنشاء الحساب</button>
    </form>

    <p class="auth-note">بتسجيل دخولك فأنت توافق على القوانين وشروط الاستخدام</p>
  `);

  const errBox = $('#authError', el);
  const showError = msg => { errBox.textContent = msg; errBox.classList.toggle('show', !!msg); };

  const switchTab = name => {
    $$('.auth-tabs button', el).forEach(b => b.classList.toggle('active', b.dataset.tab === name));
    $('#loginForm', el).classList.toggle('hidden', name !== 'login');
    $('#registerForm', el).classList.toggle('hidden', name !== 'register');
    showError('');
    setTimeout(() => (name === 'login' ? $('#lg-login', el) : $('#rg-user', el)).focus(), 50);
  };
  $$('.auth-tabs button', el).forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));
  switchTab(tab);
  if (error) showError(error);

  if (!App.discordEnabled) {
    const d = $('.btn-discord', el);
    d.addEventListener('click', e => {
      e.preventDefault();
      showError('تسجيل الدخول عبر ديسكورد غير مفعّل بعد. أضف DISCORD_CLIENT_ID و DISCORD_CLIENT_SECRET في ملف .env');
    });
  }

  $$('.toggle-pass', el).forEach(btn => btn.addEventListener('click', () => {
    const input = btn.parentElement.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.innerHTML = icon(show ? 'eyeOff' : 'eye');
  }));

  $('#loginForm', el).addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, btn = $('button[type=submit]', f);
    if (!f.login.value.trim() || !f.password.value) return showError('اكتب اسم المستخدم/الإيميل وكلمة المرور');
    showError(''); setLoading(btn, true, 'جاري الدخول...');
    try {
      await api('/api/auth/login', { method: 'POST', body: { login: f.login.value.trim(), password: f.password.value } });
      location.href = safeNext;
    } catch (err) { showError(err.message); setLoading(btn, false); }
  });

  $('#registerForm', el).addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, btn = $('button[type=submit]', f);
    if (f.password.value !== f.password2.value) return showError('كلمتا المرور غير متطابقتين');
    showError(''); setLoading(btn, true, 'جاري إنشاء الحساب...');
    try {
      await api('/api/auth/register', { method: 'POST', body: { username: f.username.value.trim(), email: f.email.value.trim(), password: f.password.value } });
      location.href = safeNext;
    } catch (err) { showError(err.message); setLoading(btn, false); }
  });

  return close;
}

/* ---------- التشغيل ---------- */
async function initApp(options = {}) {
  try {
    const me = await api('/api/auth/me');
    App.user = me.user;
    App.discordEnabled = me.discordEnabled;
  } catch (_) {}

  renderHeader(options);
  renderFooter();

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-login]');
    if (t) { e.preventDefault(); openLogin({ tab: t.dataset.openLogin === 'register' ? 'register' : 'login' }); }
  });

  // فتح نافذة الدخول تلقائياً (مثلاً عند محاولة دخول صفحة محمية)
  const params = new URLSearchParams(location.search);
  if (!App.user && params.get('login')) {
    openLogin({ error: params.get('error') || '' });
  }

  return App.user;
}
