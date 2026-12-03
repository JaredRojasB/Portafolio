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
    lastTab = null;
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

  /* ---------- Menu: pill opens into a glass card ---------- */
  var menu = $('menu'), menuBtn = $('menuBtn'), veil = $('menuVeil'), menuLinks = $('menuLinks');
  var capN = $('capN'), capT = $('capT'), mLinks = menuLinks.querySelectorAll('a');
  var closing = null;
  function caption(a) {
    var src = document.querySelector('[data-cap-src="' + a.getAttribute('data-cap') + '"]');
    capN.textContent = a.getAttribute('data-n') + ' / 0' + mLinks.length;
    capT.textContent = src ? src.textContent : '';
  }
  function currentLink() {
    var cur = null;
    mLinks.forEach(function (a) { if (a.getAttribute('aria-current') === 'true') cur = a; });
    return cur || mLinks[0];
  }
  function openMenu(open) {
    clearTimeout(closing);
    if (open) {
      menu.hidden = false; veil.hidden = false;
      menu.classList.remove('is-closing'); menu.classList.add('is-open'); veil.classList.add('is-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      caption(currentLink());
      var f = currentLink(); if (f) f.focus({ preventScroll: true });
    } else {
      if (menu.hidden) return;
      menu.classList.remove('is-open'); menu.classList.add('is-closing');
      menuBtn.setAttribute('aria-expanded', 'false');
      closing = setTimeout(function () { menu.hidden = true; veil.hidden = true; menu.classList.remove('is-closing'); veil.classList.remove('is-open'); }, reduce ? 0 : 260);
    }
  }
  menuBtn.addEventListener('click', function () { openMenu(menu.hidden); });
  $('menuClose').addEventListener('click', function () { openMenu(false); menuBtn.focus(); });
  veil.addEventListener('click', function () { openMenu(false); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"]')) openMenu(false); });
  mLinks.forEach(function (a) {
    function hot() { menuLinks.classList.add('dim'); mLinks.forEach(function (x) { x.classList.toggle('hot', x === a); }); caption(a); }
    a.addEventListener('mouseenter', hot); a.addEventListener('focus', hot);
  });
  menuLinks.addEventListener('mouseleave', function () { menuLinks.classList.remove('dim'); mLinks.forEach(function (x) { x.classList.remove('hot'); }); caption(currentLink()); });
  document.addEventListener('keydown', function (e) {
    if (menu.hidden) return;
    if (e.key === 'Escape') { openMenu(false); menuBtn.focus(); }
    if (e.key === 'Tab') { /* keep focus inside the card */
      var f = menu.querySelectorAll('a,button'), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Section tabs + lamp ---------- */
  var tabs = $('tabs'), lamp = $('lamp'), tabLinks = tabs.querySelectorAll('a');
  var spy = ['top', 'statement', 'do', 'about', 'experience', 'work', 'services', 'skills', 'education', 'contact'];
  var tabFor = { statement: 'top', top: 'top', about: 'about', do: 'do', experience: 'about', work: 'work', services: 'work', skills: 'work', education: 'work', contact: 'contact' };
  var menuFor = { statement: '#top', top: '#top', about: '#about', do: '#do', experience: '#experience', work: '#work', services: '#work', skills: '#work', education: '#work', contact: '#contact' };
  var lastTab = null;
  function placeLamp(a) {
    var tr = tabs.getBoundingClientRect(), r = a.getBoundingClientRect();
    lamp.style.width = r.width + 'px';
    lamp.style.setProperty('--x', (r.left - tr.left) + 'px');
    lamp.classList.add('ready');
  }
  function activeSection() {
    var mid = window.innerHeight * 0.35, cur = 'top', best = -Infinity;
    spy.forEach(function (id) { var el = $(id); if (!el) return; var t = el.getBoundingClientRect().top; if (t <= mid && t > best) { best = t; cur = id; } });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = 'contact';
    return cur;
  }
  function syncTabs() {
    var sec = activeSection(), t = tabFor[sec];
    if (sec === lastTab) return;
    lastTab = sec;
    tabLinks.forEach(function (a) {
      var on = a.getAttribute('data-tab') === t;
      if (on) { a.setAttribute('aria-current', 'true'); placeLamp(a); } else a.removeAttribute('aria-current');
    });
    mLinks.forEach(function (a) { if (a.getAttribute('href') === menuFor[sec]) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }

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
    /* on phones the tabs sit at the bottom, so they read the section under them */
    var tabsDark = onDark;
    if (window.innerWidth <= 860) {
      var yb = window.innerHeight - 40; tabsDark = false;
      darks.forEach(function (d) { var r = d.getBoundingClientRect(); if (r.top < yb && r.bottom > yb) tabsDark = true; });
    }
    tabs.classList.toggle('is-dark', tabsDark);
    syncTabs();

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
    lastTab = null;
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
