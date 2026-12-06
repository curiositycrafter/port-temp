/* Vignesh Vijaya Anandan: portfolio
   token field background · token-streamed intro · work previews · fusion demo */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var css = function (v) { return getComputedStyle(root).getPropertyValue(v).trim(); };

  /* ---------- theme ---------- */
  var tg = document.getElementById('themeToggle');
  tg.checked = root.dataset.theme === 'dark';
  tg.addEventListener('change', function () {
    var t = tg.checked ? 'dark' : 'light';
    root.dataset.theme = t;
    try { localStorage.setItem('theme', t); } catch (e) {}
    field.recolor();
  });

  /* ---------- clock + nav ---------- */
  var clock = document.getElementById('clock');
  function tick() { try { clock.textContent = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date()); } catch (e) {} }
  tick(); setInterval(tick, 20000);
  var nav = document.querySelector('.nav');
  addEventListener('scroll', function () { nav.classList.toggle('is-scrolled', scrollY > 30); }, { passive: true });

  /* ---------- copy email ---------- */
  var toast = document.querySelector('.toast');
  document.querySelector('.copy').addEventListener('click', function (e) {
    var m = e.currentTarget.dataset.email;
    (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(function () { toast.textContent = 'email copied'; }, function () { toast.textContent = m; })
      .then(function () { toast.classList.add('is-on'); setTimeout(function () { toast.classList.remove('is-on'); }, 1800); });
  });

  /* ---------- token field (canvas 2D) ---------- */
  var field = (function () {
    var c = document.querySelector('.field'), ctx = c.getContext('2d');
    var CH = '01{}[]<>/\\=+-*#$%&?:;abcdefxyz', cell = 18, cols, rows, grid, dpr = Math.min(devicePixelRatio || 1, 2);
    var mx = -999, my = -999, fg, accent, t0 = performance.now();
    function recolor() { fg = css('--fg'); accent = css('--accent'); }
    function size() {
      c.width = innerWidth * dpr; c.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = '400 11px "Geist Mono", monospace'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      cols = Math.ceil(innerWidth / cell); rows = Math.ceil(innerHeight / cell);
      grid = new Array(cols * rows);
      for (var i = 0; i < grid.length; i++) grid[i] = { ch: CH[(Math.random() * CH.length) | 0], heat: 0 };
    }
    function draw(now) {
      var t = (now - t0) / 1000;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var g = grid[y * cols + x], px = x * cell + cell / 2, py = y * cell + cell / 2;
        // slow travelling wave of "attention"
        var wave = Math.sin(x * 0.18 + t * 0.6) * Math.cos(y * 0.22 - t * 0.4);
        var base = wave > 0.72 ? (wave - 0.72) * 0.55 : 0;
        var dx = px - mx, dy = py - my, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 130) { g.heat = Math.max(g.heat, 1 - d / 130); if (Math.random() < 0.25) g.ch = CH[(Math.random() * CH.length) | 0]; }
        g.heat *= 0.94;
        var a = 0.045 + base + g.heat * 0.6;
        if (a < 0.05 && Math.random() > 0.002) { ctx.globalAlpha = 0.045; } else { ctx.globalAlpha = Math.min(a, 0.75); }
        if (Math.random() < 0.0015) g.ch = CH[(Math.random() * CH.length) | 0];
        ctx.fillStyle = g.heat > 0.25 ? accent : fg;
        ctx.fillText(g.ch, px, py);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }
    recolor(); size();
    addEventListener('resize', size);
    addEventListener('pointermove', function (e) { mx = e.clientX; my = e.clientY; });
    document.addEventListener('pointerleave', function () { mx = my = -999; });
    requestAnimationFrame(draw);
    return { recolor: recolor };
  })();

  /* ---------- token-streamed intro ---------- */
  var stream = document.querySelector('[data-stream]');
  var tps = document.getElementById('tps'), status = document.getElementById('status');
  function runStream() {
    var parts = Array.prototype.slice.call(stream.querySelectorAll('[data-t]'));
    var tokens = [];
    parts.forEach(function (p) {
      var words = p.textContent.split(/(\s+)/).filter(Boolean);
      p.textContent = '';
      words.forEach(function (w) { tokens.push({ el: p, w: w }); });
    });
    stream.classList.add('is-streaming');
    var i = 0, start = performance.now();
    (function next() {
      if (i >= tokens.length) { stream.classList.remove('is-streaming'); status.textContent = 'done'; return; }
      tokens[i].el.textContent += tokens[i].w; i++;
      tps.textContent = Math.round((i / 2) / ((performance.now() - start) / 1000 + 0.001));
      setTimeout(next, 28 + Math.random() * 70);
    })();
  }

  /* ---------- work preview following cursor ---------- */
  var covers = {
    ai: '<svg viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M0 130 C40 60 80 200 120 130 S200 60 240 130 S320 200 400 130"/><path opacity=".5" d="M0 150 C50 100 90 210 140 150 S230 90 270 150 S350 210 400 150"/><circle cx="200" cy="130" r="56" opacity=".5"/></svg>',
    track8: '<svg viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="200" cy="130" r="80" stroke-width="10" opacity=".2"/><circle cx="200" cy="130" r="80" stroke-width="10" stroke-dasharray="502" stroke-dashoffset="140" transform="rotate(-90 200 130)"/><text x="200" y="142" text-anchor="middle" fill="currentColor" stroke="none" font-family="Geist" font-size="32" font-weight="600">6h 12m</text></svg>',
    spendo: '<svg viewBox="0 0 400 260" fill="currentColor"><rect x="80" y="150" width="34" height="60" rx="6" opacity=".35"/><rect x="128" y="118" width="34" height="92" rx="6" opacity=".5"/><rect x="176" y="80" width="34" height="130" rx="6" opacity=".7"/><rect x="224" y="104" width="34" height="106" rx="6" opacity=".55"/><rect x="272" y="60" width="34" height="150" rx="6"/></svg>',
    vr: '<svg viewBox="0 0 400 260" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M200 60 L250 88 L200 116 L150 88 Z" fill="currentColor" fill-opacity=".25"/><path d="M150 88 L150 144 L200 172 L200 116 Z"/><path d="M250 88 L250 144 L200 172 L200 116 Z" fill="currentColor" fill-opacity=".35"/></svg>'
  };
  var pv = document.querySelector('.preview'), card = pv.querySelector('.preview__card');
  var hasGsap = typeof window.gsap !== 'undefined';
  if (fine && hasGsap) {
    var px = gsap.quickTo(pv, 'x', { duration: .5, ease: 'power3' }), py = gsap.quickTo(pv, 'y', { duration: .5, ease: 'power3' });
    gsap.set(pv, { xPercent: -50, yPercent: -50 });
    addEventListener('pointermove', function (e) { px(e.clientX + 170); py(e.clientY); });
    document.querySelectorAll('.row').forEach(function (r) {
      r.addEventListener('pointerenter', function () {
        card.innerHTML = '<div class="cv cv--' + r.dataset.cover + '">' + covers[r.dataset.cover] + '</div>';
        gsap.to(pv, { opacity: 1, scale: 1, duration: .45, ease: 'power3.out' });
      });
      r.addEventListener('pointerleave', function () { gsap.to(pv, { opacity: 0, scale: .6, duration: .35, ease: 'power3.in' }); });
    });
  }

  /* ---------- fusion demo (confidence-weighted late fusion) ---------- */
  var EMO = ['happy', 'neutral', 'sad', 'angry'];
  var PRED = { audio: [0.08, 0.17, 0.65, 0.10], text: [0.20, 0.62, 0.12, 0.06], video: [0.70, 0.18, 0.07, 0.05] };
  var bars = document.getElementById('bars'), fusedEl = document.getElementById('fused');
  bars.innerHTML = EMO.map(function (e) { return '<div class="bar" data-e="' + e + '"><span>' + e + '</span><span class="bar__track"><span class="bar__fill"></span></span><span class="v">0</span></div>'; }).join('');
  var inputs = document.querySelectorAll('.demo input');
  function fuse() {
    var conf = {}, sum = 0;
    inputs.forEach(function (i) { var v = i.value / 100; conf[i.dataset.m] = v; sum += v; i.nextElementSibling.textContent = v.toFixed(2); });
    var out = EMO.map(function (_, k) { var s = 0; for (var m in PRED) s += (sum ? conf[m] / sum : 1 / 3) * PRED[m][k]; return s; });
    var top = out.indexOf(Math.max.apply(null, out));
    bars.querySelectorAll('.bar').forEach(function (b, k) {
      b.classList.toggle('is-top', k === top);
      b.querySelector('.bar__fill').style.width = (out[k] * 100).toFixed(0) + '%';
      b.querySelector('.v').textContent = out[k].toFixed(2);
    });
    fusedEl.textContent = EMO[top];
  }
  inputs.forEach(function (i) { i.addEventListener('input', fuse); });
  fuse();

  /* ---------- motion ---------- */
  /* gentle effects (field, typing) always run; big scroll motion respects reduced-motion */
  if (!hasGsap || reduce) { runStream(); return; }
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis) {
    var lenis = new Lenis({ duration: 1.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) { var el = document.querySelector(a.getAttribute('href')); if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -20 }); } });
    });
  }
  gsap.timeline()
    .from('.mask > span', { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .08, delay: .1 })
    .from('.meta > *, .readout', { autoAlpha: 0, y: 10, duration: .7, stagger: .05, ease: 'power3.out' }, '-=.8')
    .add(runStream, '-=.4');
  gsap.utils.toArray('.head, .row, .research > *, .xp li, .contact__lead, .contact__row, .socials').forEach(function (el) {
    gsap.from(el, { autoAlpha: 0, y: 28, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.fromTo('.footer__name', { xPercent: 8 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
})();
