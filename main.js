/* 307 Diesel Performance — main.js */
(function () {
  'use strict';

  var nav    = document.getElementById('nav');
  var toggle = document.querySelector('.nav-toggle');
  var links  = document.querySelector('.nav-links');

  // ── Nav: scroll solid state ──────────────────────────────────
  window.addEventListener('scroll', function () {
    nav.classList.toggle('solid', window.scrollY > 40);
  }, { passive: true });

  // Bootstrap solid state in case page loads scrolled
  nav.classList.toggle('solid', window.scrollY > 40);

  // ── Mobile nav toggle ─────────────────────────────────────────
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target)) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ── Scroll reveal ─────────────────────────────────────────────
  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.07 });

  document.querySelectorAll('.reveal').forEach(function (el) {
    revealObs.observe(el);
  });

  // Stagger delays for grid children
  document.querySelectorAll('.service-card').forEach(function (el, i) {
    el.style.transitionDelay = (i * 0.065) + 's';
  });
  document.querySelectorAll('.testimonial-card').forEach(function (el, i) {
    el.style.transitionDelay = (i * 0.1) + 's';
  });
  document.querySelectorAll('.stat-item').forEach(function (el, i) {
    el.style.transitionDelay = (i * 0.08) + 's';
  });

  // ── Animated stat counters ────────────────────────────────────
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function runCounter(el) {
    var target   = parseInt(el.getAttribute('data-target'), 10);
    var suffix   = el.getAttribute('data-suffix') || '';
    var duration = 1500;
    var start    = performance.now();

    (function tick(now) {
      var elapsed  = now - start;
      var progress = Math.min(elapsed / duration, 1);
      el.textContent = Math.round(easeOutCubic(progress) * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    })(start);
  }

  var counterObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        runCounter(entry.target);
        counterObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });

  document.querySelectorAll('.stat-num').forEach(function (el) {
    counterObs.observe(el);
  });

  // ── Canvas ember particles (hero) ─────────────────────────────
  var canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  // Respect reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ctx = canvas.getContext('2d');
  var W, H, raf;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // Particle factory
  function spawn() {
    return {
      x:       Math.random() * W * 0.45,
      y:       H + 10,
      vx:      (Math.random() - 0.5) * 0.45,
      vy:      -(Math.random() * 1.1 + 0.35),
      r:       Math.random() * 1.6 + 0.3,
      life:    0,
      maxLife: Math.random() * 160 + 80,
      hue:     Math.random() * 22 + 12   // orange band
    };
  }

  var particles = [];
  for (var i = 0; i < 65; i++) {
    var p = spawn();
    p.y    = Math.random() * H;   // pre-scatter on first load
    p.life = Math.floor(Math.random() * p.maxLife);
    particles.push(p);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    for (var j = 0; j < particles.length; j++) {
      var pt = particles[j];
      var alpha = Math.sin((pt.life / pt.maxLife) * Math.PI) * 0.45;

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fillStyle = 'hsla(' + pt.hue + ', 88%, 62%, ' + alpha + ')';
      ctx.fill();

      pt.x   += pt.vx;
      pt.y   += pt.vy;
      pt.life += 1;

      if (pt.life >= pt.maxLife) particles[j] = spawn();
    }

    raf = requestAnimationFrame(draw);
  }

  draw();

  // Pause canvas when hero is off-screen to save CPU
  var heroEl = document.getElementById('hero');
  if (heroEl) {
    var heroObs = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        if (!raf) draw();
      } else {
        cancelAnimationFrame(raf);
        raf = null;
      }
    });
    heroObs.observe(heroEl);
  }

}());
