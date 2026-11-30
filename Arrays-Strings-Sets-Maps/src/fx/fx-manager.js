/* ---------- RadoFX manager ----------
   • Owns the variant lifecycle: exactly one WebGL context at a time.
     Switch = old canvas fades out (220ms) → unmount (rAF cancelled, listeners
     aborted, context lost, canvas removed) → new variant mounts and fades in (400ms).
   • html[data-fx] re-skins the UI through CSS tokens; choice saved as "rado-fx".
   • Segmented control (radiogroup + arrow keys), red-pen switch, BG/EN toggle,
     mobile bottom-sheet menu, hero text reveal, small i18n helper for app scripts. */
(function () {
  'use strict';
  var FX = window.RadoFX = window.RadoFX || { variants: {}, glCount: 0, register: function (n, v) { this.variants[n] = v; } };
  var html = document.documentElement, body = document.body;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NAMES = ['blueprint', 'liquid', 'icons'];

  function store(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
  function emit(name, detail) { window.dispatchEvent(new CustomEvent(name, { detail: detail })); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ================= i18n ================= */
  FX.lang = function () { return html.lang === 'en' ? 'en' : 'bg'; };
  FX.t = function (bg, en) { return FX.lang() === 'en' ? en : bg; };
  function applyI18n(root) {
    var en = FX.lang() === 'en';
    $$('[data-i18n]', root).forEach(function (el) {
      el.getAttribute('data-i18n').split(';').forEach(function (pair) {
        var i = pair.indexOf(':'); if (i < 0) return;
        var attr = pair.slice(0, i).trim(), vals = pair.slice(i + 1).split('|');
        el.setAttribute(attr, (en ? vals[1] : vals[0]) || vals[0]);
      });
    });
    var title = html.getAttribute(en ? 'data-title-en' : 'data-title-bg');
    if (title) document.title = title;
  }
  FX.applyI18n = applyI18n;
  function setLang(l, save) {
    html.lang = l === 'en' ? 'en' : 'bg';
    if (save) store('rado-lang', html.lang);
    applyI18n();
    emit('radolang', { lang: html.lang });
  }

  /* ================= variant lifecycle ================= */
  var active = null;        // { name, impl, cv }
  var leaving = null;       // variant fading out, still holds its context
  var token = 0;
  function log(what) {
    if (window.console && console.info) console.info('[RadoFX] ' + what + ' · live WebGL contexts: ' + FX.glCount);
  }
  function killLeaving() {
    if (!leaving) return;
    var l = leaving; leaving = null;
    l.impl.unmount(); log('unmounted ' + l.name);
  }
  function mountVariant(name) {
    var impl = FX.variants[name]; if (!impl) return;
    var cv = null;
    try { cv = impl.mount(); } catch (err) { console.warn('[RadoFX] mount failed', err); }
    if (!cv) { log(name + ' unavailable (CSS fallback)'); return; }
    active = { name: name, impl: impl, cv: cv };
    log('mounted ' + name);
    if (reduce) { cv.classList.add('is-in'); return; }
    void cv.offsetWidth;                                   // commit opacity 0 before fading in
    requestAnimationFrame(function () { cv.classList.add('is-in'); });
  }
  function setVariant(name, opts) {
    opts = opts || {};
    if (NAMES.indexOf(name) < 0) name = 'blueprint';
    var my = ++token;
    html.setAttribute('data-fx', name);
    if (opts.save) store('rado-fx', name);
    syncSeg();
    emit('radofx', { name: name });
    if (active && active.name === name) return;
    killLeaving();                                         // a fade still in progress is cut short: never 2 contexts
    var prev = active; active = null;
    if (!prev) { mountVariant(name); return; }
    if (reduce || opts.instant) { prev.impl.unmount(); log('unmounted ' + prev.name); mountVariant(name); return; }
    leaving = prev;
    prev.cv.classList.remove('is-in'); prev.cv.classList.add('is-out');
    setTimeout(function () {
      if (leaving === prev) killLeaving();
      if (my === token && !active) mountVariant(name);
    }, 230);
  }
  FX.set = function (name) { setVariant(name, { save: true }); };
  FX.current = function () { return html.getAttribute('data-fx'); };
  FX.stats = function () { return { variant: FX.current(), mounted: active && active.name, contexts: FX.glCount, canvases: document.querySelectorAll('canvas.fx-canvas').length }; };
  FX.css = function (prop) { return getComputedStyle(html).getPropertyValue(prop).trim(); };

  /* ================= segmented control ================= */
  var seg = document.querySelector('.seg');
  var segBtns = seg ? $$('[role="radio"]', seg) : [];
  function syncSeg() {
    var cur = html.getAttribute('data-fx');
    segBtns.forEach(function (b) {
      var on = b.getAttribute('data-fx-set') === cur;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
  }
  segBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { FX.set(b.getAttribute('data-fx-set')); });
    b.addEventListener('keydown', function (e) {
      var k = e.key, n = segBtns.length, j = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % n;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + n) % n;
      else if (k === 'Home') j = 0;
      else if (k === 'End') j = n - 1;
      if (j < 0) return;
      e.preventDefault();
      segBtns[j].focus();
      FX.set(segBtns[j].getAttribute('data-fx-set'));      // radio: selection follows focus
    });
  });

  /* ================= red pen ================= */
  var penBtn = document.querySelector('.pen-switch');
  function setPen(on, save) {
    html.setAttribute('data-pen', on ? 'on' : 'off');
    body.classList.toggle('pen-off', !on);                 // blueprint shader watches body.pen-off
    if (penBtn) penBtn.setAttribute('aria-checked', on ? 'true' : 'false');
    if (save) store('rado-pen', on ? 'on' : 'off');
  }
  if (penBtn) penBtn.addEventListener('click', function () { setPen(html.getAttribute('data-pen') !== 'on', true); });

  /* ================= language ================= */
  var langBtn = document.querySelector('.lang-btn');
  if (langBtn) langBtn.addEventListener('click', function () { setLang(FX.lang() === 'bg' ? 'en' : 'bg', true); });

  /* ================= nav + mobile sheet ================= */
  var page = body.getAttribute('data-page');
  $$('.nav a').forEach(function (a) { if (a.getAttribute('data-page') === page) a.setAttribute('aria-current', 'page'); });

  var menuBtn = document.querySelector('.menu-btn'), panel = document.getElementById('menu-panel'), scrim = document.querySelector('.sheet-scrim');
  var sheetMQ = window.matchMedia('(max-width: 1180px)');
  function sheetOpen() { return panel && panel.classList.contains('open'); }
  function focusables() { return $$('a[href],button:not([disabled]),input,[tabindex="0"]', panel).filter(function (el) { return el.offsetParent !== null; }); }
  function openSheet() {
    panel.classList.add('open'); menuBtn.setAttribute('aria-expanded', 'true'); html.classList.add('sheet-open');
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    scrim.hidden = false; requestAnimationFrame(function () { scrim.classList.add('show'); });
    var f = focusables()[0]; if (f) setTimeout(function () { f.focus(); }, 60);
  }
  function closeSheet(returnFocus) {
    if (!sheetOpen()) return;
    panel.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false');
    if (!document.querySelector('.side.expanded')) html.classList.remove('sheet-open');
    panel.removeAttribute('role'); panel.removeAttribute('aria-modal');
    scrim.classList.remove('show'); setTimeout(function () { if (!sheetOpen()) scrim.hidden = true; }, 300);
    if (returnFocus) menuBtn.focus();
  }
  if (menuBtn && panel && scrim) {
    menuBtn.addEventListener('click', function () { sheetOpen() ? closeSheet(true) : openSheet(); });
    scrim.addEventListener('click', function () { closeSheet(true); });
    document.addEventListener('keydown', function (e) {
      if (!sheetOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(true); return; }
      if (e.key !== 'Tab') return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    $$('.nav a', panel).forEach(function (a) { a.addEventListener('click', function () { closeSheet(false); }); });
    var onMQ = function () { if (!sheetMQ.matches) closeSheet(false); };
    if (sheetMQ.addEventListener) sheetMQ.addEventListener('change', onMQ); else sheetMQ.addListener(onMQ);
  }

  /* ================= text reveal ================= */
  function reveal(el) {
    var i = 0;
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span'), inner = document.createElement('span');
            w.className = 'rw'; inner.textContent = part; inner.style.setProperty('--i', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          if (child.hasAttribute('lang')) { var keep = i; i = 0; walk(child); i = keep; }   // each language starts at 0
          else walk(child);
        }
      });
    }
    walk(el);
  }
  if (!reduce) $$('[data-reveal]').forEach(reveal);

  /* ================= boot ================= */
  setPen(html.getAttribute('data-pen') !== 'off', false);
  applyI18n();
  setVariant(html.getAttribute('data-fx') || html.getAttribute('data-fx-default') || 'blueprint', { instant: true });
})();
