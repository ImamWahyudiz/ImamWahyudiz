// Canvas starfield: seeded stars with slow twinkle and subtle mouse parallax. Static when `still`.
export function createStarfield(canvas, { still }) {
  const ctx = canvas.getContext('2d');
  let field = [], mx = 0, my = 0, raf = 0, bright = 1, sharp = 1;
  const t0 = performance.now();

  function resize() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    field = Array.from({ length: Math.round((w * h) / 2600) }, () => ({
      x: rnd() * w, y: rnd() * h, r: rnd() ** 3 * 1.3 + 0.25, a: rnd() * 0.6 + 0.2, d: rnd() * 0.8 + 0.2, p: rnd() * 6.28,
    }));
    draw(performance.now());
  }

  function draw(now) {
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const t = (now - t0) / 1000;
    for (const st of field) {
      ctx.globalAlpha = st.a * bright * (still ? 1 : 0.75 + 0.25 * Math.sin(t * st.d * 1.6 + st.p));
      ctx.fillStyle = st.d > 0.85 ? '#cfe9ff' : '#ffffff';
      ctx.beginPath();
      ctx.arc(st.x + mx * st.d * 10, st.y + my * st.d * 10, st.r * (1 + (1 - sharp) * 0.9), 0, 6.283);
      ctx.fill();
    }
    if (!still) raf = requestAnimationFrame(draw);
  }

  if (!still) {
    addEventListener('pointermove', (e) => {
      mx = e.clientX / innerWidth - 0.5;
      my = e.clientY / innerHeight - 0.5;
    });
  }
  // Atmosphere: dim, soft stars near the ground; bright, crisp stars in space (both 0..1).
  function look(b, sh) {
    bright = b; sharp = sh;
    if (still) draw(performance.now());
  }
  return { resize, look };
}
