import './earth.css';
import { profile } from '../data/profile.js';
import { esc } from '../lib/esc.js';
import { ascentState, createAscent } from './ascent.js';
import { mountCars } from './cars.js';
import { sectionIdFromHash } from '../sky/route.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;

function makeSprite(size, stops) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d'), r = size / 2;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  for (const [o, col] of stops) g.addColorStop(o, col);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

// Seeded so the skyline is the same on every visit.
const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Yogyakarta horizon: Mount Merapi in dusk haze behind Tugu Jogja, Joglo pendopos, and Javanese limasan/kampung roofs.
function joglo(x, w, h) {
  const b = 220, wallH = h * 0.34, eaveY = b - wallH;
  const midY = b - h * 0.56, topY = b - h;
  const cx = x + w / 2, r1 = w * 0.5, r2 = w * 0.28, r3 = w * 0.14, ridge = w * 0.06;
  const bodyX = x + w * 0.12, bodyW = w * 0.76;
  const roof = `M ${(cx - r1).toFixed(1)} ${eaveY.toFixed(1)} `
    + `L ${(cx - r2).toFixed(1)} ${midY.toFixed(1)} `
    + `L ${(cx - r3).toFixed(1)} ${(topY + h * 0.12).toFixed(1)} `
    + `L ${(cx - ridge).toFixed(1)} ${topY.toFixed(1)} `
    + `L ${(cx + ridge).toFixed(1)} ${topY.toFixed(1)} `
    + `L ${(cx + r3).toFixed(1)} ${(topY + h * 0.12).toFixed(1)} `
    + `L ${(cx + r2).toFixed(1)} ${midY.toFixed(1)} `
    + `L ${(cx + r1).toFixed(1)} ${eaveY.toFixed(1)} Z`;
  const fin = `<rect x="${(cx - ridge * 0.7).toFixed(1)}" y="${(topY - 2.6).toFixed(1)}" width="${(ridge * 1.4).toFixed(1)}" height="2.8"/>`;
  const wall = `<rect x="${bodyX.toFixed(1)}" y="${eaveY.toFixed(1)}" width="${bodyW.toFixed(1)}" height="${wallH.toFixed(1)}"/>`;
  const wy = (eaveY + wallH * 0.32).toFixed(1), wh = (wallH * 0.36).toFixed(1);
  const wins = [0.24, 0.42, 0.58, 0.76].map((f) => `<rect x="${(x + w * f - 2.4).toFixed(1)}" y="${wy}" width="4.8" height="${wh}" rx=".6"/>`).join('');
  return { shape: `<path d="${roof}"/>${fin}${wall}`, win: wins };
}

function limasan(x, w, h) {
  const b = 220, wallH = h * 0.46, eaveY = b - wallH, topY = b - h;
  const cx = x + w / 2, r1 = w * 0.5, r2 = w * 0.24;
  const roof = `M ${(cx - r1).toFixed(1)} ${eaveY.toFixed(1)} L ${(cx - r2).toFixed(1)} ${topY.toFixed(1)} L ${(cx + r2).toFixed(1)} ${topY.toFixed(1)} L ${(cx + r1).toFixed(1)} ${eaveY.toFixed(1)} Z`;
  const wall = `<rect x="${(x + w * 0.08).toFixed(1)}" y="${eaveY.toFixed(1)}" width="${(w * 0.84).toFixed(1)}" height="${wallH.toFixed(1)}"/>`;
  const wy = (eaveY + wallH * 0.3).toFixed(1), wh = (wallH * 0.34).toFixed(1);
  const wins = [0.32, 0.68].map((f) => `<rect x="${(x + w * f - 2).toFixed(1)}" y="${wy}" width="4" height="${wh}" rx=".5"/>`).join('');
  return { shape: `<path d="${roof}"/>${wall}`, win: wins };
}

function kampung(x, w, h) {
  const b = 220, wallH = h * 0.52, eaveY = b - wallH, topY = b - h;
  const cx = x + w / 2;
  const roof = `M ${x.toFixed(1)} ${eaveY.toFixed(1)} L ${cx.toFixed(1)} ${topY.toFixed(1)} L ${(x + w).toFixed(1)} ${eaveY.toFixed(1)} Z`;
  const wall = `<rect x="${(x + w * 0.1).toFixed(1)}" y="${eaveY.toFixed(1)}" width="${(w * 0.8).toFixed(1)}" height="${wallH.toFixed(1)}"/>`;
  const wy = (eaveY + wallH * 0.34).toFixed(1);
  const win = `<rect x="${(cx - 2).toFixed(1)}" y="${wy}" width="4" height="${(wallH * 0.3).toFixed(1)}" rx=".5"/>`;
  return { shape: `<path d="${roof}"/>${wall}`, win };
}

