/* الصفحة الرئيسية العامة (تظهر للجميع) */
(async function () {
  const user = await initApp({ overHero: true });

  // نصوص الـ Hero من الإعدادات
  $('.t-title').textContent = SITE.heroTitle;
  $('.t-highlight').textContent = SITE.heroHighlight;
  $('#heroSubtitle').textContent = SITE.heroSubtitle;
  document.title = `${SITE.heroTitle} ${SITE.heroHighlight} | الموقع الرسمي`;

  // أزرار الـ Hero حسب حالة الدخول
  const actions = $('#heroActions');
  if (user) {
    $('#heroBadge').textContent = `أهلاً ${user.displayName}، نورت الموقع`;
    actions.innerHTML = `
      <a class="btn btn-primary btn-lg" href="/dashboard">${icon('layout')} الذهاب إلى لوحة التحكم</a>
      <a class="btn btn-ghost btn-lg" href="/guide">${icon('book')} الدليل</a>`;
  } else {
    actions.innerHTML = `
      <a class="btn btn-primary btn-lg" href="/auth/discord" id="heroDiscord">${icon('discord')} تسجيل الدخول عبر ديسكورد</a>
      <button class="btn btn-ghost btn-lg" data-open-login>${icon('user')} الدخول بالحساب</button>`;
    $('#heroDiscord').addEventListener('click', e => {
      if (!App.discordEnabled) { e.preventDefault(); openLogin(); }
    });
  }

  // زر الرجوع للأعلى
  const toTop = $('#toTop');
  toTop.innerHTML = icon('arrowUp');
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  window.addEventListener('scroll', () => toTop.classList.toggle('show', window.scrollY > 500), { passive: true });

  // الأخبار + الأسئلة الشائعة
  try {
    const { news, faq } = await api('/api/public/home');
    renderNews(news);
    renderFaq(faq);
  } catch (e) {
    $('#newsGrid').innerHTML = emptyState('inbox', 'تعذر تحميل الأخبار');
  }

  setupReveal();

  function renderNews(news) {
    const grid = $('#newsGrid');
    if (!news.length) { grid.style.display = 'block'; grid.innerHTML = emptyState('inbox', 'لا توجد أخبار حالياً'); return; }
    const enDate = d => new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).format(new Date(d)).toUpperCase();
    grid.innerHTML = news.slice(0, 6).map((n, i) => `
      <article class="news-card reveal" style="transition-delay:${i * 80}ms">
        <div class="date">${enDate(n.date)}</div>
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.excerpt)}</p>
        <a href="#" class="more" data-news="${esc(n.id)}">قراءة المزيد ${icon('arrowLeft')}</a>
      </article>`).join('');

    $$('[data-news]', grid).forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      const n = news.find(x => x.id === a.dataset.news);
      openModal(`
        <div class="pill pill-accent" style="margin-bottom:10px">${fmtDate(n.date, { year: 'numeric', month: 'long', day: 'numeric' })}</div>
        <h2>${esc(n.title)}</h2>
        <p style="color:var(--text-2);margin-top:10px;white-space:pre-wrap">${esc(n.content || n.excerpt)}</p>`, { size: 'modal-lg' });
    }));
  }

  function renderFaq(faq) {
    const list = $('#faqList');
    list.innerHTML = faq.map((f, i) => `
      <div class="faq-item reveal" style="transition-delay:${Math.min(i, 6) * 50}ms">
        <button class="faq-q" aria-expanded="false"><span>${esc(f.q)}</span>${icon('chevronDown')}</button>
        <div class="faq-a"><div><p>${esc(f.a)}</p></div></div>
      </div>`).join('');

    $$('.faq-item', list).forEach(item => {
      $('.faq-q', item).addEventListener('click', () => {
        const open = !item.classList.contains('open');
        $$('.faq-item.open', list).forEach(x => { x.classList.remove('open'); $('.faq-q', x).setAttribute('aria-expanded', 'false'); });
        item.classList.toggle('open', open);
        $('.faq-q', item).setAttribute('aria-expanded', String(open));
      });
    });
  }

  function setupReveal() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.classList.add('visible');
        io.unobserve(el);
        // بعد انتهاء الحركة نرجّع العنصر لوضعه الطبيعي (عشان تأثير الـ hover)
        setTimeout(() => { el.classList.remove('reveal', 'visible'); el.style.transitionDelay = ''; }, 1000);
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(el => io.observe(el));
  }
})();
