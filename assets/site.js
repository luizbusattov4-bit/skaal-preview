/* Skaal — loja. Interações: topo, abertura, salas, carrinho, página de produto. */
(function () {
  'use strict';
  var D = window.SKAAL || { products: [], root: '', shop: 'https://beskaal.com' };
  /* no tema Shopify os arquivos ficam todos numa pasta só: D.asset é o molde do endereço e D.home o link da home */
  function img(f) { return D.asset ? D.asset.replace('__F__', f) : D.root + 'assets/img/' + f; }
  var HOME = D.home || D.root + 'index.html';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width:1000px)');
  var money = function (c) { return '$' + (c % 100 ? (c / 100).toFixed(2) : String(c / 100)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* variantes por id */
  var V = {};
  D.products.forEach(function (p) {
    p.packs.forEach(function (k) { V[k.id] = { p: p, k: k }; });
  });

  /* se o navegador não rodar as animações de entrada, o conteúdo aparece mesmo assim */
  setTimeout(function () {
    var t = $('.hero__dome');
    t = t || $('.film');
    if (t && getComputedStyle(t).opacity === '0') document.documentElement.classList.add('shown');
  }, 2600);

  /* ---------- topo ---------- */
  var chrome = $('.chrome');
  var sheet = $('.sheet');
  $$('[data-menu]').forEach(function (b) {
    b.addEventListener('click', function () { sheet.classList.toggle('on'); });
  });
  if (sheet) $$('a', sheet).forEach(function (a) { a.addEventListener('click', function () { sheet.classList.remove('on'); }); });

  /* ---------- entrada ao rolar ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.rv').forEach(function (el) { if (io) io.observe(el); else el.classList.add('in'); });

  /* ---------- abertura: frascos com paralaxe ---------- */
  var hbs = $$('.hb');
  var hero = $('.hero');
  var mx = 0;
  if (hero && !calm) {
    hero.addEventListener('pointermove', function (e) {
      mx = (e.clientX / window.innerWidth - .5) * 2;
      paint();
    });
  }

  /* ---------- filme da abertura ---------- */
  var filmHero = $('.hero--film'), pin = $('.hero__pin'), film = $('.film');
  var vids = $$('.film__v'), caps = $$('.film__cap'), dots = $$('.film__dots i');
  var small = window.matchMedia('(max-width:699px)');
  var scene = -1, capsOn = null, lastE = '';
  function load(v) {
    if (!v || v.getAttribute('src')) return;
    var m = v.getAttribute('data-src-m'), d = v.getAttribute('data-src');
    v.src = m ? (small.matches ? m : d) : d + (small.matches ? '-m' : '') + '.mp4?v=r14';
  }
  function setScene(i, showCaps) {
    if (i !== scene) {
      scene = i;
      vids.forEach(function (v, j) {
        v.classList.toggle('on', j === i);
        if (j === i) { load(v); try { if (v.readyState && v.currentTime > .4) v.currentTime = 0; } catch (e) {} var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else if (!v.paused) v.pause();
      });
      load(vids[i + 1]);
      dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
      capsOn = null;
    }
    var want = showCaps ? i : -1;
    if (want !== capsOn) { capsOn = want; caps.forEach(function (c, j) { c.classList.toggle('on', j === want); }); }
  }
  function measureFilm() {
    var row = $('.hero__row', pin);
    if (row) pin.style.setProperty('--t0', (row.offsetTop + row.offsetHeight + (wide.matches ? 40 : 28)) + 'px');
  }
  /* celular e tablet: só a primeira cena fica presa (a cúpula abrindo). As outras viram blocos normais da página,
     um embaixo do outro, e rolam com o dedo: dá para parar no meio e voltar. */
  var free = !!film && !wide.matches;
  if (free) {
    var box = document.createElement('div'); box.className = 'scenes';
    vids.slice(1).forEach(function (v, k) {
      var sc = document.createElement('section'); sc.className = 'scene';
      v.loop = true; sc.appendChild(v);
      var c = caps[k + 1]; if (c) { c.classList.add('on'); sc.appendChild(c); }
      box.appendChild(sc);
    });
    filmHero.parentNode.insertBefore(box, filmHero.nextSibling);
    document.documentElement.classList.add('free');
    vids = vids.slice(0, 1); caps = caps.slice(0, 1); dots = [];
    if ('IntersectionObserver' in window) {
      var near = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          var v = $('video', en.target); if (!v) return;
          if (en.isIntersecting) { load(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (!v.paused) v.pause();
        });
      }, { rootMargin: '60% 0px 60% 0px' });
      $$('.scene', box).forEach(function (sc) { near.observe(sc); });
    } else $$('.scene video', box).forEach(function (v) { load(v); v.play(); });
  }
  if (film) { measureFilm(); window.addEventListener('resize', measureFilm); setScene(0, false); }
  /* filme da página de produto: toca só quando aparece */
  var reel = $('.reel__frame'), reelV = reel && $('video', reel);
  if (reelV && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { load(reelV); var p = reelV.play(); if (p && p.catch) p.catch(function () {}); }
        else reelV.pause();
      });
    }, { rootMargin: '200px 0px' }).observe(reel);
  }

  /* ---------- salas ---------- */
  var rooms = $$('.room');
  var rail = $('.rail');
  var railBtns = rail ? $$('button', rail) : [];
  var roomsBox = $('.rooms');
  function goRoom(i) {
    var r = rooms[i]; if (!r) return;
    if (wide.matches) {
      var top = roomsBox.getBoundingClientRect().top + window.scrollY + i * window.innerHeight;
      window.scrollTo({ top: top + 2, behavior: calm ? 'auto' : 'smooth' });
    } else {
      roomsBox.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      roomsBox.scrollTo({ left: r.offsetLeft - 16, behavior: calm ? 'auto' : 'smooth' });
    }
  }
  $$('[data-room]').forEach(function (b) {
    b.addEventListener('click', function () { goRoom(+b.getAttribute('data-room')); });
  });
  function setCurrent(i) {
    railBtns.forEach(function (b, j) { b.setAttribute('aria-current', j === i ? 'true' : 'false'); });
  }
  if (roomsBox) roomsBox.addEventListener('scroll', function () {
    if (wide.matches) return;
    var c = roomsBox.scrollLeft + roomsBox.clientWidth / 2, best = 0, bd = 1e9;
    rooms.forEach(function (r, i) { var d = Math.abs(r.offsetLeft + r.offsetWidth / 2 - c); if (d < bd) { bd = d; best = i; } });
    setCurrent(best);
  }, { passive: true });

  /* ---------- ritual (página de produto) ---------- */
  var rsteps = $$('.rstep');
  var rstage = $('.ritual__stage');
  var rnum = $('.ritual__num');
  var ractive = -1;
  function setStep(i) {
    if (i === ractive || !rstage) return; ractive = i;
    rsteps.forEach(function (s, j) { s.classList.toggle('on', j === i); });
    rnum.textContent = '0' + (i + 1);
    rstage.style.setProperty('--tilt', [-6, 7, -3][i % 3]);
    rstage.style.setProperty('--ty', [16, -8, -34][i % 3]);
  }

  /* ---------- barra de compra fixa ---------- */
  var buybar = $('.buybar');
  var buyBox = $('.buy__cta');
  var foot = $('.footer');

  /* leitura de diagnóstico: abrir a página com ?debug no fim do endereço */
  var dbg = null;
  function dbgPaint() {
    var v = vids[scene], cs = window.CSS && CSS.supports ? CSS.supports : function () { return '?'; };
    dbg.textContent = 'r14 · ' + window.innerWidth + 'x' + window.innerHeight + ' · dpr ' + window.devicePixelRatio +
      '\nreduz animacao: ' + calm + ' · svh: ' + cs('height', '1svh') + ' · clip: ' + cs('clip-path', 'inset(1px round 2px)') +
      '\ncena ' + scene + ' · e ' + lastE + ' · pin ' + (pin ? getComputedStyle(pin).position + ' ' + pin.offsetHeight : '-') + ' · hero ' + (filmHero ? filmHero.offsetHeight : '-') +
      '\nvideo ' + (v ? v.readyState + (v.paused ? ' parado' : ' tocando') + ' ' + v.videoWidth + 'x' + v.videoHeight : '-') + ' · y ' + Math.round(window.scrollY);
  }
  if (/[?&]debug/.test(location.search)) { dbg = document.createElement('div'); dbg.className = 'dbg'; document.body.appendChild(dbg); setInterval(dbgPaint, 500); }

  /* ---------- pintura por quadro ---------- */
  var ticking = false;
  function paint() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight;
      if (chrome) chrome.classList.toggle('is-scrolled', y > 40);
      if (dbg) dbgPaint();
      if (film) {
        var fr = filmHero.getBoundingClientRect(), P = clamp(-fr.top / (fr.height - vh), 0, 1);
        var e0 = clamp(P / (free ? .8 : .2), 0, 1), e = e0 * e0 * (3 - 2 * e0);
        var es = e.toFixed(3); if (es !== lastE) { lastE = es; pin.style.setProperty('--e', es); }
        var n = vids.length, idx = (free || P < .2) ? 0 : Math.min(n - 1, Math.floor((P - .2) / .8 * n));
        setScene(idx, e > .9);
      }
      if (reel) {
        var rr = reel.getBoundingClientRect();
        reel.style.setProperty('--in', clamp((vh - rr.top) / (vh * .8), 0, 1).toFixed(3));
      }
      if (hbs.length && !calm && y < vh * 1.4) {
        hbs.forEach(function (b) {
          var k = +b.getAttribute('data-k') || 0;
          b.style.setProperty('--py', (-y * k + mx * k * -60).toFixed(1));
        });
      }
      if (rooms.length) {
        if (wide.matches) {
          var cur = 0;
          rooms.forEach(function (r, i) {
            var w = i ? clamp(r.getBoundingClientRect().top / vh, 0, 1) : 0;
            r.style.setProperty('--wipe', w.toFixed(3));
            if (i && rooms[i - 1]) rooms[i - 1].style.setProperty('--out', (1 - w).toFixed(3));
            if (w < .5) cur = i;
          });
          setCurrent(cur);
          var box = roomsBox.getBoundingClientRect();
          rail.classList.toggle('on', box.top < vh * .35 && box.bottom > vh * .9);
        } else {
          /* celular: os cartões ficam no fluxo normal e só respondem à rolagem (crescem, o frasco avança, o nome desliza) */
          rooms.forEach(function (r) {
            var b = r.getBoundingClientRect();
            if (b.bottom < -80 || b.top > vh + 80) return;
            var c = clamp((b.top + b.height / 2 - vh / 2) / vh, -1, 1);
            r.style.setProperty('--sy', c.toFixed(3));
            r.style.setProperty('--sz', (1 - Math.abs(c)).toFixed(3));
            r.style.setProperty('--sp', clamp((vh - b.top) / (vh * .7), 0, 1).toFixed(3));
          });
        }
      }
      if (rsteps.length) {
        var best = 0, bd = 1e9;
        rsteps.forEach(function (s, i) {
          var b = s.getBoundingClientRect(), d = Math.abs(b.top + b.height / 2 - vh / 2);
          if (d < bd) { bd = d; best = i; }
        });
        setStep(best);
      }
      if (buybar && buyBox) {
        var past = buyBox.getBoundingClientRect().bottom < 0;
        var atEnd = foot && foot.getBoundingClientRect().top < vh - 40;
        buybar.classList.toggle('on', past && !atEnd);
      }
      /* números que contam */
      $$('[data-count]:not(.done)').forEach(function (el) {
        if (el.getBoundingClientRect().top < vh * .92) countUp(el);
      });
    });
  }
  function countUp(el) {
    el.classList.add('done');
    var to = +el.getAttribute('data-count'), t0 = performance.now(), dur = 1100;
    if (calm) { el.firstChild.nodeValue = to; return; }
    (function step(t) {
      var p = clamp((t - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 3);
      el.firstChild.nodeValue = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  window.addEventListener('scroll', paint, { passive: true });
  window.addEventListener('resize', paint);
  paint();

  /* ---------- página de produto: kits ---------- */
  var packs = $$('.pack input');
  var stageImg = $('.stage__img');
  var stage = $('.stage');
  function pickPack(id, quiet) {
    var v = V[id]; if (!v) return;
    var k = v.k, p = v.p;
    $$('[data-cta]').forEach(function (b) {
      b.setAttribute('data-add', id);
      b.querySelector('span').textContent = 'Add to cart · ' + money(k.price);
    });
    $$('[data-bar-sub]').forEach(function (el) {
      el.textContent = k.n + (k.n > 1 ? ' bottles' : ' bottle') + ' · ' + money(Math.round(k.price / k.n)) + ' each';
    });
    var c2 = $('.stage .c2');
    if (c2) {
      c2.innerHTML = '<b>' + money(Math.round(k.price / k.n)) + '</b><small>PER BOTTLE</small>';
      if (!quiet) { c2.classList.remove('swap'); void c2.offsetWidth; c2.classList.add('swap'); }
    }
    if (stageImg && !quiet) {
      stageImg.classList.remove('swap');
      stageImg.src = img(p.img + '-' + k.n + '.webp');
      void stageImg.offsetWidth; stageImg.classList.add('swap');
    }
  }
  packs.forEach(function (i) {
    i.addEventListener('change', function () { pickPack(i.value); });
    if (i.checked) pickPack(i.value, true);
  });
  if (stage && stageImg && !calm) {
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      stageImg.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 2);
      stageImg.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 2);
    });
    stage.addEventListener('pointerleave', function () {
      stageImg.style.setProperty('--mx', 0); stageImg.style.setProperty('--my', 0);
    });
  }

  /* ---------- carrinho ---------- */
  var KEY = 'skaal-cart-v1';
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { cart = {}; }
  Object.keys(cart).forEach(function (id) { if (!V[id]) delete cart[id]; });
  var drawer = $('.drawer'), scrim = $('.scrim'), body = $('.drawer__body'), footBox = $('.drawer__foot');
  var cartBtn = $('.cart-pill');
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function open() { drawer.classList.add('on'); scrim.classList.add('on'); drawer.setAttribute('aria-hidden', 'false'); $('.drawer__x').focus(); }
  function close() { drawer.classList.remove('on'); scrim.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true'); }
  function render() {
    var ids = Object.keys(cart), total = 0, cmp = 0, count = 0, html = '';
    ids.forEach(function (id) {
      var v = V[id], q = cart[id];
      total += v.k.price * q; cmp += Math.max(v.k.cmp, v.k.price) * q; count += q;
      html += '<div class="line ' + v.p.theme + '"><div class="line__img"><img src="' + img(v.p.img + '-' + v.k.n + '-s.webp') + '" alt=""></div>' +
        '<div><h3>' + v.p.name + '</h3><small>' + v.k.n + (v.k.n > 1 ? ' bottles' : ' bottle') + ' · ' + money(Math.round(v.k.price / v.k.n)) + ' each</small></div>' +
        '<div class="line__r"><b>' + money(v.k.price * q) + '</b><span class="qty"><button data-q="-1" data-id="' + id + '" aria-label="Remove one">−</button><span>' + q + '</span><button data-q="1" data-id="' + id + '" aria-label="Add one">+</button></span></div></div>';
    });
    if (!ids.length) {
      html = '<div class="empty"><img src="' + img('ad-solo-s.webp') + '" alt=""><p>Your cart is empty.<br>Pick a bottle to start.</p><a class="btn btn--ink btn--sm" href="' + HOME + '#products" data-close>See the products</a></div>';
    }
    body.innerHTML = html;
    footBox.hidden = !ids.length;
    $('[data-total]').textContent = money(total);
    $('[data-checkout]').href = D.shop + '/cart/' + ids.map(function (id) { return id + ':' + cart[id]; }).join(',');
    cartBtn.querySelector('b').textContent = count;
    cartBtn.setAttribute('aria-label', 'Cart, ' + count + ' item' + (count === 1 ? '' : 's'));
  }
  function add(id) {
    if (!V[id]) return;
    cart[id] = (cart[id] || 0) + 1; save(); render(); open();
    cartBtn.classList.add('bump'); setTimeout(function () { cartBtn.classList.remove('bump'); }, 450);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-add],[data-q],[data-cart],[data-close]');
    if (!t) return;
    if (t.hasAttribute('data-add')) { e.preventDefault(); add(t.getAttribute('data-add')); }
    else if (t.hasAttribute('data-q')) {
      var id = t.getAttribute('data-id');
      cart[id] = (cart[id] || 0) + (+t.getAttribute('data-q'));
      if (cart[id] <= 0) delete cart[id];
      save(); render();
    }
    else if (t.hasAttribute('data-cart')) open();
    else close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { close(); if (sheet) sheet.classList.remove('on'); }
  });
  if (drawer) render();
})();
