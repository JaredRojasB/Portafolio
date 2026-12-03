(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(id) { return document.getElementById(id); }

  /* ---------- Language ---------- */
  var LANG_KEY = 'portfolio.lang';
  var ES = window.PORTFOLIO_ES || {};
  var nodes = document.querySelectorAll('[data-i18n],[data-i18n-html]');
  var original = [];
  nodes.forEach(function (n) { original.push(n.hasAttribute('data-i18n-html') ? n.innerHTML : n.textContent); });
  var metaDesc = document.querySelector('meta[name="description"]');
  var origDesc = metaDesc ? metaDesc.getAttribute('content') : '';

  function setLang(lang) {
    nodes.forEach(function (n, i) {
      var htmlKey = n.getAttribute('data-i18n-html');
      var key = htmlKey || n.getAttribute('data-i18n');
      var val = lang === 'es' && ES[key] ? ES[key] : original[i];
      if (htmlKey) n.innerHTML = val; /* trusted static strings only */
      else n.textContent = val;
    });
    document.documentElement.lang = lang;
    if (metaDesc) metaDesc.setAttribute('content', lang === 'es' && window.PORTFOLIO_META_ES ? window.PORTFOLIO_META_ES.description : origDesc);
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false'); });
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
    splitStatement();
    onScroll();
  }

  /* ---------- Statement: split into words (text only, no HTML) ---------- */
  var stText = $('stText'), words = [];
  function splitStatement() {
    if (!stText) return;
    var text = stText.textContent, first = text.indexOf('.') + 1;
    while (stText.firstChild) stText.removeChild(stText.firstChild);
    words = [];
    var pos = 0;
    text.split(/(\s+)/).forEach(function (part) {
      if (/^\s+$/.test(part) || !part) { stText.appendChild(document.createTextNode(part)); pos += part.length; return; }
      var w = document.createElement('span');
      w.className = 'w' + (pos >= first ? ' blue' : '');
      w.textContent = part;
      stText.appendChild(w); words.push(w); pos += part.length;
    });
  }

  /* ---------- Menu ---------- */
  var menu = $('menu'), menuBtn = $('menuBtn');
  function openMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) { var f = menu.querySelector('a'); if (f) f.focus(); }
  }
  menuBtn.addEventListener('click', function () { openMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) openMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { openMenu(false); menuBtn.focus(); } });

  /* ---------- Scroll-driven pieces (one rAF-throttled handler) ---------- */
  var nav = $('nav');
  var darks = document.querySelectorAll('.statement,.do,.tools,.contact,.footer');
  var statement = document.querySelector('.statement');
  var tools = document.querySelector('.tools'), tracks = document.querySelectorAll('.m-track');
  var doSec = $('do'), chapters = document.querySelectorAll('.chapter'), doNow = $('doNow');
  function progress(sec) {
    var r = sec.getBoundingClientRect(), span = sec.offsetHeight - window.innerHeight;
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
  }
  function pinned() { return window.innerWidth > 860 && !reduce; }
  var ticking = false;
  function update() {
    ticking = false;
    /* nav brand gets a plate over dark sections */
    var onDark = false;
    darks.forEach(function (d) { var r = d.getBoundingClientRect(); if (r.top < 60 && r.bottom > 30) onDark = true; });
    nav.classList.toggle('on-dark', onDark);

    /* tool names glide sideways with the scroll, in opposite directions */
    if (tools && !reduce) {
      var r = tools.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        var t = (window.innerHeight - r.top) / (window.innerHeight + r.height);
        tracks.forEach(function (tr, i) { tr.style.transform = 'translateX(' + ((i ? -40 : -10) + (i ? 30 : -30) * t) + '%)'; });
      }
    }
    if (!pinned()) return;
    /* statement words */
    if (statement && words.length) {
      var p = progress(statement), lit = Math.round(p * 1.15 * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < lit); });
    }
    /* chapters turning in 3D */
    if (doSec && chapters.length) {
      var q = progress(doSec) * (chapters.length - 1);
      chapters.forEach(function (c, i) {
        var o = i - q, t;
        if (o >= 0) { /* waiting below, then sliding up over the previous card */
          t = 'translateY(' + (Math.min(o, 1.2) * 105) + '%)';
          c.style.opacity = o > 1.1 ? '0' : '1';
          c.style.filter = '';
        } else { /* already read: steps back and tilts away */
          var a = Math.min(-o, 3);
          t = 'translateY(' + (-a * 5) + '%) scale(' + (1 - a * 0.07) + ') rotateX(' + (a * 9) + 'deg)';
          c.style.opacity = String(Math.max(0, 1 - a * 0.55));
          c.style.filter = 'brightness(' + (1 - a * 0.35) + ')';
        }
        c.style.transform = t;
        c.style.zIndex = String(10 + i);
        c.style.pointerEvents = Math.abs(o) < 0.5 ? 'auto' : 'none';
      });
      if (doNow) doNow.textContent = '0' + (Math.round(q) + 1);
    }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    if (!pinned()) chapters.forEach(function (c) { c.style.transform = ''; c.style.opacity = ''; c.style.zIndex = ''; c.style.pointerEvents = ''; c.style.filter = ''; });
    onScroll();
  });

  /* ---------- Work preview ---------- */
  var pv = $('pvImg'), projects = document.querySelectorAll('.project');
  function show(p) {
    projects.forEach(function (x) { x.classList.toggle('is-on', x === p); });
    var src = p.getAttribute('data-shot');
    if (!pv || !src || pv.getAttribute('src') === src) return;
    pv.classList.add('swap');
    setTimeout(function () { pv.setAttribute('src', src); pv.classList.remove('swap'); }, reduce ? 0 : 160);
  }
  projects.forEach(function (p) {
    p.addEventListener('mouseenter', function () { show(p); });
    p.addEventListener('focusin', function () { show(p); });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting && !e.target.classList.contains('hidden')) show(e.target); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    projects.forEach(function (p) { io.observe(p); });
  }

  /* ---------- Project filters ---------- */
  var chips = document.querySelectorAll('.chip');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.getAttribute('data-filter');
      chips.forEach(function (c) { c.classList.toggle('active', c === chip); c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
      projects.forEach(function (p) {
        var uses = (p.getAttribute('data-use') || '').split(' ');
        p.classList.toggle('hidden', f !== 'all' && uses.indexOf(f) === -1);
      });
    });
  });

  var saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (e) { /* ignore */ }
  setLang(saved === 'es' || saved === 'en' ? saved : ((navigator.language || 'en').toLowerCase().indexOf('es') === 0 ? 'es' : 'en'));
  document.querySelectorAll('.lang button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); }); });

  var y = $('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
