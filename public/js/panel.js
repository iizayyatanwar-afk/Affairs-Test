/* =========================================================
   أدوات مشتركة لصفحات ما بعد تسجيل الدخول
   ========================================================= */

function fillIcons(root = document) {
  $$('[data-icon]', root).forEach(el => { el.innerHTML = icon(el.dataset.icon); });
}

const STATUS = {
  submission: {
    pending: ['قيد المراجعة', 'pill-warning'],
    accepted: ['مقبول', 'pill-success'],
    rejected: ['مرفوض', 'pill-danger']
  },
  ticket: {
    open: ['مفتوحة', 'pill-accent'],
    answered: ['تم الرد', 'pill-success'],
    closed: ['مغلقة', 'pill-muted']
  },
  case: {
    open: ['قيد النظر', 'pill-warning'],
    guilty: ['مُدان', 'pill-danger'],
    dismissed: ['مرفوضة', 'pill-success'],
    closed: ['مغلقة', 'pill-muted']
  }
};
function statusPill(type, status) {
  const [label, cls] = (STATUS[type] && STATUS[type][status]) || [status, 'pill-muted'];
  return `<span class="pill ${cls}">${esc(label)}</span>`;
}

/* ---------- عناصر القوائم ---------- */
function formItem(f) {
  return `<div class="list-item clickable" data-form="${esc(f.id)}">
      <span class="li-icon">${icon('clipboard')}</span>
      <div class="li-main"><div class="li-title">${esc(f.title)}</div><div class="li-meta">${esc(f.description || '')}</div></div>
      <span class="btn btn-soft btn-sm">قدّم الآن</span>
    </div>`;
}
function submissionItem(s) {
  return `<div class="list-item clickable" data-sub="${esc(s.id)}">
      <span class="li-icon">${icon('file')}</span>
      <div class="li-main"><div class="li-title">${esc(s.formTitle)}</div>
        <div class="li-meta">${statusPill('submission', s.status)} <span dir="ltr">${fmtDateTime(s.createdAt)}</span></div></div>
      <span class="li-end">${icon('arrowLeft')}</span>
    </div>`;
}
function ticketItem(t) {
  return `<div class="list-item clickable" data-ticket="${esc(t.id)}">
      <span class="li-icon">${icon('ticket')}</span>
      <div class="li-main"><div class="li-title">#${t.number} — ${esc(t.title)}</div>
        <div class="li-meta">${statusPill('ticket', t.status)} <span>${esc(t.category)}</span> · <span>${timeAgo(t.createdAt)}</span></div></div>
      <span class="li-end">${icon('arrowLeft')}</span>
    </div>`;
}
function caseItem(c) {
  return `<div class="list-item clickable" data-case="${esc(c.id)}">
      <span class="li-icon">${icon('gavel')}</span>
      <div class="li-main"><div class="li-title">${c.number ? '#' + c.number + ' — ' : ''}${esc(c.title)}</div>
        <div class="li-meta">${statusPill('case', c.status)} <span dir="ltr">${fmtDateTime(c.createdAt)}</span></div></div>
      <span class="li-end">${icon('arrowLeft')}</span>
    </div>`;
}

/* ---------- نافذة التقديم على نموذج ---------- */
function openFormModal(form, onDone) {
  const { el, close } = openModal(`
    <h2>${esc(form.title)}</h2>
    <p class="modal-sub">${esc(form.description || 'املأ الحقول التالية ثم اضغط إرسال')}</p>
    <div class="form-error" id="fErr"></div>
    <form id="applyForm" novalidate>
      ${form.questions.map(q => `
        <div class="field">
          <label for="q-${esc(q.id)}">${esc(q.label)} ${q.required ? '<span class="req">*</span>' : ''}</label>
          ${q.type === 'textarea'
            ? `<textarea class="input" id="q-${esc(q.id)}" name="${esc(q.id)}" ${q.required ? 'required' : ''}></textarea>`
            : `<input class="input" id="q-${esc(q.id)}" name="${esc(q.id)}" ${q.required ? 'required' : ''}>`}
        </div>`).join('')}
      <button class="btn btn-primary btn-lg btn-block" type="submit">${icon('send')} إرسال التقديم</button>
    </form>`, { size: 'modal-lg' });

  $('#applyForm', el).addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('button[type=submit]', e.target), err = $('#fErr', el);
    const answers = {};
    form.questions.forEach(q => { answers[q.id] = e.target[q.id].value; });
    const missing = form.questions.find(q => q.required && !answers[q.id].trim());
    if (missing) { err.textContent = `الحقل "${missing.label}" مطلوب`; err.classList.add('show'); return; }
    setLoading(btn, true, 'جاري الإرسال...');
    try {
      await api(`/api/forms/${encodeURIComponent(form.id)}/submit`, { method: 'POST', body: { answers } });
      close(); toast('تم إرسال تقديمك بنجاح', 'success'); loadNotifications();
      if (onDone) onDone();
    } catch (ex) { err.textContent = ex.message; err.classList.add('show'); setLoading(btn, false); }
  });
}

