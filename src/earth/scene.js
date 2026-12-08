import './earth.css';
import { profile } from '../data/profile.js';
import { esc } from '../lib/esc.js';
import { ascentState, createAscent } from './ascent.js';
import { mountCars } from './cars.js';
import { sectionIdFromHash } from '../sky/route.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Seeded so the skyline is the same on every visit.
const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// A small city on a 600x150 chart: low blocks, two towers with antennas, a few lit windows.
function skyline() {
  const r = rng(11);
  let x = 14, out = '', win = '';
  while (x < 586) {
    const w = 16 + r() * 22, tower = x > 250 && x < 400 && w > 30;
    const h = tower ? 92 + r() * 30 : 24 + r() * 48;
    out += `<rect x="${x.toFixed(1)}" y="${(150 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
    if (tower) out += `<rect x="${(x + w / 2 - 0.8).toFixed(1)}" y="${(150 - h - 14).toFixed(1)}" width="1.6" height="14"/>`;
    for (let wy = 150 - h + 8; wy < 142; wy += 9) {
      for (let wx = x + 4; wx < x + w - 5; wx += 7) if (r() < 0.16) win += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="2.2" height="3"/>`;
    }
    x += w + 2 + r() * 6;
  }
  return `<svg class="e-skyline" viewBox="0 0 600 150" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <g fill="#241d54">${out}</g><g fill="#ffd28a" opacity=".7">${win}</g></svg>`;
}

// Mesquite-style flat-topped trees: a broad canopy of three overlapping lobes on a thin trunk.
function trees() {
  const t = ([x, s]) => `<g transform="translate(${x} 60) scale(${s})">
    <rect x="-1.4" y="-16" width="2.8" height="16"/>
    <ellipse cx="0" cy="-20" rx="15" ry="6"/><ellipse cx="-10" cy="-16" rx="9" ry="4.5"/><ellipse cx="11" cy="-17" rx="10" ry="4.5"/></g>`;
  const at = [[120, 0.8], [210, 1.1], [470, 0.7], [610, 1], [700, 0.6], [1010, 0.9], [1140, 0.65], [1330, 1.05], [1470, 0.75]];
  return `<svg class="e-trees" viewBox="0 0 1600 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#1a1542">${at.map(t).join('')}</g></svg>`;
}

// The night side of the planet seen from orbit. Everything is placed along the limb by (s, d): s is the offset from
// the screen centre in viewport widths, d the depth below the limb in px. The atmosphere is one radial gradient
// whose stops are recomputed each frame (a blur filter is far too costly on a circle this large).
const ATM = 210; // px of atmosphere above the limb
const GLOW = [[0, '#a8dcff', 1], [5, '#62afff', 0.85], [22, '#3a86ff', 0.55], [60, '#2b6cff', 0.26], [125, '#2b5cff', 0.08], [ATM, '#2b5cff', 0]]; // px, colour, opacity
const LAND = [[-0.36, 46, 0.24, 34], [-0.02, 70, 0.3, 52], [0.31, 34, 0.16, 26], [0.5, 80, 0.2, 40]]; // s, d, rx (vw), ry
const CITIES = (() => {
  const r = rng(5);
  return [[-0.41, 30, 5], [-0.3, 55, 7], [-0.07, 40, 6], [0.06, 82, 8], [0.27, 26, 6], [0.36, 50, 4], [0.52, 64, 5]]
    .map(([s, d, n]) => ({ s, d, halo: 6 + n * 2.2, dots: Array.from({ length: n * 2 }, () => ({ s: s + (r() - 0.5) * 0.04, d: d + (r() - 0.5) * 20, r: 0.5 + r() * 0.8 })) }));
})();
const SUN = 0.42; // the sunrise sits on the limb right of centre