function tuguJogja(cx) {
  // Tugu Pal Putih matched to real proportions:
  // 4-step wide base -> molded pedestal with gold plaque -> flared ledge with upturned corner finials ->
  // tall tapered square obelisk -> flared beveled crown -> slender straight golden spire.
  const shape = [
    // 4-tier stepped base
    `<rect x="${cx - 28}" y="216" width="56" height="4"/>`,
    `<rect x="${cx - 24}" y="212" width="48" height="4"/>`,
    `<rect x="${cx - 20}" y="208" width="40" height="4"/>`,
    `<rect x="${cx - 17}" y="204" width="34" height="4"/>`,
    // Pedestal base plinth & curved collar into square pedestal body
    `<path d="M ${cx - 16} 204 L ${cx - 14.5} 197 Q ${cx - 12} 195 ${cx - 11.5} 192 L ${cx + 11.5} 192 Q ${cx + 12} 195 ${cx + 14.5} 197 L ${cx + 16} 204 Z"/>`,
    `<rect x="${cx - 11.5}" y="172" width="23" height="20"/>`,
    // Flared cornice with iconic upturned corner ornaments (antefix) at left & right
    `<rect x="${cx - 14.5}" y="166" width="29" height="6"/>`,
    `<path d="M ${cx - 16} 166 L ${cx - 15} 159.5 L ${cx - 11.5} 164 L ${cx - 10} 164 L ${cx - 10} 166 Z"/>`,
    `<path d="M ${cx + 16} 166 L ${cx + 15} 159.5 L ${cx + 11.5} 164 L ${cx + 10} 164 L ${cx + 10} 166 Z"/>`,
    // Tall tapered square obelisk shaft
    `<path d="M ${cx - 10.5} 164 L ${cx - 7} 112 L ${cx + 7} 112 L ${cx + 10.5} 164 Z"/>`,
    // Upper neck & flared beveled crown (mahkota Tugu)
    `<rect x="${cx - 8}" y="107" width="16" height="5"/>`,
    `<path d="M ${cx - 11} 107 L ${cx - 11.5} 103 L ${cx - 6.5} 98 L ${cx + 6.5} 98 L ${cx + 11.5} 103 L ${cx + 11} 107 Z"/>`,
    // Slender straight conical spire (puncak kerucut emas)
    `<path d="M ${cx - 2.6} 98 L ${cx} 68 L ${cx + 2.6} 98 Z"/>`,
  ].join('');
  // Warm golden accents: slender spire, crown trim, shaft emblem, cornice band, and pedestal plaque frame.
  const win = [
    `<path d="M ${cx - 2.2} 97.5 L ${cx} 69 L ${cx + 2.2} 97.5 Z" opacity=".9"/>`,
    `<rect x="${cx - 7.5}" y="108.5" width="15" height="2.2" rx=".4" opacity=".8"/>`,
    `<circle cx="${cx}" cy="138" r="1.6" opacity=".8"/>`,
    `<rect x="${cx - 12.5}" y="167.8" width="25" height="2" rx=".4" opacity=".8"/>`,
    `<rect x="${cx - 6}" y="177" width="12" height="10" rx=".6" fill="none" stroke="#ffd28a" stroke-width="1.4" opacity=".8"/>`,
  ].join('');
  const wrap = (inner) => `<g transform="translate(${cx} 220) scale(.52) translate(${-cx} -220)">${inner}</g>`;
  return { shape: wrap(shape), win: wrap(win) };
}

function skyline() {
  const r = rng(11);
  // Distant foothills + Mount Merapi stratovolcano profile, sloping smoothly down to the horizon (y=220) at both ends.
  const merapi = `M 0 220 Q 75 198 165 202 Q 250 206 320 182 `
    + `L 402 152 L 444 134 L 478 139 L 516 104 L 552 62 L 570 38 L 580 30 L 590 36 L 600 28 L 612 42 `
    + `L 652 86 L 698 130 L 754 166 Q 820 198 896 220 Z`;
  const ridge = `M 330 220 L 420 172 L 474 158 L 534 148 L 592 124 L 644 144 L 714 174 Q 785 202 858 220 Z`;

  const items = [
    kampung(16, 42, 34),
    limasan(54, 62, 42),
    kampung(112, 38, 32),
    joglo(146, 102, 66),
    limasan(244, 56, 38),
    kampung(296, 40, 34),
    limasan(332, 66, 44),
    kampung(394, 44, 36),
    limasan(434, 62, 42),
    joglo(494, 124, 80),
    kampung(612, 34, 28),
    tuguJogja(676),
    kampung(712, 34, 28),
    joglo(746, 94, 64),
    limasan(836, 52, 40),
  ];

  let out = '', win = '';
  for (const it of items) {
    out += it.shape;
    win += it.win;
  }
  return `<svg class="e-skyline" viewBox="0 0 900 220" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="merapi-g" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#3f2b6e" stop-opacity=".82"/>
        <stop offset=".65" stop-color="#2c2159" stop-opacity=".94"/>
        <stop offset="1" stop-color="#241d54"/>
      </linearGradient>
      <linearGradient id="merapi-day-g" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="#6a9bc3" stop-opacity=".88"/>
        <stop offset=".65" stop-color="#4e80aa" stop-opacity=".95"/>
        <stop offset="1" stop-color="#3f6e96"/>
      </linearGradient>
    </defs>
    <path class="e-merapi" d="${merapi}" fill="url(#merapi-g)"/>
    <path class="e-ridge" d="${ridge}" fill="#2b2158" opacity=".68"/>
    <g class="e-buildings" fill="#20194b">${out}</g>
    <g class="e-windows" fill="#ffd28a" opacity=".78">${win}</g>
  </svg>`;
}

// Indonesian/Javanese tree silhouettes: kelapa (coconut palm), beringin (banyan with aerial roots), and bambu (bamboo clump).
function trees() {
  const kinds = {
    kelapa: `<path d="M-2.2 0Q-4.2-18 1-38L3-38Q-1.2-18 1.2 0Z"/>
      <path d="M2-38Q-6-45-16-40Q-7-40 1-36Z"/>
      <path d="M2-38Q-8-40-17-31Q-8-35 1-36Z"/>
      <path d="M1-37Q-8-33-13-23Q-6-30 2-35Z"/>
      <path d="M2-38Q11-46 20-39Q11-41 3-36Z"/>
      <path d="M2-38Q12-39 20-29Q11-34 3-36Z"/>
      <path d="M3-37Q11-32 15-22Q9-29 2-35Z"/>`,
    beringin: `<path d="M-5.5 0Q-3.2-9-2.8-18L2.8-18Q3.2-9 5.5 0Z"/>
      <rect x="-12" y="-17" width="1.1" height="17" rx=".5"/><rect x="-8" y="-18" width="1.2" height="18" rx=".5"/>
      <rect x="7.5" y="-18" width="1.2" height="18" rx=".5"/><rect x="11.5" y="-16" width="1.1" height="16" rx=".5"/>
      <circle cx="0" cy="-30" r="10.5"/><circle cx="-10" cy="-24" r="8.5"/><circle cx="10" cy="-24.5" r="8.8"/>
      <circle cx="-15" cy="-19" r="5.5"/><circle cx="15" cy="-19.5" r="5.8"/><ellipse cx="0" cy="-21" rx="16" ry="6.5"/>`,
    bambu: `<path d="M-4 0Q-7-17-12-34L-10.6-34.4Q-5.6-17-2.6 0Z"/>
      <path d="M-1 0Q-2-20-3-41L-1.5-41Q-.4-20 .5 0Z"/>
      <path d="M1.5 0Q3.5-19 7-37L8.4-36.6Q5-19 3 0Z"/>
      <path d="M4 0Q8-14 13-27L14.2-26.4Q9.2-14 5.2 0Z"/>
      <path d="M-11-34Q-18-37-22-30Q-16-33-11-32Z M-11-33Q-15-41-9-44Q-11-38-10-33Z"/>
      <path d="M-2-41Q-9-45-12-39Q-6-41-2-39Z M-2-41Q5-46 9-39Q4-42-1-39Z M-2-32Q-9-35-13-29Q-7-31-2-30Z"/>
      <path d="M7.5-37Q14-41 19-34Q13-37 7.5-35Z M7.5-36Q4-44 10-46Q8-40 8.5-36Z"/>
      <path d="M13.5-27Q20-30 23-23Q18-26 13-25Z"/>`,
  };
  const t = ([x, s, kind]) => `<g transform="translate(${x} 60) scale(${s})">${kinds[kind]}</g>`;
  // Spread across the horizon (left edge beside the billboard, open mid-right, and far-right) while leaving Tugu Jogja clear.
  const at = [
    [58, 1.05, 'kelapa'],
    [135, 0.9, 'bambu'],
    [935, 1.1, 'kelapa'],
    [1065, 0.95, 'bambu'],
    [1205, 0.95, 'beringin'],
    [1555, 0.9, 'bambu'],
  ];
  return `<svg class="e-trees" viewBox="0 0 1600 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#1a1542">${at.map(t).join('')}</g></svg>`;
}

