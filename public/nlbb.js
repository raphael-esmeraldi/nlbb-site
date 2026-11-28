/* ═══ NLBB SITE · JS ═══ */
(function () {
  'use strict';
  const root = document.body;
  const LS = 'nlbb-site-tweaks';

  /* ---------- persisted state ---------- */
  const defaults = { palette: 'black-orange', typo: 'bebas', hero: 'full', manifesto: 'media' };
  let state = Object.assign({}, defaults);
  try { state = Object.assign(state, JSON.parse(localStorage.getItem(LS) || '{}')); } catch { /* storage indisponível */ }

  function save() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch { /* storage indisponível */ } }

  function apply() {
    root.setAttribute('data-palette', state.palette);
    root.setAttribute('data-typo', state.typo);
    const hero = document.getElementById('hero');
    if (hero) hero.setAttribute('data-hero', state.hero);
    applyManifesto(state.manifesto);
    syncButtons();
  }

  function applyManifesto(v) {
    document.querySelectorAll('.manifesto-version').forEach(el => {
      const match = el.getAttribute('data-mv') === v;
      el.style.display = match ? '' : 'none';
      if (el.classList.contains('manifesto-cine')) el.classList.toggle('show', match);
    });
    // sync inline toggle buttons
    document.querySelectorAll('[data-mv-btn]').forEach(b =>
      b.classList.toggle('on', b.getAttribute('data-mv-btn') === v));
  }

  function syncButtons() {
    document.querySelectorAll('#twPalette .tw-sw').forEach(b =>
      b.classList.toggle('on', b.getAttribute('data-pal') === state.palette));
    document.querySelectorAll('#twTypo .tw-btn').forEach(b =>
      b.classList.toggle('on', b.getAttribute('data-typo') === state.typo));
    document.querySelectorAll('#twHero .tw-btn').forEach(b =>
      b.classList.toggle('on', b.getAttribute('data-hero') === state.hero));
    document.querySelectorAll('#twManifesto .tw-btn').forEach(b =>
      b.classList.toggle('on', b.getAttribute('data-mv') === state.manifesto));
  }

  /* ---------- tweaks wiring ---------- */
  document.querySelectorAll('#twPalette .tw-sw').forEach(b =>
    b.addEventListener('click', () => { state.palette = b.getAttribute('data-pal'); save(); apply(); }));
  document.querySelectorAll('#twTypo .tw-btn').forEach(b =>
    b.addEventListener('click', () => { state.typo = b.getAttribute('data-typo'); save(); apply(); }));
  document.querySelectorAll('#twHero .tw-btn').forEach(b =>
    b.addEventListener('click', () => { state.hero = b.getAttribute('data-hero'); save(); apply(); }));
  document.querySelectorAll('#twManifesto .tw-btn').forEach(b =>
    b.addEventListener('click', () => { state.manifesto = b.getAttribute('data-mv'); save(); apply(); }));

  // inline manifesto toggle (in-page)
  document.querySelectorAll('[data-mv-btn]').forEach(b =>
    b.addEventListener('click', () => { state.manifesto = b.getAttribute('data-mv-btn'); save(); apply(); }));

  /* ---------- tweaks panel visibility ---------- */
  const panel = document.getElementById('tweaks');
  const closeBtn = document.getElementById('twClose');

  function setPanel(open) { if (panel) panel.classList.toggle('open', open); }
  if (closeBtn) closeBtn.addEventListener('click', () => setPanel(false));

  // floating fallback toggle
  const fab = document.createElement('button');
  fab.id = 'twFab';
  fab.textContent = 'TWEAKS';
  fab.setAttribute('aria-label', 'Abrir Tweaks');
  Object.assign(fab.style, {
    position: 'fixed', bottom: '1rem', right: '1rem', zIndex: '9998',
    fontFamily: "'IBM Plex Mono', monospace", fontSize: '.56rem', letterSpacing: '.18em',
    padding: '.55rem .8rem', background: 'rgba(8,8,8,.92)', color: '#E85A1A',
    border: '1px solid rgba(232,90,26,.5)', cursor: 'pointer', textTransform: 'uppercase'
  });
  fab.addEventListener('click', () => {
    const open = !panel.classList.contains('open');
    setPanel(open);
    fab.style.display = open ? 'none' : 'block';
  });
  // Painel de Tweaks é ferramenta de design: só aparece com ?tweaks na URL
  if (/[?&]tweaks\b/.test(location.search)) document.body.appendChild(fab);
  // hide fab when panel open initially
  if (closeBtn) closeBtn.addEventListener('click', () => { fab.style.display = 'block'; });

  // host protocol — respond to common toggle messages
  window.addEventListener('message', (e) => {
    if (!panel || e.source !== window.parent || window.parent === window) return; // só o host de design (iframe)
    const d = e.data;
    const t = (d && (d.type || d.action || d)) || '';
    if (typeof t === 'string' && /tweak/i.test(t)) {
      const open = !panel.classList.contains('open');
      setPanel(open);
      fab.style.display = open ? 'none' : 'block';
    }
  });

  /* ---------- nav: burger + scrollspy + bg ---------- */
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', () => navLinks.classList.toggle('open'));
    navLinks.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => navLinks.classList.remove('open')));
  }

  const sections = [...document.querySelectorAll('main section[id], header[id]')];
  const linkMap = {};
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(a => {
    linkMap[a.getAttribute('href').slice(1)] = a;
  });
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        Object.values(linkMap).forEach(l => l.classList.remove('on'));
        const link = linkMap[en.target.id];
        if (link) link.classList.add('on');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* ---------- reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(
    '.sec-head, .proof-cell, .product, .fixture, .news-card, .tier, .partner, .rtb, .stats, .origin-text, .origin-media, .enroll-inner, .contact-channels, .manifesto-body, .trophy, .team-card, .cota, .step, .guest, .cat'
  );
  revealEls.forEach(el => el.classList.add('reveal'));
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.style.transitionDelay = Math.min(en.target.dataset.i || 0, 4) * 60 + 'ms';
        en.target.classList.add('in');
        revObs.unobserve(en.target);
      }
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  // stagger siblings
  document.querySelectorAll('.proof-grid, .products, .partners, .trophies, .teams, .cotas, .steps, .guests, .cats').forEach(group => {
    [...group.children].forEach((c, i) => c.dataset.i = i);
  });
  revealEls.forEach(el => revObs.observe(el));

  apply();
})();
