/* phone menu: the list in a sheet. Takes over the phone menu button only; the desktop menu stays as it was. */
(function(){
  var CATS = [
    ['chandeliers.html', 'Chandeliers', [['chandeliers.html#classic', 'Classic collection'], ['chandeliers.html#modern', 'Modern collection'], ['chandeliers.html#glass', 'Glass collection']]],
    ['pendants.html', 'Pendants'],
    ['wall-lights.html', 'Wall lights'],
    ['table-lamps.html', 'Table lamps'],
    ['floor-lamps.html', 'Floor lamps'],
    ['outdoor.html', 'Outdoor'],
    ['accessories.html', 'Accessories', [['accessories.html', 'Bulbs'], ['accessories.html', 'Shades'], ['accessories.html', 'Dimmers and switches'], ['accessories.html', 'Ceiling roses'], ['accessories.html', 'Cords and cables']]]
  ];
  var WA = 'https://wa.me/201111863064';
  var phone = window.matchMedia('(max-width: 1024px)');
  var here = location.pathname.split('/').pop() || 'index.html';
  var root, sheet, opener, savedLbl;

  var I = {
    plus: '<svg width="14" height="14" viewBox="0 0 14 14" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M7 0v14M0 7h14"/></svg>',
    x: '<svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="m1 1 10 10M11 1 1 11"/></svg>',
    arr: '<svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 5h15M11 1l4 4-4 4"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 17 17" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="7.2" cy="7.2" r="5.7"/><path d="m11.4 11.4 4.6 4.6"/></svg>',
    heart: '<svg width="18" height="17" viewBox="0 0 18 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M9 15S1 10.2 1 5a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5.2-8 10-8 10Z"/></svg>',
    wa: '<svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M8 1.2a6.8 6.8 0 0 0-5.9 10.2L1.2 14.8l3.5-.9A6.8 6.8 0 1 0 8 1.2Z"/></svg>',
    pin: '<svg width="16" height="18" viewBox="0 0 16 19" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M8 18s6.5-6 6.5-10.5a6.5 6.5 0 0 0-13 0C1.5 12 8 18 8 18Z"/><circle cx="8" cy="7.5" r="2.2"/></svg>'
  };

  function savedCount(){
    try { var a = JSON.parse(localStorage.getItem('maison-eclat.saved') || '[]'); return Array.isArray(a) ? a.length : 0; } catch (e) { return 0; }
  }

  function build(){
    root = document.createElement('div');
    root.className = 'pms';
    var rows = CATS.map(function(c, i){
      var cur = c[0] === here ? ' aria-current="page"' : '';
      var row = '<div class="pms-r"><a href="' + c[0] + '"' + cur + '>' + c[1] + '</a>' +
        (c[2] ? '<button class="pms-tg" type="button" aria-expanded="false" aria-controls="pms-s' + i + '" aria-label="' + c[1] + ': more">' + I.plus + '</button>' : '') + '</div>';
      if (c[2]) row = '<div class="rv" style="--d:' + (i + 1) + '">' + row + '<div class="pms-sub" id="pms-s' + i + '"><div>' + c[2].map(function(s){ return '<a href="' + s[0] + '" tabindex="-1">' + s[1] + '</a>'; }).join('') + '</div></div></div>';
      else row = row.replace('class="pms-r"', 'class="pms-r rv" style="--d:' + (i + 1) + '"');
      return row;
    }).join('');
    root.innerHTML =
      '<div class="pms-scr" data-x></div>' +
      '<div class="pms-sh" role="dialog" aria-modal="true" aria-labelledby="pms-t" tabindex="-1">' +
        '<div class="pms-gr" aria-hidden="true"><i></i></div>' +
        '<div class="pms-h"><h2 id="pms-t">Collection</h2><button class="pms-x" type="button" data-x><span>Close</span>' + I.x + '</button></div>' +
        '<nav class="pms-b" aria-label="Collection">' + rows +
          '<a class="pms-all rv" style="--d:8" href="collection.html"' + (here === 'collection.html' ? ' aria-current="page"' : '') + '>Every piece ' + I.arr + '</a>' +
        '</nav>' +
        '<div class="pms-f">' +
          '<button type="button" data-do="search"><span class="pms-o">' + I.search + '</span>Search</button>' +
          '<button type="button" data-do="saved"><span class="pms-o">' + I.heart + '</span><span class="pms-sl">Saved</span></button>' +
          '<a href="' + WA + '" target="_blank" rel="noopener"><span class="pms-o wa">' + I.wa + '</span>WhatsApp</a>' +
          '<a href="showroom.html"' + (here === 'showroom.html' ? ' aria-current="page"' : '') + '><span class="pms-o">' + I.pin + '</span>Showroom</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);
    sheet = root.querySelector('.pms-sh');
    savedLbl = root.querySelector('.pms-sl');

    [].forEach.call(root.querySelectorAll('[data-x]'), function(b){ b.addEventListener('click', function(){ close(); }); });
    [].forEach.call(root.querySelectorAll('.pms-tg'), function(t){
      t.addEventListener('click', function(){
        var on = t.getAttribute('aria-expanded') !== 'true', sub = document.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-expanded', on); sub.classList.toggle('on', on);
        [].forEach.call(sub.querySelectorAll('a'), function(a){ a.tabIndex = on ? 0 : -1; });
      });
    });
    /* Search and Saved hand over to their own panels */
    [].forEach.call(root.querySelectorAll('[data-do]'), function(b){
      b.addEventListener('click', function(){
        var sel = b.getAttribute('data-do') === 'search' ? '.ph .bar .ic[aria-label*="Search"], .nv-si' : '.ph .bar .ic[aria-label*="Saved"], .nb-sv';
        close(true);
        /* the button that is on screen: the phone bar, or the shared nav on pages without one */
        var t = [].filter.call(document.querySelectorAll(sel), function(el){ return el.offsetParent !== null; })[0];
        if (t) setTimeout(function(){ t.click(); }, 60);
      });
    });
    root.addEventListener('keydown', function(e){
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = [].filter.call(root.querySelectorAll('a[href],button'), function(el){ return el.tabIndex >= 0 && el.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    /* side panel (tablet): swipe it back to the left to close */
    (function(){
      var x0 = null, y0 = null, dx = 0, side = window.matchMedia('(min-width: 600px)');
      sheet.addEventListener('pointerdown', function(e){ if (!side.matches || e.pointerType === 'mouse') return; x0 = e.clientX; y0 = e.clientY; dx = 0; });
      sheet.addEventListener('pointermove', function(e){
        if (x0 === null) return;
        var mx = e.clientX - x0, my = e.clientY - y0;
        if (!root.classList.contains('drag')) { if (Math.abs(mx) < 10 || Math.abs(mx) < Math.abs(my)) { if (Math.abs(my) > 10) x0 = null; return; } root.classList.add('drag'); }
        dx = Math.min(0, mx); root.style.setProperty('--dx', dx + 'px');
      });
      function end(){ if (x0 === null) return; x0 = null; root.classList.remove('drag'); root.style.removeProperty('--dx'); if (dx < -90) close(); }
      sheet.addEventListener('pointerup', end); sheet.addEventListener('pointercancel', end);
    })();
    /* swipe down on the handle or the title row to close */
    [root.querySelector('.pms-gr'), root.querySelector('.pms-h')].forEach(function(h){
      var y0 = null, dy = 0;
      h.addEventListener('pointerdown', function(e){ if (e.target.closest('button')) return; y0 = e.clientY; dy = 0; root.classList.add('drag'); try { h.setPointerCapture(e.pointerId); } catch (x) {} });
      h.addEventListener('pointermove', function(e){ if (y0 === null) return; dy = Math.max(0, e.clientY - y0); root.style.setProperty('--dy', dy + 'px'); });
      function end(){ if (y0 === null) return; y0 = null; root.classList.remove('drag'); root.style.removeProperty('--dy'); if (dy > 90) close(); }
      h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end);
    });
  }

  function open(btn){
    if (!root) build();
    opener = btn;
    var n = savedCount(); savedLbl.textContent = n ? 'Saved · ' + n : 'Saved';
    root.classList.add('on'); document.documentElement.classList.add('pms-lock');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    setTimeout(function(){ var f = root.querySelector('.pms-x'); (f || sheet).focus({ preventScroll: true }); }, 80);
  }
  function close(keepFocus){
    if (!root || !root.classList.contains('on')) return;
    root.classList.remove('on'); document.documentElement.classList.remove('pms-lock');
    if (opener) { opener.setAttribute('aria-expanded', 'false'); if (!keepFocus) opener.focus({ preventScroll: true }); }
  }

  document.addEventListener('click', function(e){
    if (!phone.matches) return;
    var b = e.target.closest && e.target.closest('.ph .bar .ic[aria-label*="menu"], .nb-mb');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    open(b);
  }, true);
  document.addEventListener('DOMContentLoaded', function(){
    [].forEach.call(document.querySelectorAll('.ph .bar .ic[aria-label*="menu"], .nb-mb'), function(b){ b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', 'false'); });
  });
  phone.addEventListener && phone.addEventListener('change', function(){ if (!phone.matches) close(true); });
})();
