/* Search pop-up. Before typing it shows suggested searches and pieces lit on the floor;
   while typing, live results from catalog.json. "See all" hands the words to the collection page. */
(function () {
  var BASE = window.BASE || '', PIECES = [], root, scrim, input, body, lastFocus, kb = -1, timer;
  var RKEY = 'me.recent', QKEY = 'me.q';
  var SUGGEST = ['Chandeliers', 'Alabaster', 'Crystal', 'Brass', 'Travertine', 'Wall lights', 'Made to order'];
  var LB = { 'new': 'New', show: 'In the showroom', order: 'Made to order', last: 'Last piece' };
  var ICON = '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="7" cy="7" r="5.2"/><path d="M10.8 10.8 15 15"/></svg>';
  var ARR = '<svg aria-hidden="true" width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M0 5h15M11 1l4 4-4 4"/></svg>';
  var X = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M2 2l10 10M12 2 2 12"/></svg>';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function getRecent() { try { var r = JSON.parse(localStorage.getItem(RKEY) || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function addRecent(q) {
    q = q.trim(); if (q.length < 2) return;
    var r = getRecent().filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); }); r.unshift(q);
    try { localStorage.setItem(RKEY, JSON.stringify(r.slice(0, 4))); } catch (e) {}
  }
  function hay(p) { return [p.name, p.cat, p.mat, p.maker, p.collection, p.cat + 's'].join(' ').toLowerCase(); }
  function find(q) {
    var words = q.toLowerCase().replace(/s\b/g, '').split(/\s+/).filter(Boolean);
    return PIECES.filter(function (p) { var h = hay(p); return words.every(function (w) { return h.indexOf(w) > -1; }); })
      .sort(function (a, b) { var A = a.name.toLowerCase().indexOf(words[0]) === 0, B = b.name.toLowerCase().indexOf(words[0]) === 0; return (B ? 1 : 0) - (A ? 1 : 0); });
  }
  function mark(text, q) {
    var t = esc(text); if (!q) return t;
    var w = q.trim().split(/\s+/)[0]; if (!w) return t;
    var i = text.toLowerCase().indexOf(w.toLowerCase()); if (i < 0) return t;
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + w.length)) + '</mark>' + esc(text.slice(i + w.length));
  }
  function card(p, i, q, cls) {
    var href = BASE + (p.href || ('piece.html?p=' + p.slug));
    return '<a class="srp-c rv ' + (cls || '') + '" style="--d:' + i + '" href="' + href + '">'
      + '<span class="srp-t">' + (LB[p.label] ? '<span class="srp-lb">' + LB[p.label] + '</span>' : '') + '<img alt="" loading="lazy" decoding="async" src="' + BASE + esc(p.img) + '"></span>'
      + '<b>' + mark(p.name, q) + '</b><small>' + esc(p.mat) + '</small><em>' + esc(p.price) + '</em></a>';
  }

  function build() {
    scrim = document.createElement('div'); scrim.className = 'srp-scrim';
    root = document.createElement('div');
    root.className = 'srp'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Search the collection');
    root.innerHTML = '<div class="srp-in srp-top"><label class="srp-f">' + ICON
      + '<input class="srp-q" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search" placeholder="Search pieces, materials, rooms" aria-label="Search pieces, materials, rooms" aria-controls="srp-b">'
      + '<button class="srp-clr" type="button" hidden>Clear</button></label>'
      + '<button class="srp-x" type="button" aria-label="Close search">' + X + '</button></div>'
      + '<div class="srp-in srp-b" id="srp-b" aria-live="polite"></div>';
    document.body.appendChild(scrim); document.body.appendChild(root);
    input = root.querySelector('.srp-q'); body = root.querySelector('.srp-b');
    if (window.matchMedia && matchMedia('(max-width: 599px)').matches) input.placeholder = 'Search pieces';
    scrim.addEventListener('click', close);
    root.querySelector('.srp-x').addEventListener('click', close);
    root.querySelector('.srp-clr').addEventListener('click', function () { input.value = ''; draw(true); input.focus(); });
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { draw(true); }, 90); });
    input.addEventListener('keydown', function (e) {
      var cards = body.querySelectorAll('.srp-g .srp-c');
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' && input.selectionStart === input.value.length && kb > -1) {
        if (!cards.length) return; e.preventDefault(); kb = Math.min(cards.length - 1, kb + 1); paintKb(cards);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' && kb > -1) {
        if (kb < 0) return; e.preventDefault(); kb = Math.max(-1, kb - 1); paintKb(cards);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (kb > -1 && cards[kb]) { addRecent(input.value); location.href = cards[kb].href; }
        else if (input.value.trim()) seeAll(input.value);
      }
    });
    body.addEventListener('click', function (e) {
      var c = e.target.closest('.srp-chip');
      if (c) { e.preventDefault(); input.value = c.getAttribute('data-q'); draw(true); input.focus(); return; }
      var a = e.target.closest('.srp-all');
      if (a) { e.preventDefault(); seeAll(input.value); return; }
      if (e.target.closest('.srp-c')) addRecent(input.value);
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = [].filter.call(root.querySelectorAll('input,a[href],button:not([hidden])'), function (x) { return x.offsetParent !== null; });
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }
  function paintKb(cards) {
    [].forEach.call(cards, function (c, i) { c.classList.toggle('kb', i === kb); });
    if (cards[kb]) cards[kb].scrollIntoView({ block: 'nearest' });
  }

  function draw(live) {
    kb = -1;
    var q = input.value.trim(), cls = live ? 'now' : '';
    root.querySelector('.srp-clr').hidden = !q;
    if (!q) {
      var rec = getRecent(), i = 0;
      var feat = PIECES.filter(function (p) { return p.label === 'new' || p.label === 'show'; });
      if (feat.length < 6) feat = feat.concat(PIECES.filter(function (p) { return feat.indexOf(p) < 0; }));
      body.innerHTML = (rec.length ? '<span class="srp-k rv ' + cls + '" style="--d:0">Recent</span><div class="srp-sug">'
          + rec.map(function (r) { return '<button type="button" class="srp-chip rc rv ' + cls + '" style="--d:' + (++i) + '" data-q="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') + '</div>' : '')
        + '<span class="srp-k rv ' + cls + '" style="--d:' + (++i) + '">Try</span><div class="srp-sug">'
        + SUGGEST.map(function (s) { return '<button type="button" class="srp-chip rv ' + cls + '" style="--d:' + (++i) + '" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>'
        + '<div class="srp-hd"><span class="srp-k rv ' + cls + '" style="--d:' + (++i) + '">Lit on our floor now</span><a class="srp-all rv ' + cls + '" style="--d:' + i + '" href="' + BASE + 'collection.html"><span>All pieces</span>' + ARR + '</a></div>'
        + '<div class="srp-g">' + feat.slice(0, 6).map(function (p, j) { return card(p, i + 1 + j, '', cls); }).join('') + '</div>';
      return;
    }
    var r = find(q);
    if (!r.length) {
      body.innerHTML = '<div class="srp-none rv now"><b>Nothing for "' + esc(q) + '" yet.</b><p>Try a material such as alabaster or crystal, or ask us on WhatsApp; the floor holds more than the site.</p></div>'
        + '<span class="srp-k rv now" style="--d:2">Try</span><div class="srp-sug">' + SUGGEST.map(function (s, j) { return '<button type="button" class="srp-chip rv now" style="--d:' + (j + 3) + '" data-q="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>';
      return;
    }
    body.innerHTML = '<div class="srp-hd"><span class="srp-k">' + r.length + (r.length === 1 ? ' piece' : ' pieces') + '</span>'
      + '<a class="srp-all" href="' + BASE + 'collection.html"><span>See all results</span>' + ARR + '</a></div>'
      + '<div class="srp-g res">' + r.slice(0, 12).map(function (p, j) { return card(p, j, q, 'now'); }).join('') + '</div>';
  }

  function seeAll(q) {
    q = (q || '').trim(); addRecent(q);
    try { if (q) sessionStorage.setItem(QKEY, q); } catch (e) {}
    var page = location.pathname.split('/').pop() || 'index.html';
    if (page === 'collection.html') { close(); handOver(); } else location.href = BASE + 'collection.html';
  }
  /* on the collection page, a query passed from the pop-up fills the page's own search */
  function handOver() {
    var q; try { q = sessionStorage.getItem(QKEY); sessionStorage.removeItem(QKEY); } catch (e) {}
    if (!q) return;
    var tries = 0;
    (function go() {
      var f = [].filter.call(document.querySelectorAll('#sh-q, .fs input[type=search], .ph input[type=search]'), function (x) { return x.offsetParent !== null; })[0] || document.getElementById('sh-q');
      if (!f || !document.querySelector('.d3-cw, .ph .pc')) { if (++tries < 40) setTimeout(go, 100); return; }
      f.value = q; f.dispatchEvent(new Event('input', { bubbles: true }));
      var g = document.querySelector('.d3 .d3-grid'); var y = (g && g.offsetParent ? g : f).getBoundingClientRect().top + scrollY - 160;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    })();
  }

  function open(from) {
    if (!root) build();
    lastFocus = from || document.activeElement;
    input.value = '';
    draw(false);
    void root.offsetWidth;
    document.documentElement.classList.add('srp-open');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { input.focus({ preventScroll: true }); }, 80);
  }
  function close() {
    if (!document.documentElement.classList.contains('srp-open')) return;
    document.documentElement.classList.remove('srp-open');
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.nv-si, .ph .bar .ic[aria-label*="Search"], [data-open-search]');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    open(b);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
    var t = e.target; if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable) return;
    if (e.key === '/' && !e.metaKey && !e.ctrlKey) { e.preventDefault(); open(); }
  });

  fetch(BASE + 'catalog.json').then(function (r) { return r.json(); }).then(function (d) {
    PIECES = d.pieces || [];
    if (root && document.documentElement.classList.contains('srp-open')) draw(false);
    handOver();
  }).catch(function () {});
})();
