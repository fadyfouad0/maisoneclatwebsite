/* "Discover other categories" under the grid on the collection and category pages */
(function () {
  var CATS = [
    ['chandeliers.html', 'Chandeliers', 'assets/107eb6d53f4075d32357d4d94ea41040.webp'],
    ['pendants.html', 'Pendants', 'assets/2f35185fe08d13d42849a813afb9442e.webp'],
    ['wall-lights.html', 'Wall lights', 'assets/9d6143d4228fa9815f023f04c1cf0456.jpg'],
    ['table-lamps.html', 'Table lamps', 'assets/0e83d256cc15ed6c638a05615d4d9520.jpg'],
    ['floor-lamps.html', 'Floor lamps', 'assets/b4d5af1860f2cee3c41659ab548f8120.webp'],
    ['outdoor.html', 'Outdoor', 'assets/outdoor-travertine.jpg'],
    ['accessories.html', 'Accessories', 'assets/ee47cc834ef327f92992034cec4e92a0.jpg']
  ];
  var here = location.pathname.split('/').pop() || 'collection.html';
  function build(after, phone) {
    if (!after || after.parentNode.querySelector(':scope > .v2-cat')) return;
    var id = 'v2-cat-h' + (phone ? '-p' : '');
    var s = document.createElement('section');
    s.className = 'v2-cat' + (phone ? '' : ' px'); s.setAttribute('aria-labelledby', id);
    s.innerHTML = '<div class="v2-cat-h"><h2 id="' + id + '">Discover other categories</h2><div class="v2-ar">'
      + '<button type="button" data-d="-1" aria-label="Previous categories"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg></button>'
      + '<button type="button" data-d="1" aria-label="More categories"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></button>'
      + '</div></div><div class="v2-tr"></div>';
    var tr = s.querySelector('.v2-tr');
    CATS.filter(function (c) { return c[0] !== here; }).forEach(function (c) {
      var a = document.createElement('a'); a.className = 'v2-cc'; a.href = c[0];
      a.innerHTML = '<img loading="lazy" decoding="async" alt=""><span class="v2-cat-t"><b></b><span>Discover more</span></span>';
      a.querySelector('img').src = c[2]; a.querySelector('b').textContent = c[1];
      tr.appendChild(a);
    });
    after.parentNode.insertBefore(s, after.nextSibling);
    var prev = s.querySelector('[data-d="-1"]'), next = s.querySelector('[data-d="1"]');
    function sync() { prev.disabled = tr.scrollLeft < 4; next.disabled = tr.scrollLeft + tr.clientWidth > tr.scrollWidth - 4; }
    [prev, next].forEach(function (b) { b.addEventListener('click', function () { tr.scrollBy({ left: (+b.dataset.d) * (tr.clientWidth + 6) / 3, behavior: 'smooth' }); }); });
    tr.addEventListener('scroll', function () { requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener('resize', sync); sync();
  }
  function start() {
    var dg = document.querySelector('.d3 .d3-grid'); build(dg && dg.closest('section'), false);
    var pg = document.querySelector('.ph .g2'); build(pg && (pg.closest('section') || pg), true);
    /* on a phone category page the grid sits loose in the page: place the section after it */
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
