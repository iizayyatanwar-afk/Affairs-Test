/* لوحة التحكم */
(async function () {
  const user = await initApp();
  fillIcons();
  if (!user) return;

  async function load() {
    const d = await api('/api/dashboard');

    // النماذج المتاحة
    const formsBox = $('#formsBox');
    formsBox.innerHTML = d.forms.length
      ? d.forms.map(formItem).join('')
      : emptyState('clipboard', 'لا توجد نماذج متاحة للتقديم حالياً.');
    $$('[data-form]', formsBox).forEach(el => el.addEventListener('click', async () => {
      const { forms } = await api('/api/forms');
      const form = forms.find(f => f.id === el.dataset.form);
      if (form) openFormModal(form, load);
    }));

    // التذاكر
    const ticketsBox = $('#ticketsBox');
    ticketsBox.innerHTML = d.tickets.length
      ? d.tickets.map(ticketItem).join('') + `<div style="padding:10px"><button class="btn btn-soft btn-sm" id="newTicket">${icon('plus')} تذكرة جديدة</button></div>`
      : emptyState('ticket', 'لا توجد تذاكر بعد.', `<button class="btn btn-soft btn-sm" id="newTicket">${icon('plus')} أنشئ أول تذكرة</button>`);
    $('#newTicket').addEventListener('click', () => openNewTicketModal(load));
    $$('[data-ticket]', ticketsBox).forEach(el => el.addEventListener('click', () => {
      openTicketModal(d.tickets.find(t => t.id === el.dataset.ticket), load);
    }));

    // أحدث النماذج (التقديمات)
    const subsBox = $('#subsBox');
    subsBox.innerHTML = d.submissions.length
      ? d.submissions.map(submissionItem).join('')
      : emptyState('file', 'لم تقدّم على أي نموذج بعد.');
    $$('[data-sub]', subsBox).forEach(el => el.addEventListener('click', async () => {
      const s = d.submissions.find(x => x.id === el.dataset.sub);
      const { forms } = await api('/api/forms');
      openSubmissionModal(s, forms.find(f => f.id === s.formId));
    }));

    // القضايا
    const casesBox = $('#casesBox');
    casesBox.innerHTML = d.cases.length
      ? d.cases.map(caseItem).join('')
      : emptyState('gavel', 'لا توجد قضايا مرفوعة ضدك حالياً.');
    $$('[data-case]', casesBox).forEach(el => el.addEventListener('click', () => openCaseModal(d.cases.find(c => c.id === el.dataset.case))));

    return d;
  }

  try {
    const d = await load();
    createCalendar($('#calendarBox'), d.events, { prev: $('#calPrev'), next: $('#calNext') });
  } catch (e) {
    toast(e.message, 'error');
  }
})();
