import './earth.css';
import github from '../data/github.json';
import { profile } from '../data/profile.js';
import { esc } from '../lib/esc.js';
import { ascentState, createAscent } from './ascent.js';
import { mountCars } from './cars.js';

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

const stats = [
  [github.stats.merged, 'merged upstream PRs'],
  [github.stats.orgs, 'organizations'],
  [github.stats.open, 'PRs in review'],
];

function markup() {
  const { name, role, tagline, photo, socials } = profile;
  return `
    <div class="e-glow e-layer" style="--k:.7" aria-hidden="true"></div>
    <div class="e-far e-layer" style="--k:.62" aria-hidden="true">${skyline()}${trees()}<div class="e-far__plain"></div></div>
    <div class="e-mid e-layer" style="--k:.85" aria-hidden="true">
      <svg viewBox="0 0 1600 40" preserveAspectRatio="none"><path d="M0 30C300 8 600 36 900 18S1400 10 1600 24V40H0Z" fill="#14103a"/></svg><div class="e-mid__plain"></div>
    </div>
    <aside class="board e-layer" style="--k:1.05" aria-label="Profile summary">
      <div class="board__sign">
        <i class="board__post board__post--l" aria-hidden="true"></i><i class="board__post board__post--r" aria-hidden="true"></i>
        <div class="board__beams" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="board__lamps" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="board__face">
          <header class="board__head">
            <img class="board__photo" src="${esc(photo)}" alt="Portrait of ${esc(name)}" width="112" height="112" decoding="async" />
            <div><h1>${esc(name)}</h1><p class="board__role">${esc(role)}</p></div>
          </header>
          <p class="board__tag">${esc(tagline)}</p>
          <ul class="board__stats">${stats.map(([n, l]) => `<li><b>${esc(n)}</b><span>${esc(l)}</span></li>`).join('')}</ul>
          <footer class="board__foot">
            <nav aria-label="Elsewhere"><a href="${esc(socials.github)}" target="_blank" rel="noopener noreferrer">GitHub</a><a href="mailto:${esc(socials.email)}">Email</a></nav>
            <button class="board__cue" type="button">Scroll to look up <span aria-hidden="true">&darr;</span></button>
          </footer>
        </div>
      </div>
    </aside>
    <div class="e-road e-layer" style="--k:1" aria-hidden="true"><div class="cars"></div></div>`;
}

/**
 * Builds the Earth scene and the scroll driver. `onProgress(state, p)` feeds the sky (see mountSky.setProgress),
 * `onArrive` / `onLeave` fire when p reaches / leaves 1 (the sky becomes / stops being interactive).
 */
export function mountEarth(root, { onProgress, onArrive, onLeave }) {
  const sky = document.createElement('div');
  sky.className = 'e-sky';
  sky.setAttribute('aria-hidden', 'true');
  const earth = document.createElement('div');
  earth.className = 'earth';
  earth.innerHTML = markup() + '<div class="e-haze" aria-hidden="true"></div>';
  root.prepend(sky);
  root.append(earth);

  const cars = mountCars(earth.querySelector('.cars'), { reduced });
  let hideT = 0;

  function render(p) {
    const s = ascentState(p);
    s.skyStops.forEach((c, i) => sky.style.setProperty(`--s${i}`, c));
    // Fade the gradient out at the very end so it meets the page's own background without a jump.
    const fade = Math.min(1, Math.max(0, (p - 0.8) / 0.2));
    sky.style.opacity = reduced ? (p >= 1 ? 0 : 1) : 1 - fade;
    earth.dataset.p = p.toFixed(3);
    earth.style.setProperty('--g', reduced ? 0 : s.groundY);
    earth.style.setProperty('--glow', s.glow);
    // The haze band sweeps up the screen as the ground leaves.
    const sweep = Math.min(1, Math.max(0, (p - 0.2) / 0.75));
    earth.style.setProperty('--haze', s.haze);
    earth.style.setProperty('--hy', 120 - sweep * 170);
    earth.classList.toggle('out', reduced && p >= 1);
    clearTimeout(hideT);
    if (p >= 1) hideT = setTimeout(() => { earth.hidden = true; sky.hidden = true; }, reduced ? 520 : 0);
    else { earth.hidden = false; sky.hidden = false; }
    cars.setActive(p < 1);
    onProgress(s, p);
  }

  const asc = createAscent({
    reduced,
    start: /^#\/?\w/.test(location.hash) ? 1 : 0,
    sectionOpen: () => /^#\/?\w/.test(location.hash),
    onChange: render,
    onArrive,
    onLeave,
  });

  earth.querySelector('.board__cue').addEventListener('click', () => asc.to(1));

  // Initial state: reports progress and tells the sky whether it starts interactive.
  asc.emit();
  if (asc.p >= 1) onArrive(); else onLeave();
  return asc;
}