// The night side of the planet seen from orbit. Everything is placed along the limb by (s, d): s is the offset from
// the screen centre in viewport widths, d the depth below the limb in px. The atmosphere is one radial gradient
// whose stops are recomputed each frame (a blur filter is far too costly on a circle this large).
const ATM = 210; // px of atmosphere above the limb
const GLOW = [[0, '#a8dcff', 1], [5, '#62afff', 0.85], [22, '#3a86ff', 0.55], [60, '#2b6cff', 0.26], [125, '#2b5cff', 0.08], [ATM, '#2b5cff', 0]]; // px, colour, opacity
// Organic winding coastlines along the limb in (s, d) coordinates: s = offset in vw, d = depth below limb in px.
const LANDMASSES = [
  // Western diagonal ridge with bays & headland
  [[-0.62, 22], [-0.53, 18], [-0.46, 30], [-0.38, 36], [-0.31, 52], [-0.24, 70], [-0.29, 88], [-0.39, 96], [-0.44, 78], [-0.52, 84], [-0.59, 62], [-0.56, 40]],
  // Central-north continental landmass with deep coastal bays
  [[-0.18, 22], [-0.09, 14], [0.01, 20], [0.09, 16], [0.15, 30], [0.11, 46], [0.16, 60], [0.08, 76], [-0.01, 68], [-0.08, 82], [-0.16, 70], [-0.12, 48], [-0.20, 38]],
  // Southern curving island chain separated by a dark ocean strait
  [[-0.22, 102], [-0.12, 96], [-0.01, 104], [0.09, 102], [0.18, 114], [0.14, 128], [0.04, 122], [-0.06, 130], [-0.17, 122], [-0.25, 114]],
  // Eastern multi-armed archipelago island
  [[0.22, 34], [0.30, 24], [0.37, 32], [0.32, 46], [0.40, 56], [0.36, 74], [0.28, 66], [0.27, 86], [0.20, 78], [0.23, 56], [0.18, 46]],
  // Far-east coastal landmass tapering toward the sunrise limb
  [[0.45, 42], [0.54, 34], [0.64, 44], [0.68, 70], [0.60, 96], [0.50, 90], [0.44, 72], [0.49, 58]],
  // Small sea islets
  [[-0.29, 44], [-0.25, 40], [-0.23, 48], [-0.27, 52]],
  [[0.22, 108], [0.27, 104], [0.31, 112], [0.26, 118]],
];
const SUN = 0.42; // the sunrise sits on the limb right of centre
// Seeded high-altitude cloud/mist wisps: lower dusk-violet deck (layer 0) and upper stratospheric cirrus (layer 1).
const CLOUDS = (() => {
  const r = rng(23);
  return Array.from({ length: 14 }, (_, i) => {
    const upper = i >= 7;
    return {
      x: (i % 7) / 6 + (r() - 0.5) * 0.14,
      y0: upper ? -0.35 + r() * 0.65 : -0.15 + r() * 0.65,
      rx: (upper ? 0.24 : 0.19) + r() * 0.16,
      ry: (upper ? 0.022 : 0.036) + r() * 0.022,
      speed: upper ? 1.15 + r() * 0.35 : 1.55 + r() * 0.45,
      a: (upper ? 0.09 : 0.15) + r() * 0.08,
      upper,
    };
  });
})();

function limbMarkup() {
  return '<canvas class="e-clouds" aria-hidden="true"></canvas><canvas class="e-limb" aria-hidden="true"></canvas>';
}

