/* Saved pieces drawer. The list itself is still kept by site.js (localStorage "maison-eclat.saved");
   this only shows it. Remove buttons carry the site's own save-button class, so site.js does the removing. */
(function () {
  var KEY = 'maison-eclat.saved', BASE = window.BASE || '', WA = 'https://wa.me/201111863064';
  var BY = {}, ready = false, lastFocus = null, root, scrim;
  var ARR = '<svg aria-hidden="true" width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M0 5h15M11 1l4 4-4 4"/></svg>';
  var WAI = '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z"/></svg>';
  var page = (document.querySelector('[data-page]') || {}).getAttribute ? document.querySelector('[data-page]').getAttribute('data-page') : '';

  function list() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function build() {
    scrim = document.createElement('div'); scrim.className = 'svd-scrim';
    root = document.createElement('aside');
    root.className = 'svd'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-labelledby', 'svd-h'); root.setAttribute('tabindex', '-1');
    root.innerHTML = '<div class="svd-h"><h2 id="svd-h">Saved<sup class="svd-c"></sup></h2><button class="svd-x" type="button">Close</button></div>'
      + '<div class="svd-l"></div>'
      + '<div class="svd-f"><a class="svd-go" target="_blank" rel="noopener">' + WAI + '<span></span></a>'
      + '<div class="svd-row"><a class="svd-all" href="' + BASE + 'saved.html"><span>See the full list</span>' + ARR + '</a><span class="svd-q">We reply on WhatsApp</span></div></div>';
    document.body.appendChild(scrim); document.body.appendChild(root);
    scrim.addEventListener('click', close);
    root.querySelector('.svd-x').addEventListener('click', close);
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = [].filter.call(root.querySelectorAll('a[href],button'), function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }

  /* the phone heart gets the same count beside it */
  function phoneCount() {
    var n = list().length;
    document.querySelectorAll('.ph .bar .ic[aria-label*="Saved"]').forEach(function (b) {
      var c = b.querySelector('.svd-pc');
      if (!c) { c = document.createElement('span'); c.className = 'svd-pc'; b.appendChild(c); }
      c.textContent = n ? n : '';
      b.classList.toggle('svd-has', n > 0);
    });
  }
  function render() {
    phoneCount();
    if (!root) return;
    var s = list().filter(function (x) { return BY[x]; }), n = s.length;
    root.querySelector('.svd-c').textContent = n ? n : '';
    var l = root.querySelector('.svd-l');
    if (!n) {
      l.innerHTML = '<div class="svd-e"><b>Nothing saved yet.</b><p>The heart on any piece keeps it here, ready to send over.</p><a class="svd-all" href="' + BASE + 'collection.html"><span>Explore the collection</span>' + ARR + '</a></div>';
    } else {
      l.innerHTML = s.map(function (slug) {
        var p = BY[slug], href = BASE + (p.href || ('piece.html?p=' + slug));
        return '<div class="svd-r" data-slug="' + esc(slug) + '"><a class="svd-t" href="' + href + '" tabindex="-1" aria-hidden="true"><img alt="" src="' + BASE + esc(p.img) + '"></a>'
          + '<div><a class="svd-n" href="' + href + '">' + esc(p.name) + '</a><span class="svd-m">' + esc(p.cat) + ' · ' + esc(p.mat) + '</span><span class="svd-p">' + esc(p.price) + '</span>'
          + '<button class="svd-rm" type="button" data-slug="' + esc(slug) + '" aria-pressed="true" aria-label="Remove ' + esc(p.name) + '">Remove</button></div></div>';
      }).join('');
    }
    var f = root.querySelector('.svd-f'); f.hidden = !n;
    var go = root.querySelector('.svd-go');
    go.querySelector('span').textContent = n === 1 ? 'Ask about this piece' : 'Ask about these ' + n + ' pieces';
    go.href = WA + '?text=' + encodeURIComponent('Hello Maison Éclat, I am interested in: ' + s.map(function (x) { return BY[x].name; }).join(', ') + '. Could you send me sizes, finishes and what is on the floor?');
  }

  function open(from) {
    if (!root) build();
    lastFocus = from || document.activeElement;
    render();
    document.documentElement.classList.add('svd-open');
    document.documentElement.style.overflow = 'hidden';
    document.querySelectorAll('[data-open-saved],.nb-sv').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    setTimeout(function () { root.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    if (!document.documentElement.classList.contains('svd-open')) return;
    document.documentElement.classList.remove('svd-open');
    document.documentElement.style.overflow = '';
    document.querySelectorAll('[data-open-saved],.nb-sv').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* the nav hearts open the drawer instead of the old tray (on the Saved page they keep scrolling to the top) */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.nb-sv, [data-open-saved], .ph .bar .ic[aria-label*="Saved"]');
    if (!b || page === 'saved') return;
    e.preventDefault(); e.stopImmediatePropagation();
    open(b);
  }, true);
  /* removing: let site.js handle the click, then redraw */
  document.addEventListener('click', function (e) {
    var r = e.target.closest && e.target.closest('.svd-rm');
    if (!r) return;
    var row = r.closest('.svd-r'); if (row) row.classList.add('gone');
    /* hand the removal to site.js through its own save button, so its list stays in step */
    var t = document.createElement('button');
    t.className = 'sv-b'; t.type = 'button'; t.hidden = true; t.setAttribute('data-slug', r.getAttribute('data-slug'));
    document.body.appendChild(t); t.click(); t.remove();
    setTimeout(render, 220);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  window.addEventListener('storage', function (e) { if (e.key === KEY) render(); });

  /* site.js repaints the nav count whenever the list changes: follow it */
  function watch() {
    var sup = document.querySelector('.nb-sv sup');
    if (sup && window.MutationObserver) new MutationObserver(function () { render(); }).observe(sup, { childList: true, characterData: true, subtree: true });
    phoneCount();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  fetch(BASE + 'catalog.json').then(function (r) { return r.json(); }).then(function (d) {
    (d.pieces || []).forEach(function (p) { BY[p.slug] = p; });
    ready = true; render();
  }).catch(function () {});
})();
