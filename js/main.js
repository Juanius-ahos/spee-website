/* ============================================
   SPEE ALIGNER — interactions
   ============================================ */
/* Progressive enhancement flag: gates the reveal "from" states in CSS so the
   page is fully visible if this script never runs (old Safari, blocked JS…). */
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  // Run reveal first (most critical), and isolate every init so one failure
  // can never leave the page blank or half-dead.
  [initReveal, injectMap, initNav, initMobileMenu, initBackToTop,
   initContactForm, initScrollProgress, initCardGlow, initFaq]
    .forEach(function (fn) { try { fn(); } catch (e) { /* keep going */ } });
});

/* --- Scroll progress bar --- */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  const update = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* --- Cursor-follow glow on cards --- */
function initCardGlow() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = document.querySelectorAll('.spf-card, .spsc-step, .spcl-feat');
  cards.forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
}

/* --- FAQ accordion --- */
function initFaq() {
  const items = document.querySelectorAll('.spq-item');
  if (!items.length) return;
  items.forEach(item => {
    const q = item.querySelector('.spq-q');
    const a = item.querySelector('.spq-a');
    q.addEventListener('click', () => {
      const open = item.classList.contains('open');
      items.forEach(other => {
        other.classList.remove('open');
        other.querySelector('.spq-q').setAttribute('aria-expanded', 'false');
        other.querySelector('.spq-a').style.maxHeight = null;
      });
      if (!open) {
        item.classList.add('open');
        q.setAttribute('aria-expanded', 'true');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
}

/* --- Contact form (mailto) --- */
function initContactForm() {
  const btn = document.getElementById('spct-btn');
  if (!btn) return;
  const get = id => (document.getElementById(id) || {}).value || '';
  btn.addEventListener('click', () => {
    const name = get('spct-name').trim();
    const email = get('spct-email').trim();
    const clinic = get('spct-clinic').trim();
    const msg = get('spct-msg').trim();
    if (!name || !email || !msg) {
      flash(btn, 'Please fill in name, email, and message.');
      return;
    }
    const subject = encodeURIComponent(`Case inquiry from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nClinic/Lab: ${clinic || '—'}\n\n${msg}`
    );
    window.location.href = `mailto:cases@speealigner.com?subject=${subject}&body=${body}`;
  });
}

function flash(btn, text) {
  const label = btn.querySelector('.spct-btn-text');
  if (!label) return;
  const prev = label.textContent;
  label.textContent = text;
  setTimeout(() => { label.textContent = prev; }, 2600);
}

/* --- Nav scroll state --- */
function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 20);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* --- Mobile menu --- */
function initMobileMenu() {
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.querySelector('.nav__mobile');
  if (!toggle || !menu) return;
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }));
}

/* --- Inject the world map SVG into #spg-globe --- */
function injectMap() {
  const globe = document.getElementById('spg-globe');
  if (!globe || !globe.dataset.map) return Promise.resolve();
  return fetch(globe.dataset.map)
    .then(r => r.text())
    .then(svg => { globe.innerHTML = svg; })
    .catch(() => {});
}

/* --- Scroll reveal (adds .si / .sv when elements enter view) --- */
function initReveal() {
  // Elements that reveal via the `.si` class
  const siSelectors = [
    '#sph-h1 .sph-row', '#sph-lead', '#sph-ctas', '#sph-trust',
    '#sps-cap',
    '#spw-inner', '#spw-cap', '#spw-h2 .spw-row', '#spw-body', '#spw-sig',
    '#spf-head', '#spf-h2 .spf-row', '.spf-card',
    '#spg-head', '#spg-h2 .spg-row', '#spg-sub', '#spg-live', '#spg-globe',
    '#spft-inner', '#spft-cap', '#spft-h2 .spft-row', '#spft-body',
    '#spft-nav', '#spft-contact', '#spft-socials', '#spft-meta',
    // Treatment Plans
    '#sptp-head', '#sptp-h2 .sptp-row', '#sptp-lead', '.sptp-pillar', '#sptp-manifesto', '.sptp-mf',
    // Clear Aligners
    '#spcl-head', '#spcl-h2 .spcl-row', '#spcl-lead', '#spcl-hero', '#spcl-features', '.spcl-tech', '#spcl-cta',
    // Submit a Case
    '#spsc-head', '#spsc-h2 .spsc-row', '#spsc-lead', '#spsc-steps', '#spsc-panel',
    // Contact
    '#spct-head', '#spct-h2 .spct-row', '#spct-lead', '#spct-card',
    // FAQ (GEO)
    '#spq-head', '.spq-item'
  ];
  const siEls = [];
  siSelectors.forEach(sel => document.querySelectorAll(sel).forEach(el => siEls.push(el)));

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealAll = () => {
    siEls.forEach(el => el.classList.add('si'));
    document.querySelectorAll('.sps-stat').forEach(el => { el.classList.add('sv'); setStat(el, true); });
  };

  // No IntersectionObserver (or reduced motion) → just show everything.
  if (reduce || !('IntersectionObserver' in window)) { revealAll(); return; }

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('si'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  siEls.forEach(el => io.observe(el));

  // Stats counters
  const statIO = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('sv'); setStat(e.target, false); obs.unobserve(e.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.sps-stat').forEach(el => statIO.observe(el));

  // Failsafe: if the observer never fires (rare WebKit edge cases), the
  // above-the-fold lead stays hidden — force everything visible after a beat.
  setTimeout(() => {
    const lead = document.querySelector('#sph-lead, #sptp-lead, #spcl-lead, #spsc-lead, #spct-lead');
    if (lead && getComputedStyle(lead).opacity === '0') revealAll();
  }, 1400);
}

function setStat(stat, instant) {
  const val = stat.querySelector('.sps-val');
  if (!val) return;
  const target = parseInt(stat.getAttribute('data-count'), 10) || 0;
  const comma = stat.getAttribute('data-format') === 'comma';
  const fmt = n => comma ? n.toLocaleString('en-US') : String(n);
  if (instant) { val.textContent = fmt(target); return; }
  const dur = 1800, start = performance.now();
  const tick = now => {
    const p = Math.min((now - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    val.textContent = fmt(Math.floor(eased * target));
    if (p < 1) requestAnimationFrame(tick); else val.textContent = fmt(target);
  };
  requestAnimationFrame(tick);
}

/* --- Back to top --- */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;
  const onScroll = () => btn.classList.toggle('visible', window.scrollY > 600);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  btn.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
}