function celestialMarkup() {
  return `
    <div class="e-celestial-layer">
      <button class="e-celestial" type="button" aria-label="Switch to daytime" aria-pressed="false">
        <svg class="e-celestial__svg" viewBox="0 0 200 200" shape-rendering="geometricPrecision" aria-hidden="true">
          <defs>
            <radialGradient id="moon-g" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="55%" stop-color="#dce7ff"/>
              <stop offset="100%" stop-color="#9cb4e6"/>
            </radialGradient>
            <radialGradient id="moon-halo" cx="50%" cy="50%" r="50%">
              <stop offset="52%" stop-color="#cfe2ff" stop-opacity=".38"/>
              <stop offset="100%" stop-color="#8ab4ff" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="sun-g" cx="38%" cy="38%" r="65%">
              <stop offset="0%" stop-color="#fffbe0"/>
              <stop offset="52%" stop-color="#ffd55a"/>
              <stop offset="100%" stop-color="#ff9933"/>
            </radialGradient>
            <radialGradient id="sun-halo" cx="50%" cy="50%" r="50%">
              <stop offset="48%" stop-color="#ffe07d" stop-opacity=".5"/>
              <stop offset="100%" stop-color="#ffae42" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <g class="e-celestial__moon">
            <circle cx="100" cy="100" r="98" fill="url(#moon-halo)"/>
            <circle cx="100" cy="100" r="60" fill="url(#moon-g)" stroke="#eef4ff" stroke-width="1.2"/>
            <circle cx="120" cy="110" r="7.5" fill="#b7c8eb" opacity=".55"/>
            <circle cx="106" cy="132" r="5.5" fill="#b7c8eb" opacity=".5"/>
            <circle cx="136" cy="126" r="4.2" fill="#b7c8eb" opacity=".45"/>
            <circle cx="80" cy="84" r="6.2" fill="#b7c8eb" opacity=".45"/>
            <circle cx="128" cy="78" r="4.5" fill="#b7c8eb" opacity=".4"/>
          </g>
          <g class="e-celestial__sun">
            <circle cx="100" cy="100" r="98" fill="url(#sun-halo)"/>
            <circle cx="100" cy="100" r="58" fill="url(#sun-g)" stroke="#fff6c2" stroke-width="1.4"/>
          </g>
        </svg>
      </button>
    </div>`;
}

function dayCloudsMarkup() {
  // Randomize cloud cover per visit: 0 (clear), 1, or 2 clouds from 3 sky slots.
  const slots = [1, 2, 3].sort(() => Math.random() - 0.5).slice(0, Math.floor(Math.random() * 3));
  if (!slots.length) return '';
  const cloud = `<svg viewBox="0 -14 180 78" aria-hidden="true">
    <path class="e-dcloud__top" d="M24 54 H152 A18 18 0 0 0 150 20 A24 24 0 0 0 108 10 A28 28 0 0 0 56 18 A20 20 0 0 0 24 54 Z"/>
    <path class="e-dcloud__bot" d="M24 54 H152 A18 18 0 0 0 165 42 C142 48, 48 48, 17 42 A20 20 0 0 0 24 54 Z"/>
  </svg>`;
  return `<div class="e-day-clouds e-layer" style="--k:.52" aria-hidden="true">${slots.map((n) => `<div class="e-dcloud e-dcloud--${n}">${cloud}</div>`).join('')}</div>`;
}

