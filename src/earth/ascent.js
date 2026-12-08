// Ascent: a pure p -> scene mapping plus the input driver that moves p (0 = on Earth, 1 = in the sky).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// Sky gradient keyframes (top -> horizon): twilight, deep blue, void.
const KEYS = [
  { at: 0, stops: ['#070a22', '#1a1a52', '#5a3478', '#b25a7a'] },
  { at: 0.5, stops: ['#04081c', '#081640', '#0e2d6a', '#1c4a86'] },
  { at: 1, stops: ['#04060d', '#04060d', '#04060d', '#04060d'] },
];

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => lerp(v, y[i], t))); };

function stopsAt(p) {
  const i = p < KEYS[1].at ? 0 : 1;
  const a = KEYS[i], b = KEYS[i + 1], t = smooth((p - a.at) / (b.at - a.at));
  return a.stops.map((c, n) => mix(c, b.stops[n], t));
}

export function ascentState(input) {
  const p = clamp(Number.isFinite(input) ? input : 0);
  const haze = clamp(1 - Math.abs(p - 0.6) / 0.4);
  return {
    groundY: smooth(clamp(p / 0.55)), // 1 = ground, road and billboard fully off-screen
    haze: smooth(haze), // atmosphere layer, peaks at p = 0.6
    glow: 1 - smooth(clamp(p / 0.7)), // orange horizon band
    skyStops: stopsAt(p),
    starAlpha: lerp(0.5, 1, smooth(p)),
    constellationAlpha: lerp(0.3, 1, smooth(p)),
    labelsOn: p >= 0.92,
    skyInteractive: p >= 1,
  };
}

const MAX_SPEED = 1 / 1500; // a full ascent takes at least 1.5 s however hard the input
// One animation step toward `target`: exponential ease with a speed cap, landing exactly.
export function stepProgress(p, target, dt) {
  const d = (target - p) * (1 - Math.exp(-dt / 140));
  const cap = dt * MAX_SPEED;
  const next = p + clamp(d, -cap, cap);
  return Math.abs(target - next) < 0.002 ? target : next;
}

// Wheel, touch and keys drive p. A section being open (#/id) hands wheel and touch to the panel.
export function createAscent({ reduced, start = 0, sectionOpen, onChange, onArrive, onLeave }) {
  let p = start, target = start, raf = 0, last = 0, idle = 0, drag = null, lock = 0;

  const emit = (prev) => {
    onChange(p);
    if (prev < 1 && p >= 1) onArrive();
    else if (prev >= 1 && p < 1) onLeave();
  };

  function frame(now) {
    raf = 0;
    const prev = p;
    p = stepProgress(p, target, Math.min(now - last, 64));
    last = now;
    emit(prev);
    if (p !== target) raf = requestAnimationFrame(frame);
  }

  function to(v, instant) {
    target = clamp(v);
    if (reduced || instant) {
      cancelAnimationFrame(raf); raf = 0;
      const prev = p; p = target; emit(prev);
    } else if (!raf && p !== target) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  // Wheel and touch deltas move the target; a short pause after the input finishes the move near either end.
  function nudge(dp) {
    if (reduced) {
      if (performance.now() < lock) return;
      if (dp > 0 && p < 1) { lock = performance.now() + 600; to(1); }
      else if (dp < 0 && p >= 1) { lock = performance.now() + 600; to(0); }
      return;
    }
    to(target + dp);
    clearTimeout(idle);
    idle = setTimeout(() => { if (target >= 0.9) to(1); else if (target <= 0.04) to(0); }, 260);
  }

  // Own the gesture while we are off the sky root; at the root only an upward scroll (descend) counts.
  const owns = (dir) => !sectionOpen() && (p < 1 || target < 1 || dir < 0);

  const onWheel = (e) => {
    if (e.ctrlKey || e.deltaY === 0) return;
    const H = innerHeight;
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * H : e.deltaY;
    if (!owns(dy)) return;
    e.preventDefault();
    nudge(dy / (2 * H));
  };

  const onTouchStart = (e) => { drag = !sectionOpen() && e.touches.length === 1 ? { y: e.touches[0].clientY, acc: 0 } : null; };
  const onTouchMove = (e) => {
    if (!drag || e.touches.length !== 1) return;
    const y = e.touches[0].clientY, dy = drag.y - y;
    drag.y = y; drag.acc += dy;
    // Finger up = scroll down = ascend. At the sky root a swipe must travel 14px down so taps never descend.
    if (p >= 1 && target >= 1 && drag.acc > -14) return;
    if (!owns(dy)) return;
    if (e.cancelable) e.preventDefault();
    nudge(dy / (1.5 * innerHeight));
  };
  const onTouchEnd = () => { drag = null; };

  const onKey = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || sectionOpen()) return;
    const plain = !e.target.closest?.('a, button, input, textarea, select, [contenteditable]');
    if ((e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && plain)) && p < 1) { e.preventDefault(); to(1); }
    else if ((e.key === 'ArrowUp' || e.key === 'PageUp') && p > 0) { e.preventDefault(); to(0); }
  };

  const onHash = () => { if (/^#\/?\w/.test(location.hash)) to(1, true); };

  addEventListener('wheel', onWheel, { passive: false });
  addEventListener('touchstart', onTouchStart, { passive: true });
  addEventListener('touchmove', onTouchMove, { passive: false });
  addEventListener('touchend', onTouchEnd);
  addEventListener('touchcancel', onTouchEnd);
  addEventListener('keydown', onKey);
  addEventListener('hashchange', onHash);

  return {
    get p() { return p; },
    to,
    emit: () => emit(p),
    destroy() {
      cancelAnimationFrame(raf); clearTimeout(idle);
      removeEventListener('wheel', onWheel);
      removeEventListener('touchstart', onTouchStart);
      removeEventListener('touchmove', onTouchMove);
      removeEventListener('touchend', onTouchEnd);
      removeEventListener('touchcancel', onTouchEnd);
      removeEventListener('keydown', onKey);
      removeEventListener('hashchange', onHash);
    },
  };
}
