(function () {
  function ensureRootClass() {
    document.body.classList.add('pl-root');
    var shell = document.getElementById('MainContent');
    if (shell) shell.classList.add('pl-root');
    if (document.querySelector('.section-purelane-atmosphere') || document.querySelector('[data-pl-section]')) {
      /* keep hide-chrome if atmosphere already set it */
    }
  }

  function boot() {
    ensureRootClass();
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* reveal — do not require .pl-root descendant; body.pl-root is enough */
    var revs = Array.prototype.slice.call(
      document.querySelectorAll('.rv:not(.in):not(.pl-observed)')
    );
    revs.forEach(function (el) { el.classList.add('pl-observed'); });

    if ('IntersectionObserver' in window && !reduce) {
      var ro = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            ro.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      revs.forEach(function (el) { ro.observe(el); });
      /* above-the-fold safety: reveal anything already in view */
      requestAnimationFrame(function () {
        revs.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
            el.classList.add('in');
          }
        });
      });
    } else {
      revs.forEach(function (el) { el.classList.add('in'); });
    }

    var scenes = Array.prototype.slice.call(document.querySelectorAll('#pl-scenes .scene, .scenes .scene'));
    var zones = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
    var stage = document.getElementById('pl-scenes') || document.querySelector('.scenes');
    var current = 0;
    function setScene(n) {
      if (n === current) return;
      current = n;
      scenes.forEach(function (s, i) { s.classList.toggle('on', i + 1 === n); });
      if (stage) stage.setAttribute('data-d', String(n));
    }
    function pickScene() {
      var focus = window.scrollY + window.innerHeight * 0.5;
      var n = 1;
      for (var i = 0; i < zones.length; i++) {
        var z = zones[i];
        var top = z.getBoundingClientRect().top + window.scrollY;
        if (top <= focus) n = parseInt(z.getAttribute('data-scene'), 10) || n;
      }
      setScene(n);
    }

    var prod = document.getElementById('heroProd') || document.querySelector('[data-pl-hero-prod]');
    var raf = null;
    var mx = 0;
    var my = 0;

    function frame() {
      raf = null;
      var y = window.scrollY || window.pageYOffset;
      if (!reduce) {
        var wl = document.querySelectorAll('#pl-water .wl');
        for (var i = 0; i < wl.length; i++) {
          var d = [0.05, 0.09, 0.03, 0.02][i] || 0.05;
          wl[i].style.setProperty('--px', (mx * d * 130).toFixed(1) + 'px');
          wl[i].style.setProperty('--py', (-y * d + my * d * 90).toFixed(1) + 'px');
        }
        if (prod) {
          var f = Math.min(y / 700, 1);
          prod.style.transform =
            'translate3d(' +
            (mx * -16).toFixed(2) +
            'px,' +
            (-f * 54 + my * -10).toFixed(2) +
            'px,0) scale(' +
            (1 - f * 0.06).toFixed(3) +
            ')';
          prod.style.opacity = (1 - f * 0.55).toFixed(3);
        }
      }
      pickScene();
    }
    function onScroll() {
      if (!raf) raf = requestAnimationFrame(frame);
    }

    if (!window.__plScrollBound) {
      window.__plScrollBound = true;
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      if (!reduce && window.matchMedia('(min-width: 1024px)').matches) {
        window.addEventListener(
          'mousemove',
          function (e) {
            mx = (e.clientX / window.innerWidth - 0.5) * 2;
            my = (e.clientY / window.innerHeight - 0.5) * 2;
            onScroll();
          },
          { passive: true }
        );
      }
    }

    document.querySelectorAll('[data-pl-hstage]').forEach(function (hstage) {
      if (hstage.dataset.plReady) return;
      hstage.dataset.plReady = '1';
      var hs = Array.prototype.slice.call(hstage.querySelectorAll('.hslide'));
      var wrap = hstage.closest('[data-pl-hero]') || hstage.parentElement;
      var hd = Array.prototype.slice.call((wrap || document).querySelectorAll('[data-pl-hdots] button'));
      var hi = 0;
      var htimer = null;
      function hgo(n) {
        hi = (n + hs.length) % hs.length;
        hs.forEach(function (s, i) { s.classList.toggle('on', i === hi); });
        hd.forEach(function (d, i) { d.classList.toggle('on', i === hi); });
      }
      function hplay() {
        if (!htimer && !reduce) htimer = setInterval(function () { hgo(hi + 1); }, 3800);
      }
      function hstop() {
        if (htimer) {
          clearInterval(htimer);
          htimer = null;
        }
      }
      hd.forEach(function (d, i) {
        d.addEventListener('click', function () {
          hstop();
          hgo(i);
          hplay();
        });
      });
      hstage.addEventListener('mouseenter', hstop);
      hstage.addEventListener('mouseleave', hplay);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(
          function (es) {
            es.forEach(function (e) {
              if (e.isIntersecting) hplay();
              else hstop();
            });
          },
          { threshold: 0.2 }
        ).observe(hstage);
      } else {
        hplay();
      }
    });

    document.querySelectorAll('[data-pl-atc]').forEach(function (btn) {
      if (btn.dataset.plAtcBound) return;
      btn.dataset.plAtcBound = '1';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        var id = btn.getAttribute('data-variant-id');
        if (!id) return;
        btn.disabled = true;
        var root =
          window.Shopify && Shopify.routes && Shopify.routes.root
            ? Shopify.routes.root
            : '/';
        fetch(root + 'cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ items: [{ id: Number(id), quantity: 1 }] })
        })
          .then(function (r) { return r.json(); })
          .then(function () {
            btn.textContent = 'Added';
            document.documentElement.dispatchEvent(new CustomEvent('cart:refresh'));
            setTimeout(function () {
              btn.textContent = btn.getAttribute('data-label') || 'Add to cart';
              btn.disabled = false;
            }, 1200);
          })
          .catch(function () {
            btn.disabled = false;
            window.location.href = root + 'cart/add?id=' + id + '&quantity=1';
          });
      });
    });

    frame();
  }

  document.addEventListener('DOMContentLoaded', boot);
  document.addEventListener('shopify:section:load', boot);
  document.addEventListener('shopify:section:reorder', boot);

  if (document.readyState !== 'loading') boot();
})();