function ufoMarkup() {
  return `
    <div class="e-ufo-layer e-layer" style="--k:.95">
      <a class="e-ufo" href="https://blog.imamwahyudiz.my.id" aria-label="Visit my blog at blog.imamwahyudiz.my.id">
        <span class="e-ufo__rig">
          <svg class="e-ufo__ship" viewBox="0 0 120 62" shape-rendering="geometricPrecision" aria-hidden="true">
            <defs>
              <linearGradient id="ufo-beam-g" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="60" y2="84">
                <stop offset="0%" stop-color="#e8ffff" stop-opacity=".94"/>
                <stop offset="30%" stop-color="#00f2fe" stop-opacity=".62"/>
                <stop offset="68%" stop-color="#5cb4ff" stop-opacity=".22"/>
                <stop offset="100%" stop-color="#a855f7" stop-opacity="0"/>
              </linearGradient>
              <linearGradient id="ufo-core-g" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="60" y2="76">
                <stop offset="0%" stop-color="#ffffff" stop-opacity=".95"/>
                <stop offset="38%" stop-color="#9efcff" stop-opacity=".48"/>
                <stop offset="100%" stop-color="#00f2fe" stop-opacity="0"/>
              </linearGradient>
              <linearGradient id="ufo-dome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#e0ffff"/>
                <stop offset="38%" stop-color="#38e8ff" stop-opacity=".82"/>
                <stop offset="100%" stop-color="#14204a" stop-opacity=".95"/>
              </linearGradient>
              <linearGradient id="ufo-hull-top" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#7c90cf"/>
                <stop offset="45%" stop-color="#344078"/>
                <stop offset="100%" stop-color="#181f47"/>
              </linearGradient>
              <linearGradient id="ufo-hull-bot" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#1e2756"/>
                <stop offset="100%" stop-color="#0b0f26"/>
              </linearGradient>
            </defs>
            <!-- Compact bright underside light cone -->
            <polygon points="46,41 74,41 96,84 24,84" fill="url(#ufo-beam-g)"/>
            <polygon points="51,41 69,41 79,76 41,76" fill="url(#ufo-core-g)"/>
            <!-- Lower saucer belly -->
            <ellipse cx="60" cy="36.5" rx="28" ry="6.5" fill="url(#ufo-hull-bot)" stroke="#3b4d8a" stroke-width="1.2"/>
            <!-- Main saucer hull -->
            <ellipse cx="60" cy="31" rx="46" ry="12" fill="url(#ufo-hull-top)" stroke="#a8c5ff" stroke-width="1.3"/>
            <!-- Crisp equatorial rim line -->
            <path d="M16 31 Q60 39 104 31" fill="none" stroke="rgba(196,220,255,.55)" stroke-width="1"/>
            <!-- Cockpit collar -->
            <ellipse cx="60" cy="26.5" rx="25" ry="5.5" fill="#101633" stroke="#00f2fe" stroke-width="1.1"/>
            <!-- Glass dome -->
            <path d="M36 26.5 C36 8.5, 84 8.5, 84 26.5 Z" fill="url(#ufo-dome)" stroke="#7df9ff" stroke-width="1.3"/>
            <!-- Crisp glass specular highlights -->
            <path d="M44 21 C46 13.5, 55 11.5, 63 12.5" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity=".9"/>
            <circle cx="71" cy="15.5" r="1.5" fill="#ffffff" opacity=".85"/>
            <!-- Bright underside emitter lens -->
            <ellipse cx="60" cy="40.5" rx="13" ry="3.4" fill="#d8ffff" stroke="#00f2fe" stroke-width="1.2"/>
            <ellipse cx="60" cy="40.5" rx="7.5" ry="1.8" fill="#ffffff"/>
            <!-- Crisp neon rim LEDs -->
            <g><circle cx="25" cy="31.5" r="3" fill="#00f2fe"/><circle cx="25" cy="31.5" r="1.3" fill="#ffffff"/></g>
            <g><circle cx="42" cy="35" r="3.1" fill="#ffd28a"/><circle cx="42" cy="35" r="1.3" fill="#ffffff"/></g>
            <g><circle cx="60" cy="36.2" r="3.2" fill="#00f2fe"/><circle cx="60" cy="36.2" r="1.4" fill="#ffffff"/></g>
            <g><circle cx="78" cy="35" r="3.1" fill="#a855f7"/><circle cx="78" cy="35" r="1.3" fill="#ffffff"/></g>
            <g><circle cx="95" cy="31.5" r="3" fill="#00f2fe"/><circle cx="95" cy="31.5" r="1.3" fill="#ffffff"/></g>
          </svg>
          <svg class="e-ufo__rope" viewBox="0 0 28 28" shape-rendering="geometricPrecision" aria-hidden="true">
            <path d="M0 14 L28 4 M0 14 L28 24" stroke="#b8d0ff" stroke-width="1.4" stroke-linecap="round" fill="none"/>
          </svg>
          <span class="e-ufo__banner"><span class="e-ufo__banner-text">MY BLOG</span></span>
        </span>
      </a>
      <a class="e-balloon is-hidden" href="https://blog.imamwahyudiz.my.id" aria-label="Visit my blog at blog.imamwahyudiz.my.id" tabindex="-1">
        <span class="e-balloon__rig">
          <svg class="e-balloon__ship" viewBox="0 0 88 104" shape-rendering="geometricPrecision" aria-hidden="true">
            <defs>
              <linearGradient id="bal-red" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#ff7e79"/>
                <stop offset="55%" stop-color="#f24444"/>
                <stop offset="100%" stop-color="#b81d38"/>
              </linearGradient>
              <linearGradient id="bal-gold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#fff099"/>
                <stop offset="100%" stop-color="#f59e0b"/>
              </linearGradient>
              <linearGradient id="bal-cyan" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#7ef2ff"/>
                <stop offset="100%" stop-color="#0284c7"/>
              </linearGradient>
            </defs>
            <!-- Escaping air jet shown only while deflating -->
            <g class="e-balloon__leak" stroke="#ffffff" stroke-linecap="round" fill="none">
              <path d="M44 77 C40 86, 48 92, 42 101" stroke-width="2.4" opacity=".92"/>
              <path d="M39 78 C31 85, 34 93, 27 99" stroke-width="1.8" opacity=".78"/>
              <path d="M49 78 C57 85, 54 93, 61 99" stroke-width="1.8" opacity=".78"/>
              <circle cx="34" cy="94" r="3" fill="#e0f7ff" stroke="none" opacity=".8"/>
              <circle cx="54" cy="92" r="2.6" fill="#ffffff" stroke="none" opacity=".8"/>
            </g>
            <!-- Envelope (deforms / meleot during deflate) -->
            <g class="e-balloon__body">
              <path d="M44 6 C21 6, 10 23, 12 43 C14 58, 30 68, 37 74 L51 74 C58 68, 74 58, 76 43 C78 23, 67 6, 44 6 Z" fill="url(#bal-red)" stroke="#9e1b32" stroke-width="1.3"/>
              <path d="M44 6 C30 8, 24 24, 25 43 C26 57, 35 67, 40 74 L48 74 C53 67, 62 57, 63 43 C64 24, 58 8, 44 6 Z" fill="url(#bal-gold)"/>
              <path d="M44 6 C37 10, 35 25, 36 43 C37 56, 41 66, 42 74 L46 74 C47 66, 51 56, 52 43 C53 25, 51 10, 44 6 Z" fill="url(#bal-cyan)"/>
              <!-- Specular highlight -->
              <path d="M22 25 C24 16, 30 12, 36 11" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity=".78"/>
              <!-- Neck collar / knot -->
              <rect x="36" y="73" width="16" height="4.5" rx="2" fill="#9e1b32"/>
            </g>
            <!-- Basket ropes & basket -->
            <g class="e-balloon__basket">
              <path d="M38 77.5 L39 87 M50 77.5 L49 87" stroke="#5b3a24" stroke-width="1.3"/>
              <rect x="36" y="87" width="16" height="10" rx="2.2" fill="#8b5a2b" stroke="#4a2c12" stroke-width="1.2"/>
              <line x1="36" y1="91" x2="52" y2="91" stroke="#c88d52" stroke-width="1"/>
            </g>
          </svg>
          <svg class="e-ufo__rope e-balloon__rope" viewBox="0 0 28 28" shape-rendering="geometricPrecision" aria-hidden="true">
            <path d="M0 14 L28 4 M0 14 L28 24" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" fill="none"/>
          </svg>
          <span class="e-ufo__banner e-balloon__banner"><span class="e-ufo__banner-text">MY BLOG</span></span>
        </span>
      </a>
    </div>`;
}

