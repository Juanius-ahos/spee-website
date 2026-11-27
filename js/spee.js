/* SPEE ALIGNER — interactions */
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', function () {
  [initNav, initMenu, initReveal, initCounters, initFaq, initArch, initMap, initFields, initForm, initMagnetic, initParallax]
    .forEach(function (fn) { try { fn(); } catch (e) {} });
});

function initNav() {
  var nav = document.querySelector('.nav'); if (!nav) return;
  var on = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', on, { passive: true }); on();
}
function initMenu() {
  var b = document.querySelector('.nav__burger'), m = document.querySelector('.nav__mobile'); if (!b || !m) return;
  b.addEventListener('click', function () {
    var o = m.classList.toggle('show'); b.setAttribute('aria-expanded', o ? 'true' : 'false');
    document.body.style.overflow = o ? 'hidden' : '';
  });
  m.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { m.classList.remove('show'); document.body.style.overflow = ''; }); });
}
function initReveal() {
  var els = document.querySelectorAll('.rv'); if (!els.length) return;
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es, ob) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ob.unobserve(e.target); } }); }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  els.forEach(function (e) { io.observe(e); });
  setTimeout(function () { var h = document.querySelector('.rv'); if (h && getComputedStyle(h).opacity === '0') els.forEach(function (e) { e.classList.add('in'); }); }, 1600);
}
function initCounters() {
  var nums = document.querySelectorAll('[data-count]'); if (!nums.length) return;
  var run = function (el) {
    var tg = parseInt(el.getAttribute('data-count'), 10) || 0, sf = el.getAttribute('data-suffix') || '', t0 = performance.now();
    var step = function (t) { var p = Math.min((t - t0) / 1500, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(e * tg).toLocaleString('en-US') + sf; if (p < 1) requestAnimationFrame(step); else el.textContent = tg.toLocaleString('en-US') + sf; };
    requestAnimationFrame(step);
  };
  if (!('IntersectionObserver' in window)) { nums.forEach(run); return; }
  var io = new IntersectionObserver(function (es, ob) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); ob.unobserve(e.target); } }); }, { threshold: 0.6 });
  nums.forEach(function (e) { io.observe(e); });
}
function initFaq() {
  var items = document.querySelectorAll('.faq__item');
  items.forEach(function (it) {
    var q = it.querySelector('.faq__q'), a = it.querySelector('.faq__a');
    q.addEventListener('click', function () {
      var open = it.classList.contains('open');
      items.forEach(function (o) { o.classList.remove('open'); o.querySelector('.faq__q').setAttribute('aria-expanded', 'false'); o.querySelector('.faq__a').style.maxHeight = null; });
      if (!open) { it.classList.add('open'); q.setAttribute('aria-expanded', 'true'); a.style.maxHeight = a.scrollHeight + 'px'; }
    });
  });
}
function initForm() {
  var btn = document.getElementById('cform'); if (!btn) return;
  btn.addEventListener('submit', function (e) {
    e.preventDefault();
    var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
    var n = g('cf-name'), em = g('cf-email'), ms = g('cf-msg');
    if (!n || !em || !ms) {
      var first = !n ? 'cf-name' : !em ? 'cf-email' : 'cf-msg';
      var fe = document.getElementById(first); if (fe) fe.focus();
      return;
    }
    var ok = document.getElementById('cform-ok'); if (ok) ok.style.display = 'block';
    window.location.href = 'mailto:cases@speealigner.com?subject=' + encodeURIComponent('Case inquiry from ' + n) +
      '&body=' + encodeURIComponent('Name: ' + n + '\nEmail: ' + em + '\nClinic: ' + g('cf-clinic') + '\n\n' + ms);
  });
}

