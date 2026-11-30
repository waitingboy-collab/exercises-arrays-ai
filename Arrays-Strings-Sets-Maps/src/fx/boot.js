/* Runs in <head> before first paint: applies the saved language, variant and pen
   state so the page never flashes in the wrong theme. Page default variant comes
   from <html data-fx-default="…">. */
(function () {
  'use strict';
  var html = document.documentElement;
  function get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }
  var VARIANTS = { blueprint: 1, liquid: 1, icons: 1 };
  var lang = get('rado-lang');
  html.lang = lang === 'en' ? 'en' : 'bg';
  var fx = get('rado-fx');
  html.setAttribute('data-fx', VARIANTS[fx] ? fx : (html.getAttribute('data-fx-default') || 'blueprint'));
  html.setAttribute('data-pen', get('rado-pen') === 'off' ? 'off' : 'on');
  html.classList.add('js');
})();