function markup() {
  const { name, occupation, location, tagline, photo, socials } = profile;
  const [first, ...rest] = name.split(' ');
  // Lamp light and dusk grade are painted only on the cut-out: the photo itself is the overlay's mask.
  const u = `url('${encodeURI(photo).replace(/'/g, '%27')}')`;
  const mask = esc(`-webkit-mask-image:${u};mask-image:${u}`);
  return `
    <div class="e-glow e-layer" style="--k:.5" aria-hidden="true"></div>
    ${dayCloudsMarkup()}
    ${celestialMarkup()}
    ${limbMarkup()}
    <div class="e-far e-layer" style="--k:.55" aria-hidden="true">${skyline()}${trees()}<div class="e-far__plain"></div></div>
    ${ufoMarkup()}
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
  sky.innerHTML = '<div class="e-sky__night"></div><div class="e-sky__dusk"></div><div class="e-sky__day"></div>';
  const [skyNight, skyDusk, skyDay] = sky.children;
  let isDay = false, lastClimbing = null, lastDuskA = -1, lastNightA = -1, lastDayA = -1;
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
  const cloudsEl = earth.querySelector('.e-clouds');
  const cctx = cloudsEl.getContext('2d');
  const limb = earth.querySelector('.e-limb');
  const lctx = limb.getContext('2d');
  const layers = [...earth.querySelectorAll('.e-layer')];
  const glowEl = earth.querySelector('.e-glow');
  const farEl = earth.querySelector('.e-far');
  const celEl = earth.querySelector('.e-celestial-layer');
  const gaLayers = layers.filter((el) => el !== glowEl && el !== farEl);
  // Pre-rendered radial sprites used once on resize to bake static GPU layers (zero canvas redraws during ascent!).
  const cloudLowerSprite = makeSprite(128, [[0, 'rgba(132, 86, 152, 1)'], [0.55, 'rgba(68, 48, 118, 0.5)'], [1, 'rgba(36, 26, 78, 0)']]);
  const cloudUpperSprite = makeSprite(128, [[0, 'rgba(116, 168, 240, 1)'], [0.5, 'rgba(62, 98, 176, 0.45)'], [1, 'rgba(42, 64, 130, 0)']]);
  const flareSprite = makeSprite(128, [[0, '#fff6e0'], [0.12, 'rgba(255, 213, 154, 0.9)'], [0.4, 'rgba(255, 157, 92, 0.35)'], [1, 'rgba(255, 122, 89, 0)']]);
  let lw = 0, lh = 0, limbPad = 0, edgeDrop = 0, limbOn = false, cloudsOn = false, lastInert = null, lastCars = null, lastGone = null;
  let lastG = -1, lastGlow = -1, lastFar = -1, lastGa = -1, lastCelY = -1, lastCelA = -1;
  let hideT = 0;

  // Bake both the atmospheric cloud deck and the curved planet limb ONCE on mount/resize.
  // During Earth <-> Sky transitions, they move purely with GPU transform + opacity (0ms canvas work per frame).
  function bakeAtmosphere() {
    lw = innerWidth; lh = innerHeight;
    const maxW = coarse ? 360 : 1080;
    const sc = Math.min(coarse ? 0.68 : 1, maxW / Math.max(1, lw));

    // 1. Pre-bake atmospheric cloud deck + stratospheric horizon veil (taller than viewport so it sweeps smoothly down)
    const ch = Math.round(lh * 1.45);
    cloudsEl.style.height = `${ch}px`;
    cloudsEl.width = Math.max(1, Math.round(lw * sc));
    cloudsEl.height = Math.max(1, Math.round(ch * sc));
    cctx.setTransform(sc, 0, 0, sc, 0, 0);
    cctx.clearRect(0, 0, lw, ch);
    const veilTop = ch * 0.25, veilBot = ch * 0.88;
    const vg = cctx.createLinearGradient(0, veilTop, 0, veilBot);
    vg.addColorStop(0, 'rgba(34, 56, 128, 0)');
    vg.addColorStop(0.36, 'rgba(48, 86, 178, 0.24)');
    vg.addColorStop(0.56, 'rgba(96, 162, 245, 0.36)');
    vg.addColorStop(0.76, 'rgba(38, 62, 132, 0.24)');
    vg.addColorStop(1, 'rgba(12, 18, 48, 0)');
    cctx.fillStyle = vg;
    cctx.fillRect(0, veilTop, lw, veilBot - veilTop);
    for (const c of CLOUDS) {
      const py = (0.18 + (c.y0 + 0.35) * 0.72) * ch;
      const rx = c.rx * lw, ry = c.ry * lh;
      cctx.globalAlpha = c.a;
      cctx.drawImage(c.upper ? cloudUpperSprite : cloudLowerSprite, c.x * lw - rx, py - ry, rx * 2, ry * 2);
    }
    cctx.globalAlpha = 1;

    // 2. Pre-bake the curved planet limb (ocean, organic winding coastlines, blue atmosphere halo, sunrise flare)
    limbPad = ATM;
    const limbH = Math.round(lh * 0.7 + limbPad);
    limb.style.height = `${limbH}px`;
    limb.width = Math.max(1, Math.round(lw * sc));
    limb.height = Math.max(1, Math.round(limbH * sc));
    lctx.setTransform(sc, 0, 0, sc, 0, 0);
    lctx.clearRect(0, 0, lw, limbH);

    const W = lw, H = lh, R = Math.min(1.55 * W, 2400), cx = W / 2, top = limbPad, cy = top + R;
    edgeDrop = R * (1 - Math.cos((0.5 * W) / R));
    const at = (sw, d) => { const a = (sw * W) / R; return { x: cx + (R - d) * Math.sin(a), y: cy - (R - d) * Math.cos(a), rad: a }; };
    const span = Math.min(Math.PI, Math.asin(Math.min(1, (W * 0.85) / R)) + 0.18);
    const a0 = -Math.PI / 2 - span, a1 = -Math.PI / 2 + span;

    // Blue atmosphere halo above the limb
    const Ro = R + ATM;
    const atm = lctx.createRadialGradient(cx, cy, R, cx, cy, Ro);
    for (const [d, col, o] of GLOW) atm.addColorStop(d / ATM, col + Math.round(o * 255).toString(16).padStart(2, '0'));
    lctx.fillStyle = atm;
    lctx.beginPath();
    lctx.arc(cx, cy, Ro, a0, a1);
    lctx.arc(cx, cy, Math.max(1, R - 2), a1, a0, true);
    lctx.closePath();
    lctx.fill();

    // Planet night-side ocean disc
    lctx.beginPath();
    lctx.arc(cx, cy, R, a0, a1);
    lctx.lineTo(W + 60, limbH + 60);
    lctx.lineTo(-60, limbH + 60);
    lctx.closePath();
    const discG = lctx.createLinearGradient(0, top, 0, top + 0.34 * H);
    discG.addColorStop(0, '#0b214d');
    discG.addColorStop(0.38, '#061430');
    discG.addColorStop(1, '#020612');
    lctx.fillStyle = discG;
    lctx.fill();

    // Organic winding landmasses & archipelagos shaded into the planet's night-side gradient
    const landG = lctx.createLinearGradient(0, top, 0, top + 0.34 * H);
    landG.addColorStop(0, 'rgba(34, 62, 108, 0.52)');
    landG.addColorStop(0.45, 'rgba(18, 36, 70, 0.38)');
    landG.addColorStop(1, 'rgba(6, 14, 34, 0.12)');
    lctx.fillStyle = landG;
    for (const poly of LANDMASSES) {
      const pts = poly.map(([sw, d]) => at(sw, d));
      const n = pts.length, last = pts[n - 1], first = pts[0];
      lctx.beginPath();
      lctx.moveTo((last.x + first.x) / 2, (last.y + first.y) / 2);
      for (let i = 0; i < n; i++) {
        const p = pts[i], q = pts[(i + 1) % n];
        lctx.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2);
      }
      lctx.closePath();
      lctx.fill();
    }

    // Thin inner atmospheric rim
    lctx.strokeStyle = 'rgba(90, 168, 255, 0.35)';
    lctx.lineWidth = 10;
    lctx.beginPath();
    lctx.arc(cx, cy, R - 5, a0, a1);
    lctx.stroke();

    // Sunrise flare on the right limb
    const sp = at(SUN, 0), sw = Math.max(160, 0.22 * W), sh = sw * 0.16;
    lctx.save();
    lctx.translate(sp.x, sp.y);
    lctx.rotate(sp.rad);
    lctx.drawImage(flareSprite, -sw, -sh, sw * 2, sh * 2);
    lctx.restore();
  }
  bakeAtmosphere();

  function updateAtmosphere(s) {
    // 1. Cloud deck & stratospheric veil: pure GPU translate3d + opacity
    const ca = Math.max(s.cloudAlpha, s.atmoVeil);
    if (ca <= 0.004) {
      if (cloudsOn) { cloudsEl.style.opacity = '0'; cloudsEl.style.visibility = 'hidden'; cloudsOn = false; }
    } else {
      if (!cloudsOn) { cloudsEl.style.visibility = 'visible'; cloudsOn = true; }
      const cy = (-0.55 + s.cloudY * 0.95) * lh;
      cloudsEl.style.opacity = ca;
      cloudsEl.style.transform = `translate3d(0, ${cy}px, 0)`;
    }

    // 2. Planet limb: pure GPU translate3d + vertical scale (flatter curve at handoff -> full sphere arc in orbit)
    if (s.limbAlpha <= 0.004) {
      if (limbOn) { limb.style.opacity = '0'; limb.style.visibility = 'hidden'; limbOn = false; }
    } else {
      if (!limbOn) { limb.style.visibility = 'visible'; limbOn = true; }
      // Map limbR (12.5 -> 1.16) smoothly into a GPU scaleY (0.42 -> 1.0) & scaleX (1.18 -> 1.0) so the horizon visibly bends with zero canvas redraws!
      const bend = Math.min(1, Math.max(0, 1.55 / Math.max(1.16, s.limbR)));
      const sy = 0.42 + 0.58 * bend;
      const sx = 1.18 - 0.18 * bend;
      const ty = s.limbY * lh - limbPad * sy;
      limb.style.opacity = s.limbAlpha;
      // Mirror horizontally in Day mode so the sunlight flare sits on the left limb beside the Sun.
      limb.style.transform = `translate3d(0, ${ty}px, 0) scale(${isDay ? -sx : sx}, ${sy})`;
    }
  }

  function render(p) {
    const s = ascentState(p);
    // Coming back down: unhide and re-measure. The layout read also flushes styles, so in reduced motion dropping
    // `.out` below really runs the crossfade.
    if (p < 1 && earth.hidden) {
      earth.hidden = false; sky.hidden = false;
      if (reduced || clear === innerHeight) measure();
    }
    // Crossfade static pre-composited sky layers using opacity only (no full-screen gradient repaint per frame).
    const climbing = p > 0;
    if (climbing !== lastClimbing) {
      sky.classList.toggle('is-climbing', climbing);
      earth.classList.toggle('is-climbing', climbing);
      lastClimbing = climbing;
    }
    if (reduced) {
      sky.style.opacity = p >= 1 ? 0 : 1;
      skyDusk.style.opacity = 1;
      skyNight.style.opacity = 0;
      skyDay.style.opacity = isDay ? 1 : 0;
    } else {
      const duskA = Math.max(0, 1 - p / 0.45);
      const nightA = Math.max(0, 1 - Math.max(0, (p - 0.35) / 0.6));
      const dayA = isDay ? duskA : 0;
      if (duskA !== lastDuskA) {
        skyDusk.style.opacity = duskA;
        skyDusk.style.visibility = duskA > 0.004 ? 'visible' : 'hidden';
        lastDuskA = duskA;
      }
      if (nightA !== lastNightA) { skyNight.style.opacity = nightA; lastNightA = nightA; }
      if (dayA !== lastDayA) {
        skyDay.style.opacity = dayA;
        if (climbing) skyDay.style.visibility = dayA > 0.004 ? 'visible' : 'hidden';
        else skyDay.style.visibility = 'visible';
        lastDayA = dayA;
      }
    }
    const gVal = reduced ? 0 : s.groundY;
    const gaVal = reduced ? 1 : s.groundAlpha;
    if (gVal !== lastG) { for (const el of layers) el.style.setProperty('--g', reduced ? 0 : s.groundY); lastG = gVal; }
    if (s.glow !== lastGlow) { glowEl.style.setProperty('--glow', s.glow); lastGlow = s.glow; }
    if (s.farAlpha !== lastFar) { farEl.style.setProperty('--far', s.farAlpha); lastFar = s.farAlpha; }
    if (gaVal !== lastGa) { for (const el of gaLayers) el.style.setProperty('--ga', reduced ? 1 : s.groundAlpha); lastGa = gaVal; }
    const gone = !reduced && p >= 0.42;
    if (gone !== lastGone) { earth.classList.toggle('ground-gone', gone); lastGone = gone; }
    earth.classList.toggle('out', reduced && p >= 1);
    const nextInert = p > 0.15;
    if (nextInert !== lastInert) { earth.inert = nextInert; lastInert = nextInert; }
    clearTimeout(hideT);
    if (p >= 1) hideT = setTimeout(() => { earth.hidden = true; sky.hidden = true; }, reduced ? 520 : 0);
    if (reduced) {
      if (limbOn) { limb.style.opacity = '0'; limbOn = false; }
      if (cloudsOn) { cloudsEl.style.opacity = '0'; cloudsOn = false; }
      if (celEl && lastCelY !== 0) { celEl.style.transform = 'translate3d(0, 0, 0)'; lastCelY = 0; }
      if (celEl && lastCelA !== 1) { celEl.style.opacity = '1'; lastCelA = 1; }
    } else {
      updateAtmosphere(s);
      // Moon/Sun locks 1:1 to the exact left-edge Y of the curved Earth limb and fades out with it.
      if (celEl) {
        const bend = Math.min(1, Math.max(0, 1.55 / Math.max(1.16, s.limbR)));
        const sy = 0.42 + 0.58 * bend;
        const leftLimbY = s.limbY * lh + edgeDrop * sy;
        const t = Math.min(1, p / 0.4);
        const celY = t * t * (3 - 2 * t) * (leftLimbY - Math.max(0.2 * lh, 135));
        const celA = p <= 0.85 ? 1 : s.limbAlpha;
        if (celY !== lastCelY) { celEl.style.transform = `translate3d(0, ${celY}px, 0)`; lastCelY = celY; }
        if (celA !== lastCelA) { celEl.style.opacity = celA; lastCelA = celA; }
      }
    }
    const carsOn = p < 0.4;
    if (carsOn !== lastCars) { cars.setActive(carsOn); lastCars = carsOn; }
    // In Day mode on Earth, hide stars and constellations; reveal them smoothly as we climb into space.
    const out = isDay
      ? (() => {
          const vis = reduced ? (p >= 1 ? 1 : 0) : Math.max(0, Math.min(1, (p - 0.18) / 0.42));
          return { ...s, starAlpha: s.starAlpha * vis, constellationAlpha: s.constellationAlpha * vis, lineAlpha: s.lineAlpha * vis };
        })()
      : s;
    onProgress(out, p, clear);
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
  addEventListener('resize', () => { bakeAtmosphere(); measure(); render(asc.p); });
  document.fonts?.ready.then(() => { measure(); render(asc.p); });
  cue.addEventListener('click', () => asc.to(1));
  earth.querySelector('.board__porto')?.addEventListener('click', () => asc.to(1));

  const ufo = earth.querySelector('.e-ufo');
  const balloon = earth.querySelector('.e-balloon');
  const celestial = earth.querySelector('.e-celestial');
  let craftBusy = false, swapT = 0, enterT = 0, swapSeq = 0;

  const setTab = (el, on) => { if (el) el.tabIndex = on ? 0 : -1; };
  const resetCrafts = () => {
    clearTimeout(swapT);
    clearTimeout(enterT);
    swapSeq++;
    craftBusy = false;
    if (ufo) {
      ufo.classList.remove('is-launching', 'is-entering');
      ufo.classList.toggle('is-hidden', isDay);
      setTab(ufo, !isDay);
    }
    if (balloon) {
      balloon.classList.remove('is-deflating', 'is-entering');
      balloon.classList.toggle('is-hidden', !isDay);
      setTab(balloon, isDay);
    }
  };
  addEventListener('pageshow', resetCrafts);

  const wireCraft = (el, animCls, ms) => {
    if (!el) return;
    el.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      if (craftBusy || el.classList.contains('is-hidden')) return;
      craftBusy = true;
      const dest = el.href;
      if (reduced) { location.assign(dest); return; }
      let done = false;
      const go = () => { if (done) return; done = true; location.assign(dest); };
      el.classList.remove('is-entering');
      el.classList.add(animCls);
      el.addEventListener('animationend', (ev) => { if (ev.target === el) go(); });
      setTimeout(go, ms);
    });
  };
  wireCraft(ufo, 'is-launching', 1300);
  wireCraft(balloon, 'is-deflating', 1350);

  celestial?.addEventListener('click', () => {
    isDay = !isDay;
    earth.classList.toggle('is-day', isDay);
    sky.classList.toggle('is-day', isDay);
    celestial.setAttribute('aria-pressed', String(isDay));
    celestial.setAttribute('aria-label', isDay ? 'Switch to nighttime' : 'Switch to daytime');
    render(asc.p);

    clearTimeout(swapT);
    clearTimeout(enterT);
    const seq = ++swapSeq;
    craftBusy = false;
    if (reduced) { resetCrafts(); return; }

    const outEl = isDay ? ufo : balloon;
    const outCls = isDay ? 'is-launching' : 'is-deflating';
    const outMs = isDay ? 1220 : 1260;
    const inEl = isDay ? balloon : ufo;

    // Keep the incoming craft hidden until the outgoing craft has completely left the screen.
    if (inEl) {
      inEl.classList.remove('is-launching', 'is-deflating', 'is-entering');
      inEl.classList.add('is-hidden');
      setTab(inEl, false);
    }
    if (outEl) {
      outEl.classList.remove('is-entering', 'is-hidden');
      void outEl.offsetWidth;
      outEl.classList.add(outCls);
      setTab(outEl, false);
    }
    swapT = setTimeout(() => {
      if (seq !== swapSeq) return;
      if (outEl) { outEl.classList.remove(outCls); outEl.classList.add('is-hidden'); }
      if (inEl) {
        inEl.classList.remove('is-hidden');
        void inEl.offsetWidth;
        inEl.classList.add('is-entering');
        setTab(inEl, true);
        enterT = setTimeout(() => { if (seq === swapSeq) inEl.classList.remove('is-entering'); }, 960);
      }
    }, outMs);
  });

  // Initial state: reports progress and tells the sky whether it starts interactive.
  asc.emit();
  if (asc.p >= 1) onArrive(); else onLeave();
  return asc;
}