/* ---- The living Curve of Spee (canvas) ---- */
function fieldAnim(cv, opts) {
  var ctx = cv.getContext('2d'); opts = opts || {};
  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LINES = opts.lines || 42, STEP = 6, scrim = opts.scrim !== false;
  var mouse = { x: .6, y: .45, tx: .6, ty: .45 }, pts = [], t = 0;
  for (var i = 0; i < (opts.pts || 6); i++) pts.push({ off: i / (opts.pts || 6) });
  function arch(xn) { return Math.pow(Math.sin(Math.PI * xn), 1.35); }
  function resize() { W = cv.clientWidth = cv.parentElement.clientWidth; H = cv.clientHeight = cv.parentElement.clientHeight; cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mouse.tx = (e.clientX - r.left) / W; mouse.ty = (e.clientY - r.top) / H; });
  function frame() {
    t += reduce ? 0 : 0.006;
    mouse.x += (mouse.tx - mouse.x) * .06; mouse.y += (mouse.ty - mouse.y) * .06;
    ctx.clearRect(0, 0, W, H);
    var midY = H * (opts.midY || 0.57), spread = H * 0.98, archH = Math.min(H * 0.21, opts.archH || 195);
    for (var l = 0; l < LINES; l++) {
      var ln = l / (LINES - 1), baseY = midY - spread * .5 + ln * spread;
      var d = Math.abs(baseY - midY) / (spread * .5), focus = Math.pow(1 - Math.min(d, 1), 1.55);
      var cr = Math.round(150 + 71 * focus), cg = Math.round(26 + 5 * focus), cb = Math.round(34 + 10 * focus);
      var alpha = 0.09 + focus * 0.6;
      ctx.beginPath();
      for (var x = -20; x <= W + 20; x += STEP) {
        var xn = x / W, bow = arch(xn) * archH;
        var wave = Math.sin(xn * 7 + t * 1.1 + l * .42) * (5 + focus * 11) + Math.sin(xn * 17 - t * .7 + l * .9) * 2.6;
        var dx = (x - mouse.x * W) / (W * .22), dy = (baseY - mouse.y * H) / (H * .26), bell = Math.exp(-(dx * dx + dy * dy));
        var y = baseY - bow + wave - bell * 58;
        if (x <= -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(' + cr + ',' + cg + ',' + cb + ',' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 0.7 + focus * 1.5; ctx.stroke();
    }
    ctx.beginPath();
    for (var x2 = -20; x2 <= W + 20; x2 += STEP) { var xn2 = x2 / W, y2 = midY - arch(xn2) * archH + Math.sin(xn2 * 7 + t * 1.1) * 7; if (x2 <= -20) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2); }
    ctx.strokeStyle = 'rgba(221,31,44,0.72)'; ctx.lineWidth = 2.2; ctx.stroke();
    for (var p = 0; p < pts.length; p++) {
      pts[p].off += reduce ? 0 : 0.0016 * (1 + p * .14); if (pts[p].off > 1) pts[p].off -= 1;
      var xn3 = pts[p].off, px = xn3 * W, py = midY - arch(xn3) * archH + Math.sin(xn3 * 7 + t * 1.1) * 7;
      var g = ctx.createRadialGradient(px, py, 0, px, py, 24); g.addColorStop(0, 'rgba(221,31,44,0.6)'); g.addColorStop(1, 'rgba(221,31,44,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 24, 0, 6.283); ctx.fill();
      ctx.fillStyle = '#dd1f2c'; ctx.beginPath(); ctx.arc(px, py, 2.6, 0, 6.283); ctx.fill();
    }
    if (scrim) {
      var sw = Math.min(W * 0.62, 760), sg = ctx.createLinearGradient(0, 0, sw, 0);
      sg.addColorStop(0, 'rgba(243,242,238,0.94)'); sg.addColorStop(.62, 'rgba(243,242,238,0.7)'); sg.addColorStop(1, 'rgba(243,242,238,0)');
      ctx.fillStyle = sg; ctx.fillRect(0, 0, sw, H);
    }
    requestAnimationFrame(frame);
  }
  resize(); frame();
}
function initFields() {
  var hero = document.getElementById('field'); if (hero) fieldAnim(hero, {});
  document.querySelectorAll('.phero__curve canvas').forEach(function (c) { fieldAnim(c, { lines: 30, pts: 4, archH: 120, midY: 0.5, scrim: true }); });
}

/* ---- Staging arch (the live thing) ---- */
function initArch() {
  var svg = document.getElementById('archViz'), g = document.getElementById('archTeeth');
  var range = document.getElementById('archRange'), play = document.getElementById('archPlay');
  var stageEl = document.getElementById('archStage'), moveEl = document.getElementById('archMove');
  if (!svg || !g) return;
  var N = 11, STAGES = 24, aligned = [];
  for (var i = 0; i < N; i++) { var tt = i / (N - 1); aligned.push({ x: 70 + tt * 460, y: 250 - Math.sin(tt * Math.PI) * 150, rot: (tt - .5) * 36 }); }
  var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  var crowded = aligned.map(function (p) { return { x: p.x + (rnd() - .5) * 34, y: p.y + (rnd() - .2) * 46, rot: p.rot + (rnd() - .5) * 70 }; });
  var teeth = [];
  for (var j = 0; j < N; j++) { var r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('class', 'tooth'); r.setAttribute('width', 26); r.setAttribute('height', 34); r.setAttribute('rx', 7); g.appendChild(r); teeth.push(r); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function render(p) {
    for (var k = 0; k < N; k++) { var c = crowded[k], a = aligned[k], x = lerp(c.x, a.x, p), y = lerp(c.y, a.y, p), ro = lerp(c.rot, a.rot, p);
      teeth[k].setAttribute('transform', 'translate(' + (x - 13) + ',' + (y - 17) + ') rotate(' + ro + ',13,17)'); teeth[k].classList.toggle('lit', p > .985); }
    if (stageEl) stageEl.textContent = Math.round(lerp(1, STAGES, p));
    if (moveEl) moveEl.textContent = p < .05 ? 'crowded' : p > .97 ? 'finished' : 'levelling';
  }
  render(0);
  range.addEventListener('input', function () { stop(); render(range.value / 100); });
  var raf = null;
  function animate() { var v = +range.value; v = v >= 100 ? 0 : v + .8; range.value = v; render(v / 100); raf = requestAnimationFrame(animate); }
  function icon(pl) { play.innerHTML = pl ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'; }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; icon(false); } }
  play.addEventListener('click', function () { if (raf) stop(); else { if (+range.value >= 100) range.value = 0; icon(true); animate(); } });
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var seen = false;
    new IntersectionObserver(function (es, ob) { es.forEach(function (e) { if (e.isIntersecting && !seen) { seen = true; icon(true); animate(); setTimeout(stop, 7000); ob.unobserve(e.target); } }); }, { threshold: .45 }).observe(svg);
  } else render(1);
}

/* ---- Map: lines radiating from Beirut ---- */
function initMap() {
  var host = document.getElementById('globeMap'); if (!host || !host.dataset.map) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  fetch(host.dataset.map).then(function (r) { return r.text(); }).then(function (svg) {
    host.innerHTML = svg; var el = host.querySelector('svg'); if (!el) return;
    el.removeAttribute('width'); el.removeAttribute('height');
    host.querySelectorAll('.spg-basemap').forEach(function (n) { n.setAttribute('class', 'g-base'); });
    host.querySelectorAll('.spg-route,.spg-endpoint,.spg-arrive,.spg-pulse').forEach(function (n) { n.remove(); });
    var NS = 'http://www.w3.org/2000/svg', g = el.querySelector('.spg-zoom') || el.querySelector('g') || el;
    function mk(tag, a) { var n = document.createElementNS(NS, tag); for (var k in a) n.setAttribute(k, a[k]); return n; }
    var B = { x: 562, y: 212 };
    var dests = [[290,218],[487,176],[165,248],[363,408],[530,380],[535,472],[635,258],[680,295],[775,320],[810,245],[832,232],[862,442]];
    dests.forEach(function (d, i) {
      var dx = d[0], dy = d[1], mx = (B.x + dx) / 2, my = (B.y + dy) / 2;
      var dist = Math.hypot(dx - B.x, dy - B.y), cx = mx, cy = my - dist * 0.24;
      var dstr = 'M' + B.x + ',' + B.y + ' Q' + cx.toFixed(1) + ',' + cy.toFixed(1) + ' ' + dx + ',' + dy;
      g.appendChild(mk('path', { class: 'g-route', d: dstr, style: 'animation-delay:' + (i * 0.1).toFixed(2) + 's,0s' }));
      var end = mk('circle', { class: 'g-end', cx: dx, cy: dy, r: 2.6 }); end.style.animationDelay = (0.4 + i * 0.1).toFixed(2) + 's'; g.appendChild(end);
      if (!reduce) {
        var p = mk('circle', { class: 'g-pulse', cx: 0, cy: 0, r: 2.8 });
        p.style.offsetPath = 'path("' + dstr + '")'; p.style.animationDelay = (-i * 0.42).toFixed(2) + 's';
        g.appendChild(p);
      }
    });
    g.appendChild(mk('circle', { class: 'g-hub-ring', cx: B.x, cy: B.y, r: 4 }));
    g.appendChild(mk('circle', { class: 'g-hub', cx: B.x, cy: B.y, r: 5.5 }));
    var t = mk('text', { x: B.x, y: B.y - 15, class: 'g-hublabel' }); t.textContent = 'Beirut'; g.appendChild(t);
  }).catch(function () {});
}

/* ---- Magnetic buttons ---- */
function initMagnetic() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer:fine)').matches) return;
  document.querySelectorAll('.btn, .nav__cta').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.22) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3 - 2) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });
}

/* ---- Hero parallax ---- */
function initParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var field = document.getElementById('field'); if (!field) return;
  var on = function () { var y = window.scrollY; if (y < window.innerHeight) field.style.transform = 'translateY(' + (y * 0.18) + 'px)'; };
  window.addEventListener('scroll', on, { passive: true });
}