function openSubmissionModal(s, form) {
  const qs = (form && form.questions) || Object.keys(s.answers).map(k => ({ id: k, label: k }));
  openModal(`
    <h2>${esc(s.formTitle)}</h2>
    <p class="modal-sub">${statusPill('submission', s.status)} &nbsp; <span dir="ltr">${fmtDateTime(s.createdAt)}</span></p>
    ${qs.map(q => `<div class="field"><label>${esc(q.label)}</label><div class="msg"><p>${esc(s.answers[q.id] || '—')}</p></div></div>`).join('')}
    ${s.note ? `<div class="field"><label>ملاحظة الإدارة</label><div class="msg staff"><p>${esc(s.note)}</p></div></div>` : ''}
  `, { size: 'modal-lg' });
}

/* ---------- التذاكر ---------- */
const TICKET_CATEGORIES = ['عام', 'دعم فني', 'شكوى', 'استفسار', 'اقتراح'];

function openNewTicketModal(onDone) {
  const { el, close } = openModal(`
    <h2>تذكرة جديدة</h2>
    <p class="modal-sub">اشرح مشكلتك أو طلبك وسيتم الرد عليك في أقرب وقت</p>
    <div class="form-error" id="tErr"></div>
    <form id="ticketForm" novalidate>
      <div class="field"><label for="t-title">العنوان <span class="req">*</span></label><input class="input" id="t-title" name="title" maxlength="120" placeholder="عنوان مختصر"></div>
      <div class="field"><label for="t-cat">التصنيف</label>
        <select class="input" id="t-cat" name="category">${TICKET_CATEGORIES.map(c => `<option>${c}</option>`).join('')}</select></div>
      <div class="field"><label for="t-msg">الرسالة <span class="req">*</span></label><textarea class="input" id="t-msg" name="message" placeholder="اكتب التفاصيل هنا..."></textarea></div>
      <button class="btn btn-primary btn-lg btn-block" type="submit">${icon('plus')} فتح التذكرة</button>
    </form>`);

  $('#ticketForm', el).addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, btn = $('button[type=submit]', f), err = $('#tErr', el);
    setLoading(btn, true, 'جاري الإرسال...');
    try {
      const { ticket } = await api('/api/tickets', { method: 'POST', body: { title: f.title.value, category: f.category.value, message: f.message.value } });
      close(); toast(`تم فتح التذكرة #${ticket.number}`, 'success'); loadNotifications();
      if (onDone) onDone(ticket);
    } catch (ex) { err.textContent = ex.message; err.classList.add('show'); setLoading(btn, false); }
  });
}

