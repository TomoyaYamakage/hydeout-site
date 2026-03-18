/* ============================================================
   HYDEOUT, Inc. — main.js
   ============================================================ */
'use strict';

/* ---------- Navigation ---------- */
(function () {
  const nav = document.querySelector('.nav');
  const hamburger = document.querySelector('.nav__hamburger');
  const menu = document.querySelector('.nav__menu');

  function onScroll() {
    nav.classList.toggle('is-scrolled', window.scrollY > 20);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (hamburger && menu) {
    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.classList.toggle('is-open');
      menu.classList.toggle('is-open', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('is-open');
        menu.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(function (link) {
    const href = link.getAttribute('href').split('/').pop() || 'index.html';
    if (currentPath === href) link.classList.add('is-active');
  });
})();

/* ---------- Fade-in on scroll ---------- */
(function () {
  const elements = document.querySelectorAll('.fade-in, .slide-in');
  if (!elements.length) return;
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });
  elements.forEach(function (el) { observer.observe(el); });
})();

/* ---------- Hero Canvas – orbital animation ---------- */
(function () {
  var canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  var ctx = canvas.getContext('2d');
  var W, H, dpr;
  var frame = 0;
  var mouseX = 0, mouseY = 0;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    W = canvas.offsetWidth;
    H = canvas.offsetHeight;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);
  }

  window.addEventListener('resize', resize, { passive: true });
  resize();

  canvas.parentElement.addEventListener('mousemove', function (e) {
    var rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  }, { passive: true });

  /* Orbit definitions — centred in right half of screen */
  var orbits = [
    { rxF: 0.28, ryF: 0.22, speed: 0.00018, phase: 0,              tilt: 12,  dotR: 3,   alpha: 0.14 },
    { rxF: 0.38, ryF: 0.30, speed: -0.00013, phase: Math.PI / 2.5, tilt: -18, dotR: 2.5, alpha: 0.10 },
    { rxF: 0.20, ryF: 0.34, speed: 0.00022,  phase: Math.PI,       tilt: 30,  dotR: 2,   alpha: 0.09 },
    { rxF: 0.46, ryF: 0.18, speed: -0.00010, phase: Math.PI * 1.6, tilt: -6,  dotR: 4,   alpha: 0.08 },
  ];

  /* Floating dots */
  var floaters = [
    { xF: 0.72, yF: 0.30, r: 5,  speed: 0.00025, amp: 18, phase: 0 },
    { xF: 0.85, yF: 0.60, r: 3,  speed: 0.00018, amp: 12, phase: 1.2 },
    { xF: 0.58, yF: 0.70, r: 7,  speed: 0.00014, amp: 22, phase: 2.4 },
  ];

  var GOLD_R = 201, GOLD_G = 168, GOLD_B = 76;

  function goldRgba(a) {
    return 'rgba(' + GOLD_R + ',' + GOLD_G + ',' + GOLD_B + ',' + a + ')';
  }

  function drawOrbit(orbit, cx, cy, t) {
    var rx = orbit.rxF * W;
    var ry = orbit.ryF * H;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(orbit.tilt * Math.PI / 180);

    /* Ellipse path */
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = goldRgba(orbit.alpha);
    ctx.lineWidth = 0.8;
    ctx.stroke();

    /* Moving dot */
    var angle = t * orbit.speed * 1000 + orbit.phase;
    var dx = Math.cos(angle) * rx;
    var dy = Math.sin(angle) * ry;

    /* Glow */
    var grad = ctx.createRadialGradient(dx, dy, 0, dx, dy, orbit.dotR * 6);
    grad.addColorStop(0, goldRgba(0.5));
    grad.addColorStop(1, goldRgba(0));
    ctx.beginPath();
    ctx.arc(dx, dy, orbit.dotR * 6, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    /* Core dot */
    ctx.beginPath();
    ctx.arc(dx, dy, orbit.dotR, 0, Math.PI * 2);
    ctx.fillStyle = goldRgba(0.75);
    ctx.fill();

    ctx.restore();
  }

  function drawFloaters(t) {
    floaters.forEach(function (f) {
      var bx = f.xF * W;
      var by = f.yF * H;
      var ox = Math.sin(t * f.speed * 1000 + f.phase) * f.amp;
      var oy = Math.cos(t * f.speed * 700 + f.phase) * f.amp * 0.6;
      var x  = bx + ox;
      var y  = by + oy;

      /* Outer glow */
      var g = ctx.createRadialGradient(x, y, 0, x, y, f.r * 5);
      g.addColorStop(0, goldRgba(0.18));
      g.addColorStop(1, goldRgba(0));
      ctx.beginPath();
      ctx.arc(x, y, f.r * 5, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();

      /* Core */
      ctx.beginPath();
      ctx.arc(x, y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = goldRgba(0.35);
      ctx.fill();

      /* Ring */
      ctx.beginPath();
      ctx.arc(x, y, f.r * 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = goldRgba(0.10);
      ctx.lineWidth = 0.6;
      ctx.stroke();
    });
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);

    /* Subtle mouse-tracking glow */
    if (mouseX > 0) {
      var mg = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 200);
      mg.addColorStop(0, goldRgba(0.04));
      mg.addColorStop(1, goldRgba(0));
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);
    }

    /* Orbit centre — right side of screen */
    var cx = W * 0.68;
    var cy = H * 0.50;

    /* Centre crosshair dot */
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.fillStyle = goldRgba(0.20);
    ctx.fill();

    orbits.forEach(function (orbit) { drawOrbit(orbit, cx, cy, t); });
    drawFloaters(t);

    frame++;
    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
})();

/* ---------- Contact form ---------- */
(function () {
  var form = document.getElementById('contact-form');
  if (!form) return;

  var submitBtn  = form.querySelector('.form__submit');
  var successMsg = document.getElementById('form-success');
  var errorMsg   = document.getElementById('form-error');

  var validators = {
    name:    function (v) { return v.trim().length >= 1 ? '' : 'お名前を入力してください。'; },
    email:   function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : '正しいメールアドレスを入力してください。'; },
    message: function (v) { return v.trim().length >= 10 ? '' : 'お問い合わせ内容を10文字以上ご入力ください。'; },
    privacy: function (v) { return v ? '' : 'プライバシーポリシーへの同意が必要です。'; },
  };

  function showError(field, msg) {
    var wrap = field.closest('.form__group');
    if (!wrap) return;
    var existing = wrap.querySelector('.form__error-msg');
    if (existing) existing.remove();
    if (msg) {
      var span = document.createElement('span');
      span.className = 'form__error-msg';
      span.textContent = msg;
      wrap.appendChild(span);
      field.setAttribute('aria-invalid', 'true');
    } else {
      field.removeAttribute('aria-invalid');
    }
  }

  function validateForm() {
    var valid = true;
    ['name', 'email', 'message'].forEach(function (name) {
      var field = form.elements[name];
      if (!field) return;
      var msg = validators[name](field.value);
      showError(field, msg);
      if (msg) valid = false;
    });
    var privacy = form.elements['privacy'];
    if (privacy) {
      var msg = validators.privacy(privacy.checked);
      showError(privacy, msg);
      if (msg) valid = false;
    }
    return valid;
  }

  form.querySelectorAll('input, textarea').forEach(function (field) {
    field.addEventListener('blur', function () {
      var name = field.name;
      if (validators[name]) {
        var val = field.type === 'checkbox' ? field.checked : field.value;
        showError(field, validators[name](val));
      }
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validateForm()) return;
    submitBtn.disabled = true;
    submitBtn.textContent = '送信中…';
    if (successMsg) successMsg.hidden = true;
    if (errorMsg)   errorMsg.hidden   = true;

    fetch(form.action, {
      method:  'POST',
      body:    new FormData(form),
      headers: { 'Accept': 'application/json' },
    }).then(function (response) {
      if (response.ok) {
        form.reset();
        if (successMsg) { successMsg.hidden = false; successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
      } else { throw new Error('error'); }
    }).catch(function () {
      if (errorMsg) errorMsg.hidden = false;
    }).finally(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = '送信する';
    });
  });
})();