function limbMarkup() {
  return `<svg class="e-limb" aria-hidden="true">
    <defs>
      <radialGradient id="limb-atm" gradientUnits="userSpaceOnUse">${GLOW.map(([, c]) => `<stop stop-color="${c}"/>`).join('')}</radialGradient>
      <linearGradient id="limb-fill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0d2453"/><stop offset=".35" stop-color="#081838"/><stop offset="1" stop-color="#030816"/></linearGradient>
      <radialGradient id="limb-land"><stop offset="0" stop-color="#1c3b55" stop-opacity=".95"/><stop offset=".6" stop-color="#15304a" stop-opacity=".55"/><stop offset="1" stop-color="#0e2238" stop-opacity="0"/></radialGradient>
      <radialGradient id="limb-city"><stop offset="0" stop-color="#ffc677" stop-opacity=".4"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>
      <radialGradient id="limb-sun"><stop offset="0" stop-color="#fff6e0"/><stop offset=".12" stop-color="#ffd59a" stop-opacity=".9"/><stop offset=".4" stop-color="#ff9d5c" stop-opacity=".35"/><stop offset="1" stop-color="#ff7a59" stop-opacity="0"/></radialGradient>
      <clipPath id="limb-clip"><circle class="limb-clipc"/></clipPath>
    </defs>
    <circle class="limb-glow" fill="url(#limb-atm)"/>
    <circle class="limb-disc" fill="url(#limb-fill)"/>
    <g clip-path="url(#limb-clip)">
      <g class="limb-land">${LAND.map(() => '<ellipse fill="url(#limb-land)"/>').join('')}</g>
      <g class="limb-halos">${CITIES.map(() => '<circle fill="url(#limb-city)"/>').join('')}</g>
      <g class="limb-dots" fill="#ffe2a8">${CITIES.flatMap((c) => c.dots.map((d) => `<circle r="${d.r.toFixed(2)}"/>`)).join('')}</g>
      <circle class="limb-air" fill="none" stroke="#5aa8ff" stroke-opacity=".35" stroke-width="10"/>
    </g>
    <ellipse class="limb-sun" fill="url(#limb-sun)"/>
  </svg>`;
}

function markup() {
  const { name, occupation, location, tagline, photo, socials } = profile;
  const [first, ...rest] = name.split(' ');
  // Lamp light and dusk grade are painted only on the cut-out: the photo itself is the overlay's mask.
  const u = `url('${encodeURI(photo).replace(/'/g, '%27')}')`;
  const mask = esc(`-webkit-mask-image:${u};mask-image:${u}`);
  return `
    <div class="e-glow e-layer" style="--k:.5" aria-hidden="true"></div>
    ${limbMarkup()}
    <div class="e-far e-layer" style="--k:.55" aria-hidden="true">${skyline()}${trees()}<div class="e-far__plain"></div></div>
    <div class="e-mid e-layer" style="--k:.85" aria-hidden="true">
      <svg viewBox="0 0 1600 40" preserveAspectRatio="none"><path d="M0 30C300 8 600 36 900 18S1400 10 1600 24V40H0Z" fill="#14103a"/></svg><div class="e-mid__plain"></div>
    </div>
    <aside class="board e-layer" style="--k:1.05" aria-label="Profile summary">
      <div class="board__rig">
        <div class="board__arms" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="board__face">
          <div class="board__person"><img src="${esc(photo)}" alt="Portrait of ${esc(name)}" width="493" height="613" decoding="async" fetchpriority="high" /><i class="board__grade" style="${mask}" aria-hidden="true"></i></div>
          <div class="board__copy">
            <h1 class="board__name"><span class="board__first">${esc(first)}</span> <span class="board__last">${esc(rest.join(' '))}</span></h1>
            <p class="board__pitch"><span>${esc(tagline[0])}</span> <span>${esc(tagline[1])}</span></p>
          </div>
          <button class="board__cue" type="button" aria-label="Explore portfolio in the sky"><svg class="board__cue-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14V3M3 7.5 8 2.5l5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg><span class="board__cue-txt">Explore<span class="sr-only"> portfolio in the sky</span></span></button>
          <footer class="board__plate">
            <p>${esc(occupation)} &middot; ${esc(location)}</p>
            <nav aria-label="Elsewhere"><button class="board__porto" type="button">Portfolio</button><span aria-hidden="true">&middot;</span><a href="${esc(socials.github)}" target="_blank" rel="noopener noreferrer">GitHub</a><span aria-hidden="true">&middot;</span><a href="mailto:${esc(socials.email)}">Email</a></nav>
          </footer>
        </div>
        <div class="board__beams" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="board__base" aria-hidden="true"><i class="board__rail"></i><i class="board__deck"></i><i class="board__beam"></i><i class="board__pole"></i><i class="board__pole"></i><i class="board__ladder"></i></div>
      </div>
    </aside>
    <div class="e-road e-layer" style="--k:1" aria-hidden="true"><div class="cars"></div></div>`;
}

