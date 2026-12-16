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
 * p 0 -> 0.4  camera rises: billboard, road, trees and skyline slide down and fade; twilight clouds sweep down
 * p 0.4 -> 0.75  stratospheric veil hands off into the planet limb, which bends from flat horizon into an orbital arc
 * p 0.75 -> 1  the limb leaves the bottom edge, stars sharpen, silhouettes resolve into the real constellations
 */
const LIMB_IN = 0.4; // the limb never shows while any ground layer does
export function ascentState(input) {
  const p = clamp(Number.isFinite(input) ? input : 0);
  const limbDrop = clamp((p - LIMB_IN) / (1 - LIMB_IN));
  const limbIn = smooth(clamp((p - LIMB_IN) / 0.15));
  // Horizon stays nearly flat until the limb actually appears, then bends smoothly into a planetary curve.
  const curve = 0.033 + 0.047 * smooth(clamp(p / LIMB_IN)) + 0.78 * Math.pow(smooth(clamp((p - LIMB_IN) / 0.48)), 1.35);
  return {
    groundY: Math.pow(clamp(p / LIMB_IN), 1.8), // 1 = near ground, road and billboard fully off-screen
    groundAlpha: 1 - smooth(clamp((p - 0.28) / (LIMB_IN - 0.28))),
    haze: smooth(clamp(1 - Math.abs(p - 0.55) / 0.3)), // brief brightening of the thin air layer, peaks at 0.55
    cloudAlpha: smooth(clamp((p - 0.14) / 0.2)) * (1 - smooth(clamp((p - 0.42) / 0.24))), // high-altitude cloud deck passing beneath the camera
    cloudY: clamp((p - 0.1) / 0.6), // vertical travel of cloud wisps during atmospheric climb
    atmoVeil: smooth(clamp((p - 0.2) / 0.2)) * (1 - smooth(clamp((p - 0.44) / 0.18))), // stratospheric horizon scatter bridging dusk to orbital limb
    glow: 1 - smooth(clamp(p / 0.4)), // orange horizon band
    farAlpha: 1 - smooth(clamp((p - 0.1) / (LIMB_IN - 0.1))), // flat far plain and skyline fade before the limb arrives
    limbY: 0.6 + 0.06 * smooth(clamp(p / LIMB_IN)) + 0.64 * Math.pow(limbDrop, 1.35), // single continuous drop, no mid-exit stall
    limbR: Math.min(30, 1 / curve), // curvature radius in viewport widths
    limbAlpha: limbIn * (1 - smooth(clamp((p - 0.9) / 0.1))),
    limbGlow: limbIn * (1 - smooth(clamp((p - 0.8) / 0.2))),
    flareAlpha: smooth(clamp((p - 0.46) / 0.18)) * (1 - smooth(clamp((p - 0.8) / 0.2))),
    lineAlpha: lerp(0.6, 1, smooth(clamp(p / 0.25))), // constellation lines, dimmed from the ground
    skyStops: stopsAt(p),
    starAlpha: lerp(0.5, 1, smooth(p)),
    constellationAlpha: lerp(0.45, 1, smooth(clamp((p - 0.35) / 0.6))),
    labelsOn: p >= 0.92,
    skyInteractive: p >= 1,
  };
}

const WHEEL_ENTER = 60; // px of downward wheel travel needed to ascend from Earth
const WHEEL_LEAVE = 150; // px of upward wheel travel needed to leave the sky root
const TOUCH_ENTER = 28; // px of upward swipe needed to ascend from Earth
const TOUCH_LEAVE = 36; // px of downward swipe needed to leave the sky root
const MAX_SPEED = 1 / 2200; // a full ascent takes at least ~2.2 s so the atmospheric climb reads clearly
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

  // Commit-on-scroll: crossing a small threshold always completes the move to 0 or 1 so users never get stuck mid-air.
  function commit(dest) {
    if (reduced) {
      if (performance.now() < lock) return;
      if (dest !== p) { lock = performance.now() + 600; to(dest); }
      return;
    }
    if (target !== dest) to(dest);
  }

  // Own the gesture while we are off the sky root; at the root only a downward scroll (descend) counts.
  const owns = (dir) => !sectionOpen() && (p < 1 || target < 1 || dir > 0);

  const onWheel = (e) => {
    if (e.ctrlKey || e.deltaY === 0) return;
    const H = innerHeight;
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * H : e.deltaY;
    if (!owns(dy)) { wheelAcc = 0; return; }
    e.preventDefault();
    const now = performance.now();
    // Reset accumulation after a pause or direction flip.
    wheelAcc = now - wheelAt > 400 || (wheelAcc !== 0 && Math.sign(wheelAcc) !== Math.sign(dy)) ? dy : wheelAcc + dy;
    wheelAt = now;
    // Scroll up (dy < 0) ascends to the sky; scroll down (dy > 0) descends back to Earth.
    if (dy < 0 && target < 1 && wheelAcc <= -WHEEL_ENTER) {
      wheelAcc = 0;
      commit(1);
    } else if (dy > 0 && target > 0) {
      const need = p >= 1 && target >= 1 ? WHEEL_LEAVE : WHEEL_ENTER;
      if (wheelAcc >= need) {
        wheelAcc = 0;
        commit(0);
      }
    }
  };

  const onTouchStart = (e) => { drag = !sectionOpen() && e.touches.length === 1 ? { y: e.touches[0].clientY, acc: 0 } : null; };
  const onTouchMove = (e) => {
    if (!drag || e.touches.length !== 1) return;
    const y = e.touches[0].clientY, dy = drag.y - y;
    drag.y = y; drag.acc += dy;
    // Drag down (dy < 0, scroll up) ascends to the sky; drag up (dy > 0, scroll down) descends to Earth.
    // At the sky root a swipe must travel TOUCH_LEAVE px up so taps never descend.
    if (p >= 1 && target >= 1 && drag.acc < TOUCH_LEAVE) return;
    if (!owns(dy)) return;
    if (e.cancelable) e.preventDefault();
    if (drag.acc <= -TOUCH_ENTER && target < 1) {
      drag.acc = 0;
      commit(1);
    } else if (drag.acc >= TOUCH_LEAVE && target > 0) {
      drag.acc = 0;
      commit(0);
    }
  };
  const onTouchEnd = () => { drag = null; };

  const onKey = (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || sectionOpen()) return;
    if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    const plain = !e.target.closest?.('a, button');
    const up = e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && plain);
    const down = e.key === 'ArrowDown' || e.key === 'PageDown';
    if (!down && !up) return;
    e.preventDefault(); // the ascent owns these keys, so the page never scrolls as well
    if (up && p < 1) to(1);
    else if (down && p > 0) to(0);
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
    get target() { return target; },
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
