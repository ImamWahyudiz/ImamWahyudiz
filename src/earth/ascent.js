import { sectionIdFromHash } from '../sky/route.js';

// Ascent: a pure p -> scene mapping plus the input driver that moves p (0 = on Earth, 1 = in the sky).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// Sky gradient keyframes (top -> horizon): dusk, deep violet night, near-black, void. No daylight blues.
const KEYS = [
  { at: 0, stops: ['#070a22', '#1a1a52', '#5a3478', '#b25a7a'] },
  { at: 0.45, stops: ['#04061a', '#0a0b30', '#1a1048', '#3a1a58'] },
  { at: 0.75, stops: ['#04060d', '#050718', '#0a0a24', '#140e30'] },
  { at: 1, stops: ['#04060d', '#04060d', '#04060d', '#04060d'] },
];

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => lerp(v, y[i], t))); };

function stopsAt(p) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].at) i++;
  const a = KEYS[i], b = KEYS[i + 1], t = smooth((p - a.at) / (b.at - a.at));
  return a.stops.map((c, n) => mix(c, b.stops[n], t));
}

/*
 * p 0 -> 0.4  camera rises: billboard, road, trees and skyline slide down and fade; nothing of the ground is left at 0.4
 * p 0.4 -> 0.75  only then the planet limb (night side, city lights, blue atmosphere, sunrise edge) fades in and drops
 * p 0.75 -> 1  the limb leaves the bottom edge, stars sharpen, silhouettes resolve into the real constellations
 */
const LIMB_IN = 0.4; // the limb never shows while any ground layer does
export function ascentState(input) {
  const p = clamp(Number.isFinite(input) ? input : 0);
  const exit = smooth(clamp((p - 0.75) / 0.25));
  return {
    groundY: Math.pow(clamp(p / LIMB_IN), 1.8), // 1 = near ground, road and billboard fully off-screen
    groundAlpha: 1 - smooth(clamp((p - 0.28) / (LIMB_IN - 0.28))),
    haze: smooth(clamp(1 - Math.abs(p - 0.55) / 0.3)), // brief brightening of the thin air layer, peaks at 0.55
    glow: 1 - smooth(clamp(p / 0.4)), // orange horizon band
    farAlpha: 1 - smooth(clamp((p - 0.1) / (LIMB_IN - 0.1))), // flat far plain and skyline fade before the limb arrives
    limbY: 0.6 + 0.08 * smooth(clamp(p / LIMB_IN)) + 0.27 * smooth(clamp((p - LIMB_IN) / 0.4)) + 0.35 * exit, // apex, fraction of vh
    limbR: Math.min(30, 1 / (0.033 + 0.82 * smooth(clamp(p / 0.8)))), // curvature radius in viewport widths
    limbAlpha: smooth(clamp((p - LIMB_IN) / 0.1)) * (1 - smooth(clamp((p - 0.9) / 0.1))),
    limbGlow: smooth(clamp((p - LIMB_IN) / 0.1)) * (1 - smooth(clamp((p - 0.8) / 0.2))),
    lineAlpha: lerp(0.6, 1, smooth(clamp(p / 0.25))), // constellation lines, dimmed from the ground
    skyStops: stopsAt(p),
    starAlpha: lerp(0.5, 1, smooth(p)),
    constellationAlpha: lerp(0.45, 1, smooth(clamp((p - 0.35) / 0.6))),
    labelsOn: p >= 0.92,
    skyInteractive: p >= 1,
  };
}

const WHEEL_LEAVE = 150; // px of upward wheel travel needed to leave the sky root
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
  let p = start, target = start, raf = 0, last = 0, idle = 0, drag = null, lock = 0, wheelAcc = 0, wheelAt = 0;

  const emit = (prev) => {
    onChange(p);
    if (prev < 1 && p >= 1) onArrive();
    else if (prev >= 1 && p < 1) onLeave();
  };

  function frame(now) {
    raf = 0;
    const prev = p;
    p = stepProgress(p, target, Math.max(0, Math.min(now - last, 64)));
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
    if (!owns(dy)) { wheelAcc = 0; return; }
    e.preventDefault();
    // At the sky root one stray notch must not descend: upward scrolling has to add up first (it resets after a pause).
    if (p >= 1 && target >= 1) {
      const now = performance.now();
      wheelAcc = now - wheelAt > 400 ? dy : wheelAcc + dy;
      wheelAt = now;
      if (wheelAcc > -WHEEL_LEAVE) return;
    }
    wheelAcc = 0;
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
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const plain = !e.target.closest?.('a, button');
    const down = e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && plain);
    const up = e.key === 'ArrowUp' || e.key === 'PageUp';
    if (!down && !up) return;
    e.preventDefault(); // the ascent owns these keys, so the page never scrolls as well
    if (down && p < 1) to(1);
    else if (up && p > 0) to(0);
  };

  const onHash = () => { if (sectionIdFromHash(location.hash)) to(1, true); };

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
