// Canvas starfield: seeded stars with slow twinkle and subtle mouse parallax. Static when `still`.
export function createStarfield(canvas, { still }) {
  const ctx = canvas.getContext('2d');
  let white = [], blue = [], w = 0, h = 0, mx = 0, my = 0, raf = 0, bright = 1, sharp = 1;
  const t0 = performance.now();

  function resize() {
    w = innerWidth; h = innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let s = 7;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    white = []; blue = [];
    const n = Math.round((w * h) / 2600);
    for (let i = 0; i < n; i++) {
      const st = { x: rnd() * w, y: rnd() * h, r: rnd() ** 3 * 1.3 + 0.25, a: rnd() * 0.6 + 0.2, d: rnd() * 0.8 + 0.2, p: rnd() * 6.28 };
      (st.d > 0.85 ? blue : white).push(st);
    }
    draw(performance.now());
  }

  function drawGroup(list, color, t, spread) {
    ctx.fillStyle = color;
    for (let i = 0; i < list.length; i++) {
      const st = list[i];
      ctx.globalAlpha = st.a * bright * (still ? 1 : 0.75 + 0.25 * Math.sin(t * st.d * 1.6 + st.p));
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

  function draw(now) {
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, w, h);
    const t = (now - t0) / 1000;
    const spread = 1 + (1 - sharp) * 0.9;
    drawGroup(white, '#ffffff', t, spread);
    drawGroup(blue, '#cfe9ff', t, spread);
    ctx.globalAlpha = 1;
    if (!still) raf = requestAnimationFrame(draw);
  }

  if (!still) {
    addEventListener('pointermove', (e) => {
      if (!w || !h) return;
      mx = e.clientX / w - 0.5;
      my = e.clientY / h - 0.5;
    }, { passive: true });
  }
  // Atmosphere: dim, soft stars near the ground; bright, crisp stars in space (both 0..1).
  function look(b, sh) {
    bright = b; sharp = sh;
    if (still) draw(performance.now());
  }
  return { resize, look };
}
