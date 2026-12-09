/* =========================================================
   PARLANO DI NOI (press)
   Reads content/press.json (edited via /admin) and renders up
   to 3 cards. The grid adapts to the count via data-count:
   1 = one wide centred card, 2 = two columns, 3 = three.
   ========================================================= */
(function () {
  'use strict';
  var section = document.getElementById('press');
  var grid = document.getElementById('pressGrid');
  if (!section || !grid) return;

  var MAX = 3;
  var MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno',
    'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Accepts "2026-12" or "2026-12-09"; anything else is shown as typed.
  function formatDate(d) {
    var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(d || '');
    if (!m) return d || '';
    var month = MONTHS[parseInt(m[2], 10) - 1] || '';
    return (m[3] ? parseInt(m[3], 10) + ' ' : '') + month + ' ' + m[1];
  }

  function safeUrl(u) {
    return /^https?:\/\//i.test(u || '') ? u : '';
  }

  function cardHtml(p) {
    var url = safeUrl(p.url);
    var tag = url ? 'a' : 'div';
    var attrs = url ? ' href="' + esc(url) + '" target="_blank" rel="noopener"' : '';
    var media = p.image
      ? '<img src="' + esc(p.image) + '" alt="' + esc(p.image_alt || ("Enza in cucina, foto dall'articolo di " + p.outlet)) + '" loading="lazy">'
      : '<span class="press-card-masthead" aria-hidden="true">' + esc(p.outlet) + '</span>';
    var date = formatDate(p.date);
    return '<li class="press-item"><' + tag + ' class="press-card"' + attrs + '>' +
      '<div class="press-card-media">' + media + '</div>' +
      '<div class="press-card-body">' +
        '<p class="press-card-outlet">' + esc(p.outlet) +
          (date ? ' <span class="press-card-date">· ' + esc(date) + '</span>' : '') + '</p>' +
        '<h3>' + esc(p.title) + '</h3>' +
        (p.excerpt ? '<p class="press-card-excerpt">' + esc(p.excerpt) + '</p>' : '') +
        (url ? '<span class="press-card-cta">Leggi l\'articolo →</span>' : '') +
      '</div>' +
    '</' + tag + '></li>';
  }

  fetch('content/press.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .catch(function () { return null; })
    .then(function (data) {
      var list = ((data && data.press) || []).filter(function (p) {
        return p && !p.hidden && p.title && p.outlet;
      }).slice(0, MAX);
      if (!list.length) { section.hidden = true; return; }
      grid.setAttribute('data-count', String(list.length));
      grid.innerHTML = list.map(cardHtml).join('');
      section.hidden = false;
    });
})();
