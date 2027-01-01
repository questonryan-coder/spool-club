/* Spool Club — New Year Fireworks Week
   Seasonal sky show for Jan 1–7, 2027 (America/Phoenix). Outside that
   window this file is a complete no-op — it retires itself.

   Driven, not looped (effects law): volleys fire on events — arriving at
   the hub, winning a race. While the hub is on screen the sky gets sparse,
   randomized ambient bursts; the moment you leave the hub, it stops.
   During a live race (body.race-live) the sky stays clear.

   Zero idle cost: the render loop stops when no particles are alive.
   Pointer-transparent: the canvas never takes a tap. */
(function () {
  'use strict';

  // ---- Season window: Jan 1–7, 2027, Phoenix local date ----
  function phoenixToday() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Phoenix', year: 'numeric', month: '2-digit', day: '2-digit'
      }).formatToParts(new Date());
      var y = 0, m = 0, d = 0, i;
      for (i = 0; i < parts.length; i++) {
        if (parts[i].type === 'year') y = +parts[i].value;
        else if (parts[i].type === 'month') m = +parts[i].value;
        else if (parts[i].type === 'day') d = +parts[i].value;
      }
      return y * 10000 + m * 100 + d;
    } catch (e) { return 0; }
  }
  var today = phoenixToday();
  if (today < 20270101 || today > 20270107) return;

  var reduced = false;
  try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var COLORS = ['#ffd76a', '#ffb347', '#ff7847', '#ffffff', '#ff4d4d', '#7dff8a', '#ffe9c9'];
  var MAX_PARTICLES = 260;

  var canvas = null, ctx = null, W = 0, H = 0, dpr = 1;
  var rockets = [], sparks = [], rafId = 0, running = false;
  var scene = 'hub';           // 'hub' | 'race' | 'other' — set by the host game
  var ambientTimer = 0;

  function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.id = 'spool-fireworks';
    canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:55;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }
  function resize() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function startLoop() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(tick);
  }
  function stopLoop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    if (ctx) ctx.clearRect(0, 0, W, H);
  }

  function launch(x) {
    ensureCanvas();
    var targetY = H * (0.14 + Math.random() * 0.26);
    rockets.push({
      x: (typeof x === 'number') ? x : W * (0.12 + Math.random() * 0.76),
      y: H + 6,
      vy: -(H * 0.011 + Math.random() * H * 0.004),
      targetY: targetY,
      color: COLORS[(Math.random() * COLORS.length) | 0]
    });
    startLoop();
  }

  function explode(r) {
    var n = 46 + ((Math.random() * 30) | 0);
    var room = MAX_PARTICLES - sparks.length;
    if (room <= 0) return;
    if (n > room) n = room;
    for (var i = 0; i < n; i++) {
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.12;
      var sp = 1.4 + Math.random() * 3.4;
      sparks.push({
        x: r.x, y: r.y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: 1, decay: 0.008 + Math.random() * 0.010,
        size: 1.3 + Math.random() * 1.7,
        color: Math.random() < 0.22 ? '#ffffff' : r.color
      });
    }
  }

  function tick() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    var i, p;
    for (i = rockets.length - 1; i >= 0; i--) {
      p = rockets[i];
      p.y += p.vy;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 6.2832); ctx.fill();
      if (p.y <= p.targetY) { rockets.splice(i, 1); explode(p); }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      p = sparks[i];
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.028;              // gravity
      p.vx *= 0.985; p.vy *= 0.992; // drag
      p.life -= p.decay;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life + 0.4, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (rockets.length || sparks.length) {
      rafId = requestAnimationFrame(tick);
    } else {
      stopLoop();
    }
  }

  // ---- Public API ----
  function burst(n) {
    if (document.hidden) return;
    var count = reduced ? Math.min(n || 1, 2) : (n || 1);
    for (var i = 0; i < count; i++) {
      (function (k) { setTimeout(function () { launch(); }, k * 160); })(i);
    }
  }
  function celebrate() { burst(5); }   // race-win volley

  function scheduleAmbient() {
    clearTimeout(ambientTimer);
    if (scene !== 'hub' || reduced) return;
    var gap = 16000 + Math.random() * 24000;   // sparse: one burst every ~16–40s
    ambientTimer = setTimeout(function () {
      if (scene === 'hub' && !document.hidden && !document.body.classList.contains('race-live')) {
        burst(Math.random() < 0.3 ? 2 : 1);
      }
      scheduleAmbient();
    }, gap);
  }
  function setScene(next) {
    scene = next;
    if (scene === 'hub') {
      burst(2);               // arrival volley
      scheduleAmbient();
    } else {
      clearTimeout(ambientTimer);
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { clearTimeout(ambientTimer); }
    else if (scene === 'hub') { scheduleAmbient(); }
  });

  window.SpoolFireworks = { burst: burst, celebrate: celebrate, setScene: setScene };

  // Boot: the game opens on the home/hub screen.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setScene('hub'); });
  } else {
    setScene('hub');
  }
})();
