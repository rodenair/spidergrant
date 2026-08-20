/* A web, built the way a spider builds one: radials first, then the spiral.
   Verlet points, distance constraints, and a pointer that tugs the strands.
   No library. Degrades to a single static draw when motion is unwelcome. */
(function () {
  "use strict";

  var canvas = document.getElementById("web-canvas");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var RADIALS = 17;
  var RINGS = 9;
  var ITER = 3;
  var TUG = 118;          // px radius the pointer influences
  var SAG = 0.014;        // a strand is never quite level

  var points = [];
  var sticks = [];
  var W = 0, H = 0, dpr = 1;
  var inked = 0;          // how many strands have been laid down
  var frame = null;
  var onscreen = true;
  var ink = "#191713";
  var accent = "#c9202a";

  var pointer = { x: -9999, y: -9999, dx: 0, dy: 0, live: false };

  /* deterministic wobble, so a strand keeps the same hand-drawn kink */
  function wobble(i) {
    var n = Math.sin(i * 12.9898) * 43758.5453;
    return n - Math.floor(n) - 0.5;
  }

  function readInk() {
    var s = getComputedStyle(document.documentElement);
    ink = (s.getPropertyValue("--ink") || "#191713").trim();
    accent = (s.getPropertyValue("--red") || "#c9202a").trim();
  }

  function build() {
    points = [];
    sticks = [];

    var cx = W * 0.54;
    var cy = H * 0.46;
    var reach = Math.max(W, H) * 0.66;

    // hub
    points.push({ x: cx, y: cy, ox: cx, oy: cy, pin: true });

    /* Each radial gets its own reach, so the web ends up lopsided the way one
       spun into an awkward corner does, rather than a mandala. The last ring
       is a set of long guy-lines running off the frame to their anchors. */
    var span = [];
    for (var a0 = 0; a0 < RADIALS; a0++) span.push(1 + wobble(a0 * 17) * 0.62);

    for (var r = 1; r <= RINGS; r++) {
      var t = r / RINGS;
      var rad = reach * Math.pow(t, 1.38);
      var guy = r === RINGS ? 1.9 : 1;          // outermost = anchor lines
      for (var a = 0; a < RADIALS; a++) {
        var ang = (a / RADIALS) * Math.PI * 2 + wobble(a * 3 + r) * 0.06;
        var jitter = 1 + wobble(a * 7 + r * 11) * 0.06;
        var reachA = rad * span[a] * jitter * guy;
        var x = cx + Math.cos(ang) * reachA;
        var y = cy + Math.sin(ang) * reachA * 0.9;
        points.push({ x: x, y: y, ox: x, oy: y, pin: r === RINGS });
      }
    }

    var idx = function (r, a) {
      return r === 0 ? 0 : 1 + (r - 1) * RADIALS + ((a + RADIALS) % RADIALS);
    };

    // radials: hub outward
    for (var a2 = 0; a2 < RADIALS; a2++) {
      for (var r2 = 1; r2 <= RINGS; r2++) link(idx(r2 - 1, a2), idx(r2, a2));
    }
    // spiral: from ring 3 out to the frame ring, leaving the hub open
    for (var r3 = 3; r3 <= RINGS - 1; r3++) {
      for (var a3 = 0; a3 < RADIALS; a3++) link(idx(r3, a3), idx(r3, a3 + 1));
    }

    function link(i, j) {
      var p = points[i], q = points[j];
      sticks.push({
        a: i, b: j,
        len: Math.hypot(p.x - q.x, p.y - q.y),
        k: wobble(sticks.length) // per-strand hand wobble
      });
    }
  }

  function size() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(rect.width, 1);
    H = Math.max(rect.height, 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function step() {
    var i, p;
    for (i = 0; i < points.length; i++) {
      p = points[i];
      if (p.pin) continue;
      var vx = (p.x - p.ox) * 0.955;
      var vy = (p.y - p.oy) * 0.955;
      p.ox = p.x; p.oy = p.y;
      p.x += vx;
      p.y += vy + SAG;

      if (pointer.live) {
        var dx = p.x - pointer.x, dy = p.y - pointer.y;
        var d = Math.hypot(dx, dy);
        if (d < TUG) {
          var pull = (1 - d / TUG) * 0.55;
          p.x += pointer.dx * pull;
          p.y += pointer.dy * pull;
        }
      }
    }

    for (var it = 0; it < ITER; it++) {
      for (i = 0; i < sticks.length; i++) {
        var s = sticks[i], a = points[s.a], b = points[s.b];
        var ddx = b.x - a.x, ddy = b.y - a.y;
        var dist = Math.hypot(ddx, ddy) || 0.0001;
        var diff = ((s.len - dist) / dist) * 0.5;
        var ox = ddx * diff, oy = ddy * diff;
        if (!a.pin) { a.x -= ox; a.y -= oy; }
        if (!b.pin) { b.x += ox; b.y += oy; }
      }
    }

    pointer.dx *= 0.82;
    pointer.dy *= 0.82;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";

    var count = Math.min(Math.floor(inked), sticks.length);
    for (var i = 0; i < count; i++) {
      var s = sticks[i], a = points[s.a], b = points[s.b];
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      var nx = -(b.y - a.y), ny = b.x - a.x;
      var nl = Math.hypot(nx, ny) || 1;
      var bow = s.k * 7;

      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(mx + (nx / nl) * bow, my + (ny / nl) * bow, b.x, b.y);
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.2 + Math.abs(s.k) * 0.26;
      ctx.lineWidth = 0.8 + Math.abs(s.k) * 1.3;
      ctx.stroke();
    }

    // a couple of anchor beads where the spiral meets a radial
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = accent;
    for (var j = 1; j < points.length; j += 23) {
      if (j >= points.length) break;
      ctx.beginPath();
      ctx.arc(points[j].x, points[j].y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    if (onscreen) {
      step();
      if (inked < sticks.length) inked += sticks.length / 70;
      draw();
    }
    frame = requestAnimationFrame(loop);
  }

  function track(e) {
    var rect = canvas.getBoundingClientRect();
    var x = e.clientX - rect.left, y = e.clientY - rect.top;
    if (pointer.live) { pointer.dx = x - pointer.x; pointer.dy = y - pointer.y; }
    pointer.x = x; pointer.y = y;
    pointer.live = true;
  }

  readInk();
  size();

  if (reduced) {
    for (var n = 0; n < 90; n++) step();
    inked = sticks.length;
    draw();
  } else {
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("pointerleave", function () { pointer.live = false; });
    document.addEventListener("visibilitychange", function () {
      onscreen = !document.hidden;
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        onscreen = entries[0].isIntersecting && !document.hidden;
      }, { threshold: 0 }).observe(canvas);
    }
    loop();
  }

  var resizing;
  window.addEventListener("resize", function () {
    clearTimeout(resizing);
    resizing = setTimeout(function () {
      var was = inked >= sticks.length;
      size();
      inked = was ? sticks.length : 0;
      if (reduced) { for (var n = 0; n < 90; n++) step(); inked = sticks.length; draw(); }
    }, 180);
  });

  document.addEventListener("edition:change", function () {
    readInk();
    if (reduced) draw();
  });
})();