function openTicketModal(ticket, onChange) {
  const render = t => `
    <h2>#${t.number} — ${esc(t.title)}</h2>
    <p class="modal-sub">${statusPill('ticket', t.status)} &nbsp; ${esc(t.category)} · <span dir="ltr">${fmtDateTime(t.createdAt)}</span></p>
    <div class="chat" id="chat">
      ${t.messages.map(m => `<div class="msg ${m.staff ? 'staff' : ''}">
        <div class="msg-head"><strong>${esc(m.from)}${m.staff ? ' (الإدارة)' : ''}</strong><span>${timeAgo(m.createdAt)}</span></div>
        <p>${esc(m.text)}</p></div>`).join('')}
    </div>
    ${t.status !== 'closed' ? `
      <form id="replyForm">
        <div class="field"><textarea class="input" name="text" placeholder="اكتب ردك..." style="min-height:80px"></textarea></div>
        <div style="display:flex;gap:8px;justify-content:space-between">
          <button class="btn btn-primary" type="submit">${icon('send')} إرسال</button>
          <button class="btn btn-danger" type="button" id="closeTicket">إغلاق التذكرة</button>
        </div>
      </form>` : `<div class="empty" style="min-height:60px">هذه التذكرة مغلقة</div>`}`;

  const { el } = openModal('<div id="ticketView"></div>', { size: 'modal-lg' });
  const view = $('#ticketView', el);

  const mount = t => {
    view.innerHTML = render(t);
    const chat = $('#chat', view); chat.scrollTop = chat.scrollHeight;
    const form = $('#replyForm', view);
    if (!form) return;
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = $('button[type=submit]', form);
      if (!form.text.value.trim()) return;
      setLoading(btn, true);
      try {
        const { ticket: nt } = await api(`/api/tickets/${t.id}/reply`, { method: 'POST', body: { text: form.text.value } });
        mount(nt); if (onChange) onChange();
      } catch (ex) { toast(ex.message, 'error'); setLoading(btn, false); }
    });
    $('#closeTicket', view).addEventListener('click', async () => {
      if (!confirm('هل تريد إغلاق التذكرة؟')) return;
      try {
        const { ticket: nt } = await api(`/api/tickets/${t.id}/close`, { method: 'POST' });
        mount(nt); toast('تم إغلاق التذكرة'); if (onChange) onChange();
      } catch (ex) { toast(ex.message, 'error'); }
    });
  };
  mount(ticket);
}

function openCaseModal(c) {
  openModal(`
    <h2>${c.number ? '#' + c.number + ' — ' : ''}${esc(c.title)}</h2>
    <p class="modal-sub">${statusPill('case', c.status)} &nbsp; <span dir="ltr">${fmtDateTime(c.createdAt)}</span></p>
    ${c.filedBy ? `<div class="field"><label>مقدّم القضية</label><div>${esc(c.filedBy)}</div></div>` : ''}
    <div class="field"><label>التفاصيل</label><div class="msg"><p>${esc(c.description || '—')}</p></div></div>
    ${c.verdict ? `<div class="field"><label>الحكم</label><div class="msg staff"><p>${esc(c.verdict)}</p></div></div>` : ''}
  `, { size: 'modal-lg' });
}

/* ---------- التقويم ---------- */
function createCalendar(box, events, { prev, next } = {}) {
  const DOW = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  let offset = 0; // بالأسابيع (كل خطوة = أسبوعين)

  function render() {
    const start = new Date(today);
    start.setDate(today.getDate() - today.getDay() + offset * 14); // بداية الأسبوع (الأحد)
    const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
    const end = days[13];
    const inRange = events
      .filter(ev => ev.date >= iso(start) && ev.date <= iso(end))
      .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));

    const monthLabel = fmtDate(days[6], { month: 'long', year: 'numeric' });
    box.innerHTML = `
      <div class="cal-head"><div class="cal-month">${monthLabel}</div></div>
      <div class="cal-grid">
        ${DOW.map(d => `<div class="cal-dow">${d}</div>`).join('')}
        ${days.map(d => {
          const key = iso(d);
          const has = events.some(ev => ev.date === key);
          const cls = ['cal-day', +d === +today ? 'today' : '', d < today ? 'other' : '', has ? 'has-event' : ''].join(' ');
          return `<div class="${cls}" title="${key}"><span class="num">${d.getDate()}</span></div>`;
        }).join('')}
      </div>
      ${inRange.length
        ? `<div class="cal-events">${inRange.map(ev => `<div class="cal-event"><span>${esc(ev.title)}</span><span class="muted" dir="ltr">${ev.date.slice(5)} ${esc(ev.time || '')}</span></div>`).join('')}</div>`
        : `<div class="cal-foot">لا توجد مواعيد خلال الأسبوعين ${offset === 0 ? 'القادمين' : 'المحددين'}.</div>`}`;
  }

  if (prev) prev.addEventListener('click', () => { offset--; render(); });
  if (next) next.addEventListener('click', () => { offset++; render(); });
  render();
}
