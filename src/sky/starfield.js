// Canvas starfield: seeded stars with slow twinkle and subtle mouse parallax. Static when `still`.
export function createStarfield(canvas, { still, coarse = false }) {
  const ctx = canvas.getContext('2d');
  let white = [], blue = [], w = 0, h = 0, mx = 0, my = 0, raf = 0, bright = 1, sharp = 1, paused = false, lastDraw = 0;
  const t0 = performance.now();
  // Slow sine twinkle does not need 60fps full-screen canvas uploads; throttle harder on mobile GPUs.
  const minInterval = coarse ? 50 : 33;

  function resize() {
    w = innerWidth; h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, coarse ? 1 : 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    white = []; blue = [];
    const density = coarse ? 3400 : 2600;
    const n = Math.round((w * h) / density);
    for (let i = 0; i < n; i++) {
      const st = { x: rnd() * w, y: rnd() * h, r: rnd() ** 3 * 1.3 + 0.25, a: rnd() * 0.6 + 0.2, d: rnd() * 0.8 + 0.2, p: rnd() * 6.28 };
      (st.d > 0.85 ? blue : white).push(st);
    }
    paint(performance.now());
    schedule();
  }

  function drawGroup(list, color, t, spread) {
    ctx.fillStyle = color;
    for (let i = 0; i < list.length; i++) {
      const st = list[i];
      ctx.globalAlpha = st.a * (still ? 1 : 0.75 + 0.25 * Math.sin(t * st.d * 1.6 + st.p));
      const x = st.x + mx * st.d * 10, y = st.y + my * st.d * 10, r = st.r * spread;
      if (r < 0.9) {
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      } else {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 6.283);
        ctx.fill();
      }
    }
  }

  function paint(now) {
    lastDraw = now;
    ctx.clearRect(0, 0, w, h);
    const t = (now - t0) / 1000;
    const spread = 1 + (1 - sharp) * 0.9;
    drawGroup(white, '#ffffff', t, spread);
    drawGroup(blue, '#cfe9ff', t, spread);
    ctx.globalAlpha = 1;
  }

  function tick(now) {
    raf = 0;
    if (still || paused) return;
    if (now - lastDraw >= minInterval) paint(now);
    raf = requestAnimationFrame(tick);
  }

  function schedule() {
    if (!still && !paused && !raf) raf = requestAnimationFrame(tick);
  }

  if (!still && !coarse) {
    addEventListener('pointermove', (e) => {
      if (!w || !h) return;
      mx = e.clientX / w - 0.5;
      my = e.clientY / h - 0.5;
    }, { passive: true });
  }
  // Atmosphere: dim stars near the ground; bright, crisp stars in space (both 0..1).
  // Drive brightness via compositor opacity during paused transitions (zero canvas redraws mid-ascent).
  function look(b, sh) {
    bright = b; sharp = sh;
    canvas.style.opacity = b;
    if (still) paint(performance.now());
  }
  // Pause continuous canvas uploads during heavy CSS transforms (e.g., ascent or constellation zoom).
  function setPaused(on) {
    if (on === paused) return;
    paused = on;
    if (paused) { cancelAnimationFrame(raf); raf = 0; }
    else { paint(performance.now()); schedule(); }
  }
  return { resize, look, setPaused };
}
