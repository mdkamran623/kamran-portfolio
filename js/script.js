(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dark / light theme, with a circular reveal where supported
  function setTheme(t) {
    root.dataset.theme = t;
    $('meta[name=theme-color]').content = t === 'dark' ? '#0B0E1C' : '#F4F6FC';
  }
  setTheme(root.dataset.theme);
  $('#theme').addEventListener('click', (e) => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch (_) {}
    if (!document.startViewTransition || calm) return setTheme(next);
    const b = e.currentTarget.getBoundingClientRect();
    const x = b.left + b.width / 2, y = b.top + b.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => setTheme(next)).ready.then(() => {
      root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  });

  // Mobile menu
  const burger = $('#burger'), menu = $('#menu');
  const toggle = (open) => { menu.classList.toggle('show', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => toggle(!menu.classList.contains('show')));
  menu.addEventListener('click', () => toggle(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && toggle(false));

  // Scroll reveal, staggered within each batch
  const reveal = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      const el = e.target;
      el.style.transitionDelay = i * 70 + 'ms';
      el.classList.add('in');
      reveal.unobserve(el);
      setTimeout(() => (el.style.transitionDelay = ''), 900 + i * 70);
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => reveal.observe(el));

  // Active nav link + progress bar
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) $$('.menu a').forEach((a) => a.classList.toggle('on', a.hash === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section').forEach((s) => spy.observe(s));
  addEventListener('scroll', () => {
    const max = root.scrollHeight - innerHeight;
    $('.progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
  }, { passive: true });

  // Cursor spotlight on cards
  $$('.card').forEach((c) => c.addEventListener('pointermove', (e) => {
    const b = c.getBoundingClientRect();
    c.style.setProperty('--x', e.clientX - b.left + 'px');
    c.style.setProperty('--y', e.clientY - b.top + 'px');
  }));

  // Certificate viewer
  const box = $('#lightbox');
  $$('.cert-shot').forEach((btn) => btn.addEventListener('click', () => {
    const img = box.querySelector('img');
    img.src = btn.dataset.full;
    img.alt = btn.dataset.title;
    box.showModal();
  }));
  $('#close').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => e.target === box && box.close());

  // Contact form (EmailJS)
  const form = $('#contactForm'), btn = $('#submitBtn'), status = $('#formStatus');
  if (window.emailjs) emailjs.init('A_M5_fCnV3VE-dekp');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!window.emailjs) { status.textContent = 'The form could not load. Please email me directly.'; return; }
    btn.disabled = true;
    btn.textContent = 'Sending…';
    status.textContent = '';
    const data = Object.fromEntries(new FormData(form));
    data.subject = data.subject.trim() || 'No subject';
    emailjs.send('service_ui5kytt', 'template_kwlk9wb', data)
      .then(() => { status.textContent = 'Message sent.'; form.reset(); })
      .catch(() => { status.textContent = 'Message not sent. Please try again or email me directly.'; })
      .finally(() => { btn.disabled = false; btn.textContent = 'Send message'; });
  });
})();
