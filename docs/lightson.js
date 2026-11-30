/* lights on: the section right after the hero (desktop and phone) */
(function(){
  var PIECES = [
    { id: 'zenith', name: 'Zénith', h: 22, c: 24 },
    { id: 'spiral', name: 'Spiral', h: 32, c: 15 },
    { id: 'mira',   name: 'Mira',   h: 25, c: 20 }
  ];
  var LINE = [['Come'],['and'],['see'],['them'],['switched',1],['on.',1]];
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function cl(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lin(a, b, v){ return cl((v - a) / (b - a)); }
  function sm(a, b, v){ v = lin(a, b, v); return v * v * (3 - 2 * v); }
  function land(t){ if (t <= 0) return 0; if (t >= 1) return 1; var c = 1.15, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; }

  function build(after){
    if (!after) return null;
    var s = document.createElement('section');
    s.className = 'lo'; s.setAttribute('aria-label', 'Come and see them switched on');
    s.innerHTML = '<div class="lo-pin"><div class="lo-fl"></div>' +
      PIECES.map(function(p){
        return '<div class="lo-p"><div class="lo-hg"><span class="lo-cd"></span><span class="lo-cn"></span><span class="lo-gl"></span>' +
          '<a href="piece.html?p=' + p.id + '"><img alt="' + p.name + '" src="assets/lo-' + p.id + '.webp" decoding="async"><span class="lo-nm">' + p.name + '</span></a></div></div>';
      }).join('') +
      '<div class="lo-cap"><h2>' + LINE.map(function(w){ return '<span' + (w[1] ? ' class="lt"' : '') + '>' + w[0] + '</span>'; }).join(' ') + '</h2><p>Showroom · Cairo · Sat–Thu, 11:00–21:00</p></div></div>';
    after.parentNode.insertBefore(s, after.nextSibling);
    var o = { s: s, pin: s.firstChild, words: [].slice.call(s.querySelectorAll('.lo-cap h2 span')), cap: s.querySelector('.lo-cap'), v: 0 };
    o.ps = [].map.call(s.querySelectorAll('.lo-p'), function(el, i){
      return { el: el, hg: el.firstChild, cd: el.querySelector('.lo-cd'), gl: el.querySelector('.lo-gl'), img: el.querySelector('img'), d: PIECES[i] };
    });
    [].forEach.call(s.querySelectorAll('img'), function(im){ if (!im.complete) im.addEventListener('load', function(){ lay(o); }, { once: true }); });
    return o;
  }

  function lay(o){
    if (!o || !o.s.offsetParent) return;
    var W = o.pin.clientWidth, H = o.pin.clientHeight, phone = W < 600;
    var xs = phone ? [19, 50, 81] : [30, 50, 70], sc = phone ? .8 : 1, U = Math.min(H, W * 1.05);
    o.ps.forEach(function(p, i){
      var ih = U * p.d.h * sc / 100, ch = H * p.d.c / 100;
      p.el.style.left = xs[i] + '%';
      p.img.style.height = ih + 'px'; p.cd.style.height = ch + 'px';
      p.gl.style.top = (ch + ih * .45) + 'px';
      p.total = ch + ih + 4;
    });
    var m = o.ps[1];
    o.pin.style.setProperty('--fy', ((m.total - parseFloat(m.img.style.height) * .5) / H * 100).toFixed(1) + '%');
  }

  function draw(o, p){
    [1, 0, 2].forEach(function(i, j){
      var q = o.ps[i], a = j * .12;
      var e = land(lin(a, a + .2, p));
      q.hg.style.transform = 'translateY(' + (-(1 - e) * (q.total + 20)).toFixed(1) + 'px)';
      q.el.style.setProperty('--l', sm(a + .15, a + .23, p).toFixed(3));
      q.el.style.setProperty('--n', sm(.74 + j * .03, .84 + j * .03, p).toFixed(3));
    });
    o.pin.style.setProperty('--f', sm(.5, .74, p).toFixed(4));
    o.words.forEach(function(w, i){ w.style.setProperty('--w', sm(.66 + i * .03, .76 + i * .03, p).toFixed(3)); });
    o.cap.style.setProperty('--s', sm(.86, .94, p).toFixed(3));
  }

  function progress(o){
    var r = o.s.getBoundingClientRect(), span = r.height - o.pin.clientHeight;
    return span > 0 ? cl(-r.top / span) : 1;
  }

  function init(){
    var list = [build(document.getElementById('d3-hero')), build(document.getElementById('ph-hero'))].filter(Boolean);
    function layAll(){ list.forEach(lay); }
    layAll(); addEventListener('resize', layAll); addEventListener('load', layAll);
    if (still) { list.forEach(function(o){ draw(o, 1); }); return; }
    function tick(){
      var dark = false;
      list.forEach(function(o){
        if (!o.s.offsetParent) return;
        var r = o.s.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight * 1.5) return;
        if (!o.total) { lay(o); o.total = 1; }
        var t = progress(o);
        o.v += (t - o.v) * .12; if (Math.abs(t - o.v) < .0003) o.v = t;
        draw(o, o.v);
        if (!o.s.closest('.ph')) dark = o.v < .62 && r.top < 70 && r.bottom > 70;
      });
      document.documentElement.classList.toggle('lo-dark', dark);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