/**
 * Builds the Earth scene and the scroll driver. `onProgress(state, p)` feeds the sky (see mountSky.setProgress),
 * `onArrive` / `onLeave` fire when p reaches / leaves 1 (the sky becomes / stops being interactive).
 */
export function mountEarth(root, { onProgress, onArrive, onLeave, sectionOpen }) {
  const sky = document.createElement('div');
  sky.className = 'e-sky';
  sky.setAttribute('aria-hidden', 'true');
  const earth = document.createElement('div');
  earth.className = 'earth';
  earth.innerHTML = markup();
  root.prepend(sky);
  root.append(earth);

  const cars = mountCars(earth.querySelector('.cars'), { reduced });
  // Show the lamp grade only once the photo is there, or the masked overlay paints a bare silhouette first.
  const photoEl = earth.querySelector('.board__person img');
  const lit = () => photoEl.parentElement.classList.add('is-loaded');
  const onLoad = () => (photoEl.complete && photoEl.naturalWidth ? lit() : photoEl.addEventListener('load', lit, { once: true }));
  // decode(): ready to paint, not just loaded. Fall back to load where decode is missing or rejects.
  if (photoEl.decode) photoEl.decode().then(lit, onLoad); else onLoad();
  const limb = earth.querySelector('.e-limb');
  const q = (sel) => limb.querySelector(sel), qa = (sel) => [...limb.querySelectorAll(sel)];
  const atm = q('#limb-atm'), glow = q('.limb-glow'), stops = qa('#limb-atm stop'), fill = q('#limb-fill'), disc = q('.limb-disc'), clip = q('.limb-clipc'), air = q('.limb-air'), sun = q('.limb-sun');
  const land = qa('.limb-land ellipse'), halos = qa('.limb-halos circle'), dots = qa('.limb-dots circle');
  const dotData = CITIES.flatMap((c) => c.dots);
  const set = (el, o) => { for (const k in o) el.setAttribute(k, o[k]); };
  let hideT = 0;

  function drawLimb(s) {
    limb.style.opacity = s.limbAlpha;
    if (s.limbAlpha <= 0) return;
    const W = innerWidth, H = innerHeight, R = s.limbR * W, cx = W / 2, top = s.limbY * H, cy = top + R;
    // A point s viewport widths from the centre, d px below the limb, and the limb's tilt there in degrees.
    const at = (sw, d) => { const a = (sw * W) / R; return { x: cx + (R - d) * Math.sin(a), y: cy - (R - d) * Math.cos(a), deg: (a * 180) / Math.PI }; };
    set(fill, { y1: top, y2: top + 0.3 * H });
    for (const c of [disc, clip]) set(c, { cx, cy, r: R });
    set(air, { cx, cy, r: R - 5 });
    const g = Math.min(1, s.limbGlow * (1 + 0.5 * s.haze)), Ro = R + ATM;
    set(atm, { cx, cy, r: Ro });
    set(glow, { cx, cy, r: Ro });
    stops.forEach((st, i) => {
      const [d, , o] = GLOW[i];
      set(st, { offset: (R + d) / Ro, 'stop-opacity': o * g });
    });
    land.forEach((e, i) => {
      const [sw, d, rx, ry] = LAND[i], p = at(sw, d);
      set(e, { cx: p.x, cy: p.y, rx: rx * W, ry, transform: `rotate(${p.deg} ${p.x} ${p.y})` });
    });
    const hk = Math.min(1, Math.max(0.6, W / 1200)); // smaller city glows on narrow screens
    halos.forEach((c, i) => { const k = CITIES[i], p = at(k.s, k.d); set(c, { cx: p.x, cy: p.y, r: k.halo * hk }); });
    dots.forEach((c, i) => { const k = dotData[i], p = at(k.s, k.d); set(c, { cx: p.x, cy: p.y }); });
    const p = at(SUN, 0), sw = Math.max(160, 0.22 * W);
    set(sun, { cx: p.x, cy: p.y, rx: sw, ry: sw * 0.16, transform: `rotate(${p.deg} ${p.x} ${p.y})`, opacity: s.limbGlow });
  }

  function render(p) {
    const s = ascentState(p);
    // Coming back down: unhide and re-measure. The layout read also flushes styles, so in reduced motion dropping
    // `.out` below really runs the crossfade.
    if (p < 1 && earth.hidden) {
      earth.hidden = false; sky.hidden = false;
      measure();
    }
    s.skyStops.forEach((c, i) => sky.style.setProperty(`--s${i}`, c));
    // Fade the gradient out at the very end so it meets the page's own background without a jump.
    const fade = Math.min(1, Math.max(0, (p - 0.8) / 0.2));
    sky.style.opacity = reduced ? (p >= 1 ? 0 : 1) : 1 - fade;
    // The warm horizon band sinks with the ground, so no flat dusk colour is left below once the ground is gone.
    sky.style.setProperty('--hz', `${reduced ? 60 : 60 + 80 * s.groundY}vh`);
    earth.style.setProperty('--g', reduced ? 0 : s.groundY);
    earth.style.setProperty('--glow', s.glow);
    earth.style.setProperty('--far', s.farAlpha);
    earth.style.setProperty('--ga', reduced ? 1 : s.groundAlpha);
    earth.classList.toggle('out', reduced && p >= 1);
    earth.inert = p > 0.15; // the billboard is leaving: keep its links and button out of tab order and the a11y tree
    clearTimeout(hideT);
    if (p >= 1) hideT = setTimeout(() => { earth.hidden = true; sky.hidden = true; }, reduced ? 520 : 0);
    if (reduced) limb.style.opacity = 0; else drawLimb(s);
    cars.setActive(p < 1);
    onProgress(s, p, clear);
    // Back on the ground: the sky went inert and took focus with it, so hand it to the cue.
    if (p === 0 && lastP > 0 && focusLostFromSky()) cue.focus({ preventScroll: true });
    lastP = p;
  }

  const focusLostFromSky = () => {
    const a = document.activeElement;
    return !a || a === document.body || !!a.closest('.sky');
  };

  const cue = earth.querySelector('.board__cue');
  let lastP = 0;
  // Arriving in the sky: keyboard focus was on Earth (now inert), so move it to the first constellation.
  const arrive = () => {
    onArrive();
    if (sectionOpen()) return;
    const a = document.activeElement;
    if (a === document.body || a?.closest('.earth')) document.querySelector('.cst-link')?.focus({ preventScroll: true });
  };

  const asc = createAscent({
    reduced,
    start: sectionIdFromHash(location.hash) ? 1 : 0,
    sectionOpen,
    onChange: render,
    onArrive: arrive,
    onLeave,
  });

  // Top edge of the billboard (photo or lamp arms, whichever is higher) in px, ignoring the ascent transform:
  // the sky keeps the constellation silhouettes above it while we are on the ground.
  let clear = innerHeight;
  const measure = () => {
    if (earth.hidden) return;
    clear = Math.min(...['.board__person', '.board__arms'].map((sel) => {
      let y = 0;
      for (let el = earth.querySelector(sel); el && el !== earth; el = el.offsetParent) y += el.offsetTop;
      return y;
    }));
  };
  measure();
  addEventListener('resize', () => { measure(); render(asc.p); });
  document.fonts?.ready.then(() => { measure(); render(asc.p); });
  cue.addEventListener('click', () => asc.to(1));
  earth.querySelector('.board__porto')?.addEventListener('click', () => asc.to(1));

  // Initial state: reports progress and tells the sky whether it starts interactive.
  asc.emit();
  if (asc.p >= 1) onArrive(); else onLeave();
  return asc;
}
