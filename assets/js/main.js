/* Vignesh Vijaya Anandan: portfolio interactions
   GSAP + ScrollTrigger + Lenis. Everything degrades: if a library fails to
   load, or the user prefers reduced motion, content is simply shown. */
(function () {
  'use strict';

  var doc = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  /* ---------- theme ---------- */
  var toggle = document.getElementById('themeToggle');
  function applyTheme(t) {
    doc.setAttribute('data-theme', t);
    if (toggle) toggle.checked = t === 'dark';
    try { localStorage.setItem('theme', t); } catch (e) {}
    window.dispatchEvent(new CustomEvent('themechange', { detail: t }));
  }
  if (toggle) {
    toggle.checked = doc.getAttribute('data-theme') === 'dark';
    toggle.addEventListener('change', function () { applyTheme(toggle.checked ? 'dark' : 'light'); });
  }

  /* ---------- small utilities ---------- */
  var toastEl = document.querySelector('.toast');
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2200);
  }

  document.querySelectorAll('.copy-email').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-email');
      var done = function () { toast('Email copied'); };
      if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function () { toast(email); });
      else toast(email);
    });
  });

  var timeEl = document.getElementById('localTime');
  function tick() {
    if (!timeEl) return;
    try {
      timeEl.textContent = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }).format(new Date());
    } catch (e) { timeEl.textContent = ''; }
  }
  tick(); setInterval(tick, 30000);

  /* glow-card cursor position */
  document.querySelectorAll('.glow-card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* split headings into words (keeps <em> styling) */
  function splitWords(el) {
    var nodes = Array.prototype.slice.call(el.childNodes);
    nodes.forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'word';
          var i = document.createElement('span'); i.className = 'word__inner'; i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        splitWords(node);
      }
    });
  }

  /* ---------- no animation path ---------- */
  function showEverything() {
    var loader = document.querySelector('.loader');
    if (loader) loader.remove();
    document.body.classList.add('is-ready');
  }

  if (!hasGsap || reduceMotion) {
    showEverything();
    initNavPlain();
    return;
  }

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: id === '#top' ? 0 : -40 });
      else target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* ---------- nav: hide on scroll down, show on scroll up ---------- */
  var nav = document.querySelector('.nav');
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: function (self) {
      nav.classList.toggle('is-scrolled', self.scroll() > 40);
      nav.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > 600);
    }
  });

  /* ---------- prep split text ---------- */
  document.querySelectorAll('.split').forEach(splitWords);
  gsap.set('.split .word__inner', { yPercent: 110 });
  gsap.set('.hero .line__inner', { yPercent: 110 });
  gsap.set('.hero__eyebrow, .hero__lede, .hero__ctas > *, .nav', { autoAlpha: 0, y: 20 });
  gsap.set('.reveal', { autoAlpha: 0, y: 36 });

  /* ---------- loader → intro ---------- */
  var loader = document.querySelector('.loader');
  var countEl = document.querySelector('.loader__count');
  var counter = { v: 0 };
  var intro = gsap.timeline({ delay: 0.15 });
  intro
    .to(counter, {
      v: 100, duration: 1.1, ease: 'power2.inOut',
      onUpdate: function () { if (countEl) countEl.textContent = Math.round(counter.v); }
    })
    .to(loader, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=0.05')
    .add(function () { if (loader) loader.remove(); if (lenis) lenis.start(); document.body.classList.add('is-ready'); })
    .to('.hero .line__inner', { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09 }, '-=0.35')
    .to('.nav', { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.9')
    .to('.hero__eyebrow, .hero__lede, .hero__ctas > *', { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, '-=0.85');

  /* ---------- scroll reveals ---------- */
  document.querySelectorAll('.split').forEach(function (el) {
    if (el.closest('.hero')) return;
    gsap.to(el.querySelectorAll('.word__inner'), {
      yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.025,
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    onEnter: function (els) { gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, overwrite: true }); }
  });

  /* ---------- hero parallax ---------- */
  gsap.to('.hero__content', { yPercent: 18, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__glow', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---------- work: horizontal pin on desktop ---------- */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', function () {
    var track = document.querySelector('.work__track');
    var pin = document.querySelector('.work__pin');
    if (!track || !pin) return;
    var distance = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    var tween = gsap.to(track, {
      x: function () { return -distance(); }, ease: 'none',
      scrollTrigger: { trigger: pin, start: 'center center', end: function () { return '+=' + distance(); }, pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 }
    });
    track.querySelectorAll('.parallax-art').forEach(function (art) {
      gsap.fromTo(art, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: art.closest('.project'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
    });
  });
  mm.add('(max-width: 899px)', function () {
    document.querySelectorAll('.parallax-art').forEach(function (art) {
      gsap.fromTo(art, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: art, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  /* ambient motion inside covers */
  gsap.to('.wave', { strokeDashoffset: -900, duration: 14, ease: 'none', repeat: -1 });
  gsap.fromTo('.ring', { strokeDashoffset: 502 }, { strokeDashoffset: 140, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: '.cover--track8', start: 'top 80%' } });

  /* ---------- research pipeline draws itself ---------- */
  var edges = document.querySelectorAll('.pipeline .edge');
  edges.forEach(function (p) { var l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });
  gsap.timeline({ scrollTrigger: { trigger: '.pipeline', start: 'top 75%' } })
    .from('.pipeline .node', { autoAlpha: 0, y: 14, duration: 0.6, ease: 'power3.out', stagger: 0.08 })
    .to(edges, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut', stagger: 0.12 }, '-=0.3');

  /* ---------- timeline progress ---------- */
  gsap.to('.timeline__progress', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 70%', scrub: true } });

  /* ---------- magnetic buttons ---------- */
  if (finePointer) {
    document.querySelectorAll('.magnetic').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      var yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      el.addEventListener('pointerleave', function () { xTo(0); yTo(0); });
    });
  }

  /* ---------- cursor ---------- */
  if (finePointer) {
    var cursor = document.querySelector('.cursor');
    var dot = document.querySelector('.cursor__dot');
    var ring = document.querySelector('.cursor__ring');
    var dx = gsap.quickTo(dot, 'x', { duration: 0.1 }), dy = gsap.quickTo(dot, 'y', { duration: 0.1 });
    var rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3.out' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3.out' });
    window.addEventListener('pointermove', function (e) { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); cursor.classList.remove('is-hidden'); });
    document.addEventListener('pointerleave', function () { cursor.classList.add('is-hidden'); });
    document.querySelectorAll('a, button, label, .glow-card').forEach(function (el) {
      el.addEventListener('pointerenter', function () {
        var label = el.getAttribute('data-cursor');
        cursor.classList.add('is-hover');
        if (label) { cursor.classList.add('has-label'); ring.textContent = label; }
      });
      el.addEventListener('pointerleave', function () { cursor.classList.remove('is-hover', 'has-label'); ring.textContent = ''; });
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });

  function initNavPlain() {
    var n = document.querySelector('.nav');
    var last = 0;
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      n.classList.toggle('is-scrolled', y > 40);
      n.classList.toggle('is-hidden', y > last && y > 600);
      last = y;
    }, { passive: true });
  }
})();
