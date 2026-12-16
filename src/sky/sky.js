import './sky.css';
import github from '../data/github.json';
import { profile } from '../data/profile.js';
import { esc } from '../lib/esc.js';
import { layoutSky, labelBoxes, zoomTransform } from './layout.js';
import { createStarfield } from './starfield.js';
import { makeSubs } from './subs.js';
import { placeTooltip } from './tooltip.js';

const SUBS = makeSubs(github.stats.merged, profile.projects.length, profile.skills.length);
const ICON = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2.5 2.5h11v11h-11zM10 2.5v11" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
const CHEV_L = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10.5 3.5 6 8l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEV_R = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5.5 3.5 10 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEV_D = '<svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><path d="M5 5.5 12 11.5 19 5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHEV_U = '<svg viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><path d="M5 10.5 12 4.5 19 10.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARR_L = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M12.5 8H3.5M7.5 4l-4 4 4 4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARR_D = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M8 3.5v9M4 8.5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;

function grid(W, H) {
  // Star-chart coordinate grid: declination arcs and right-ascension meridians around an off-screen pole.
  const cx = W * 0.5, cy = -H * 0.9, out = [];
  for (let i = 1; i <= 6; i++) {
    const r = H * 0.9 + i * Math.max(W, H) * 0.17;
    out.push(`<path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}"/>`);
  }
  for (let a = -60; a <= 60; a += 15) {
    const t = ((a + 90) * Math.PI) / 180, R = Math.max(W, H) * 2.4;
    out.push(`<path d="M ${cx} ${cy} L ${cx + R * Math.cos(t)} ${cy + R * Math.sin(t)}"/>`);
  }
  return `<g class="grid" aria-hidden="true">${out.join('')}</g>`;
}

// True when a label rectangle sits on a constellation line.
const onLine = (q, segs) => segs.some(([a, b]) => {
  for (let t = 0; t <= 1; t += 0.05) {
    const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
    if (x > q.x - 2 && x < q.x + q.w + 2 && y > q.y - 2 && y < q.y + q.h + 2) return true;
  }
  return false;
});

export function mountSky(root, { renderSection, itemsFor, onDescend }) {
  const { name, role, socials } = profile;
  root.classList.add('sky');
  root.innerHTML = `
    <canvas class="stars" aria-hidden="true"></canvas>
    <svg id="sky" aria-label="Sections as constellations">
      <defs><radialGradient id="halo"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset=".32" stop-color="#9eeeff" stop-opacity=".5"/><stop offset=".68" stop-color="#00f2fe" stop-opacity=".14"/><stop offset="1" stop-color="#00f2fe" stop-opacity="0"/></radialGradient></defs>
      <g id="world"></g>
    </svg>
    <div class="top">
      <header class="id"><p class="name">${esc(name)}</p><p class="role">${esc(role)}</p></header>
      <div class="crumb"><button id="back" type="button" title="Back to the sky (Esc)" aria-keyshortcuts="Escape">${ARR_L}<span>Sky</span></button><span class="crumb__sep" aria-hidden="true">/</span><span id="crumb-name"></span></div>
      <nav class="links" aria-label="Elsewhere"><a href="${esc(socials.github)}" target="_blank" rel="noopener noreferrer">GitHub</a><a href="mailto:${esc(socials.email)}">Email</a></nav>
    </div>
    <div class="stage-nav" aria-label="Switch constellation">
      <button class="stage-btn stage-btn--prev" id="prev-cst" type="button" aria-label="Previous constellation" aria-keyshortcuts="ArrowLeft">${CHEV_L}</button>
      <button class="stage-btn stage-btn--next" id="next-cst" type="button" aria-label="Next constellation" aria-keyshortcuts="ArrowRight">${CHEV_R}</button>
    </div>
    <div class="corner sky-foot">
      <button class="earth-btn" id="to-earth" type="button" title="Return to Earth" aria-label="Return to Earth"><span class="earth-btn__arrow">${ARR_D}</span><span class="earth-btn__txt">Earth</span><span class="earth-btn__chev">${CHEV_D}</span></button>
      <p class="hint">Select a constellation</p>
    </div>
    <aside class="panel" id="panel" aria-label="Details" tabindex="-1">
      <div class="panel__bar"><button class="panel-close" type="button" aria-label="Hide details" aria-expanded="true" aria-controls="panel-body"><span class="ico-side">${ICON}</span><span class="ico-sheet">${CHEV_D}</span><span class="btn-lbl">Hide details</span></button></div>
      <div class="panel__body" id="panel-body"></div>
    </aside>
    <button class="reopen" type="button" aria-label="Show details" aria-expanded="false" aria-controls="panel-body"><span class="ico-side">${ICON}</span><span class="ico-sheet">${CHEV_U}</span><span class="btn-lbl">Show details</span></button>
    <div class="tip" role="tooltip" id="tip"></div>`;

  const $ = (s) => root.querySelector(s);
  const svg = $('#sky'), world = $('#world'), panel = $('#panel'), body = $('#panel-body');
  const crumb = $('.crumb'), stageNav = $('.stage-nav'), prevBtn = $('#prev-cst'), nextBtn = $('#next-cst');
  const foot = $('.sky-foot'), earthBtn = $('#to-earth'), closeBtn = $('.panel-close'), reopen = $('.reopen'), tip = $('#tip');
  const field = createStarfield($('.stars'), { still: reduced, coarse });

  let interactive = true, queued = null, W, H, L, starY0 = 0, starY1 = 1, current = null, selected = null, collapsed = false, settled = true, pinned = false, lastPointer = 'mouse', settleT = 0;
  const items = {}; // id -> [{title, meta, hint, label}]
  const itemStars = {}; // id -> star indexes (brightest first)

  function render() {
    W = innerWidth; H = innerHeight;
    L = layoutSky(W, H, SUBS);
    const ys = L.constellations.flatMap((c) => c.stars.map((s) => s.y));
    starY0 = Math.min(...ys) - 6;
    starY1 = Math.max(...ys) + 6;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const boxes = labelBoxes(L);
    world.innerHTML = grid(W, H) + L.constellations.map((c, ci) => {
      items[c.id] ??= itemsFor(c.id);
      const its = items[c.id].slice(0, c.stars.length);
      itemStars[c.id] = c.stars.map((s, i) => [s.r, i]).sort((a, b) => b[0] - a[0]).slice(0, its.length).map((x) => x[1]);
      const own = boxes.filter((b) => b.id === c.id);
      const lb = own.find((b) => b.kind === 'label');
      const x0 = Math.min(c.box.x, ...own.map((b) => b.x)) - 10, y0 = Math.min(c.box.y, ...own.map((b) => b.y)) - 4;
      const x1 = Math.max(c.box.x + c.box.w, ...own.map((b) => b.x + b.w)) + 10, y1 = Math.max(c.box.y + c.box.h, ...own.map((b) => b.y + b.h)) + 4;
      return `<g class="cst" data-id="${c.id}" style="--i:${ci}">
        <a class="cst-link" href="#/${c.id}" aria-label="${esc(c.name)}: ${esc(c.subText)}">
          <rect class="hit" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12"/>
          <rect class="ring" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12"/>
          ${c.lines.map(([a, b]) => `<line pathLength="1" x1="${c.stars[a].x}" y1="${c.stars[a].y}" x2="${c.stars[b].x}" y2="${c.stars[b].y}"/>`).join('')}
          ${c.stars.map((s, i) => `<circle class="glow" data-i="${i}" cx="${s.x}" cy="${s.y}" r="${s.r * 4.2}"/><circle class="star" data-i="${i}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join('')}
          ${lb ? `<rect class="label-pill" x="${lb.x - 10}" y="${lb.y - 4}" width="${lb.w + 20}" height="${lb.h + 8}" rx="11"/>` : ''}
          <text class="label" x="${c.label.x}" y="${c.label.y}" text-anchor="${c.label.anchor}">${esc(c.name)}</text>
          <text class="sub" x="${c.sub.x}" y="${c.sub.y}" text-anchor="${c.label.anchor}">${esc(c.subText)}</text>
        </a>
        <g class="items">${its.map((it, n) => {
          const s = c.stars[itemStars[c.id][n]];
          return `<g class="item" role="button" tabindex="-1" aria-hidden="true" data-n="${n}" data-i="${itemStars[c.id][n]}" aria-label="${esc(it.title)}" aria-description="${esc(it.meta)}">
            <circle class="item-ring" cx="${s.x}" cy="${s.y}" r="10"/><circle class="item-hit" cx="${s.x}" cy="${s.y}" r="16"/>
            <text class="item-label" data-full="${esc(it.label ?? it.title)}" x="${s.x}" y="${s.y}" font-size="11">${esc(it.label ?? it.title)}</text></g>`;
        }).join('')}</g>
      </g>`;
    }).join('');
    syncActive();
    if (current) zoomTo(true);
  }

  const cur = () => L.constellations.find((c) => c.id === current);

  function syncActive() {
    world.querySelectorAll('.cst').forEach((el) => {
      const on = el.dataset.id === current;
      el.classList.toggle('active', on);
      el.classList.toggle('selected', !current && el.dataset.id === selected);
      el.querySelector('.cst-link').setAttribute('tabindex', current ? '-1' : '0');
      el.querySelectorAll('.item').forEach((it) => {
        it.setAttribute('tabindex', on ? '0' : '-1');
        it.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
    });
    crumb.inert = !current; // the invisible "Sky" button is not a tab stop at the root
    stageNav.inert = !current;
    foot.inert = !!current;
    if (current) {
      const idx = L.constellations.findIndex((c) => c.id === current);
      const len = L.constellations.length;
      const prev = L.constellations[(idx - 1 + len) % len];
      const next = L.constellations[(idx + 1) % len];
      prevBtn.title = `Previous: ${prev.name} (←)`;
      prevBtn.setAttribute('aria-label', `Previous: ${prev.name}`);
      nextBtn.title = `Next: ${next.name} (→)`;
      nextBtn.setAttribute('aria-label', `Next: ${next.name}`);
    }
    syncPanel();
  }

  function syncPanel() {
    panel.inert = !current || collapsed;
    root.classList.toggle('collapsed', collapsed);
    closeBtn.setAttribute('aria-expanded', String(!collapsed));
    reopen.setAttribute('aria-expanded', String(!collapsed));
  }

  /* ---------- Zoom ---------- */
  // Desktop zooms #world for razor-sharp vector text & smooth original choreography;
  // Mobile (coarse) zooms #sky (GPU layer during motion, crisp once settled) with lighter effects.
  const zoomEl = coarse ? svg : world;
  let zoomPauseT = 0, lastZoom = null;
  function pauseStarsBriefly(ms = 950) {
    field.setPaused(true);
    clearTimeout(zoomPauseT);
    zoomPauseT = setTimeout(() => { if (settled) field.setPaused(false); }, ms);
  }

  function settle() {
    clearTimeout(settleT);
    clearTimeout(zoomPauseT);
    root.classList.remove('zooming');
    if (settled) return;
    settled = true;
    if (coarse && lastZoom && lastZoom.c.id === current) {
      layoutItemLabels(lastZoom.c, lastZoom.tx, lastZoom.ty, lastZoom.s);
    }
    root.classList.add('settled');
    field.setPaused(false);
    if (queued) { // Enter/Space on a star during the zoom: run it now
      const q = queued;
      queued = null;
      if (q.id === current) { hover(q.id, q.n, true); activate(q.id, q.n); return; }
    }
    const f = document.activeElement?.closest?.('.item');
    if (shown) showTip(shown.id, shown.n);
    else if (f) hover(f.closest('.cst').dataset.id, +f.dataset.n, true);
  }

  function zoomTo(instant) {
    const c = cur();
    if (!c) return;
    const raw = zoomTransform(c.box, W, H, { portrait: L.portrait, panelOpen: !collapsed });
    let { tx, ty, s } = raw;
    // Cap mobile zoom scale to avoid blowing up high-DPR SVG tile memory during scale transitions.
    if (coarse && s > 1.85) {
      const bx = c.box.x + c.box.w / 2, by = c.box.y + c.box.h / 2;
      const cxT = tx + bx * s, cyT = ty + by * s;
      s = 1.85;
      tx = cxT - bx * s;
      ty = cyT - by * s;
    }
    lastZoom = { c, tx, ty, s };
    if (instant) {
      zoomEl.style.transition = 'none';
      root.classList.remove('zooming');
    } else {
      settled = false;
      root.classList.remove('settled');
      root.classList.add('zooming');
      field.setPaused(true);
      clearTimeout(settleT);
      settleT = setTimeout(settle, coarse ? 520 : 1050);
    }
    zoomEl.style.transform = coarse ? `translate3d(${tx}px, ${ty}px, 0) scale(${s})` : `translate(${tx}px, ${ty}px) scale(${s})`;
    if (!coarse) layoutItemLabels(c, tx, ty, s);
    if (instant) {
      settled = false;
      settle();
      zoomEl.getBoundingClientRect();
      zoomEl.style.transition = '';
    }
  }

  // Item labels scale with viewport size, stay strictly inside the visible constellation stage,
  // and avoid overlapping each other, stars, Prev/Next controls, and constellation lines.
  function layoutItemLabels(c, tx, ty, s) {
    const hit = (coarse ? 22 : 16) / s;
    const stageW = L.portrait || collapsed ? W : W - Math.min(560, 0.46 * W);
    const stageH = L.portrait ? (collapsed ? H - 104 : 0.38 * H - 56) : H - 80;
    const compact = L.portrait || stageW < 520 || stageH < 280;
    const fs = L.portrait && (W < 420 || stageH < 240) ? 9 : compact ? 10 : 11;
    const chW = fs * 0.62;
    const h = fs + 2;
    const maxCh = L.portrait && W < 420 ? 14 : compact ? 18 : 30;
    const leftBound = 12;
    const rightBound = stageW - 12;
    const topBound = L.portrait ? 58 : 66;
    const bottomBound = L.portrait ? (collapsed ? H - 56 : 0.38 * H - 10) : H - 14;

    // Prev/Next circular buttons to avoid covering with labels
    const btnMidY = L.portrait ? (56 + bottomBound) / 2 : H / 2;
    const btnSz = L.portrait ? 46 : 44;
    const btnPad = L.portrait ? 12 : 20;
    const btns = [
      { x: btnPad, y: btnMidY - btnSz / 2, w: btnSz, h: btnSz },
      { x: stageW - btnPad - btnSz, y: btnMidY - btnSz / 2, w: btnSz, h: btnSz },
    ];

    const scr = (st) => ({ x: tx + st.x * s, y: ty + st.y * s });
    const pts = c.stars.map(scr);
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length, cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    const dots = pts.map((p, i) => ({ ...p, r: c.stars[i].r * s + 5 }));
    const segs = c.lines.map(([a, b]) => [pts[a], pts[b]]);
    const placed = [];

    const overlapRect = (a, b, gx = 0, gy = 0) =>
      a.x < b.x + b.w + gx && b.x < a.x + a.w + gx && a.y < b.y + b.h + gy && b.y < a.y + a.h + gy;
    const clampX = (x, w) => Math.min(Math.max(x, leftBound), Math.max(leftBound, rightBound - w));
    const clampY = (y) => Math.min(Math.max(y, topBound), Math.max(topBound, bottomBound - h));

    world.querySelectorAll(`.cst[data-id="${c.id}"] .item`).forEach((it) => {
      const st = c.stars[+it.dataset.i], p = pts[+it.dataset.i], t = it.querySelector('text');
      const full = t.dataset.full ?? t.textContent;
      const shownTxt = full.length > maxCh ? `${full.slice(0, maxCh - 1).trimEnd()}…` : full;
      t.textContent = shownTxt;
      const w = Math.min(shownTxt.length * chW, Math.max(40, rightBound - leftBound));
      const sx = p.x >= cx ? 1 : -1, sy = p.y >= cy ? 1 : -1;
      const ox = compact ? 10 : 12;
      const dy1 = compact ? 16 : 20, dy2 = compact ? 30 : 38;
      const uy1 = compact ? -8 : -10, uy2 = compact ? -22 : -28;

      const raw = [];
      for (const side of [sx, -sx]) for (const v of [sy, -sy]) for (const dy of v > 0 ? [dy1, dy2] : [uy1, uy2])
        raw.push([side * ox, dy, side > 0 ? 'start' : 'end']);
      raw.push(
        [0, sy > 0 ? dy1 + 8 : uy1 - 8, 'middle'],
        [0, sy > 0 ? uy1 - 8 : dy1 + 8, 'middle'],
        [0, sy > 0 ? dy2 + 10 : uy2 - 10, 'middle'],
        [0, sy > 0 ? uy2 - 10 : dy2 + 10, 'middle'],
      );

      // Build strictly in-bounds candidates (clamping any box that would cross a viewport edge)
      const cands = [];
      const addCand = (x, y) => {
        const cx0 = clampX(x, w), cy0 = clampY(y);
        cands.push({ x: cx0, y: cy0, w, h });
      };
      for (const [dx, dy, anchor] of raw) {
        const x0 = p.x + dx - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0);
        const y0 = p.y + dy - fs;
        addCand(x0, y0);
      }
      // Extra vertical nudges around the star in case stars are tightly packed
      for (const step of [h + 5, -(h + 5), 2 * (h + 5), -2 * (h + 5)]) {
        addCand(p.x - w / 2, p.y - fs / 2 + step);
      }

      const score = (q) => {
        let pen = 0;
        for (const o of placed) if (overlapRect(q, o, 5, 3)) pen += 10000;
        for (const b of btns) if (overlapRect(q, b, 2, 2)) pen += 2000;
        for (const d of dots) if (q.x < d.x + d.r && d.x - d.r < q.x + q.w && q.y < d.y + d.r && d.y - d.r < q.y + q.h) pen += 1500;
        if (onLine(q, segs)) pen += 300;
        const dist = Math.hypot(q.x + q.w / 2 - p.x, q.y + q.h / 2 - p.y);
        return pen + dist * 0.5;
      };

      let pick = cands[0], best = score(pick);
      for (let i = 1; i < cands.length; i++) {
        const sc = score(cands[i]);
        if (sc < best) { best = sc; pick = cands[i]; }
      }
      placed.push(pick);
      t.setAttribute('font-size', fs / s);
      t.setAttribute('text-anchor', 'start');
      t.setAttribute('x', (pick.x - tx) / s);
      t.setAttribute('y', (pick.y + fs - ty) / s);
      it.querySelector('.item-ring').setAttribute('r', (compact ? 8.5 : 10) / s);
      it.querySelector('.item-hit').setAttribute('r', hit);
    });
  }
  let closeT = 0, zoomRaf = 0;
  function finishClose() {
    clearTimeout(closeT);
    closeT = 0;
    if (!root.classList.contains('closing')) return;
    root.classList.remove('closing');
    field.setPaused(false);
  }
  zoomEl.addEventListener('transitionend', (e) => {
    if (e.target !== zoomEl || e.propertyName !== 'transform') return;
    if (current) settle();
    else finishClose();
  });

  /* ---------- Hover window ---------- */
  // Panel rows that correspond to stars, ordered by their data-item index (same order as itemsFor).
  const panelItems = () => [...body.querySelectorAll('[data-item]')].sort((a, b) => a.dataset.item - b.dataset.item);
  const starEl = (id, i) => world.querySelector(`.cst[data-id="${id}"] .star[data-i="${i}"]`);

  function setHot(id, n, on) {
    const i = itemStars[id]?.[n];
    if (i == null) return;
    world.querySelectorAll(`.cst[data-id="${id}"] .star[data-i="${i}"], .cst[data-id="${id}"] .glow[data-i="${i}"]`).forEach((el) => el.classList.toggle('hot', on));
    world.querySelector(`.cst[data-id="${id}"] .item[data-n="${n}"]`)?.classList.toggle('hot', on);
    panelItems()[n]?.toggleAttribute('data-hot', on);
  }

  // Area the window must stay out of: the open panel, or the collapsed mobile handle.
  function avoidRect() {
    if (!current) return null;
    if (!collapsed) { const r = panel.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }
    return L.portrait ? { x: 0, y: H - 56, w: W, h: 56 } : null;
  }

  function showTip(id, n) {
    const it = items[id]?.[n];
    const star = starEl(id, itemStars[id]?.[n]);
    if (!settled || !it || !star) return;
    tip.innerHTML = `<b>${esc(it.title)}</b>${it.meta ? `<span>${esc(it.meta)}</span>` : ''}<i>${lastPointer === 'mouse' ? 'Click' : 'Tap'} to open</i>`;
    const r = star.getBoundingClientRect();
    const p = placeTooltip({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, { w: tip.offsetWidth, h: tip.offsetHeight }, { W, H }, avoidRect());
    tip.style.transform = `translate(${p.x}px, ${p.y}px)`;
    tip.classList.add('show');
  }

  let shown = null;
  function hover(id, n, on) {
    if (shown) setHot(shown.id, shown.n, false);
    shown = on ? { id, n } : null;
    if (on) { setHot(id, n, true); showTip(id, n); } else { tip.classList.remove('show'); pinned = false; }
  }

  let flashT = 0, activeItem = null;
  function highlightRow(n) {
    const el = panelItems()[n];
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    panelItems().forEach((x) => x.removeAttribute('data-flash'));
    el.setAttribute('data-flash', '');
    clearTimeout(flashT);
    flashT = setTimeout(() => el.removeAttribute('data-flash'), 1500);
  }
  function activate(id, n) {
    activeItem = n;
    if (collapsed) { setCollapsed(false, false); hover(id, n, true); } // the window appears once the zoom settles
    highlightRow(n);
    if (lastPointer !== 'mouse') pinned = true; // touch: keep the window up until the next tap elsewhere
  }

  world.addEventListener('pointerover', (e) => {
    if (!current && selected && e.target.closest?.('.cst-link')) selectRoot(null, { focus: false });
    const it = e.target.closest?.('.item');
    if (it && e.pointerType === 'mouse') hover(it.closest('.cst').dataset.id, +it.dataset.n, true);
  });
  world.addEventListener('pointerout', (e) => {
    const it = e.target.closest?.('.item');
    if (it && e.pointerType === 'mouse' && !it.contains(e.relatedTarget) && !pinned) hover(null, null, false);
  });
  world.addEventListener('focusin', (e) => {
    const link = !current && e.target.closest?.('.cst-link');
    if (link) selectRoot(link.closest('.cst').dataset.id, { focus: false });
    const it = e.target.closest?.('.item');
    if (it) hover(it.closest('.cst').dataset.id, +it.dataset.n, true);
  });
  world.addEventListener('focusout', (e) => { if (e.target.closest?.('.item') && !pinned) hover(null, null, false); });
  world.addEventListener('click', (e) => {
    const it = e.target.closest?.('.item');
    if (!it) return;
    const id = it.closest('.cst').dataset.id, n = +it.dataset.n;
    if (!settled) { if (id === current) queued = { id, n }; return; } // only for the constellation being zoomed to
    hover(id, n, true);
    activate(id, n);
  });
  world.addEventListener('keydown', (e) => {
    const it = e.target.closest?.('.item');
    if (it && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); it.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  addEventListener('pointerdown', (e) => {
    if (!interactive) return;
    lastPointer = e.pointerType;
    if (pinned && !e.target.closest?.('.item')) { pinned = false; hover(null, null, false); }
  });

  /* ---------- Navigation ---------- */
  function setCollapsed(v, moveFocus = true) {
    collapsed = v;
    hover(null, null, false);
    syncPanel();
    zoomTo();
    if (!moveFocus) return;
    if (v) reopen.focus({ preventScroll: true });
    else setTimeout(() => body.querySelector('h2')?.focus({ preventScroll: true }), 0);
  }

  function open(id, first) {
    const c = L.constellations.find((x) => x.id === id);
    if (!c) { // an old anchor or junk hash: drop it so the URL, the sky and the ascent agree there is no section
      history.replaceState(null, '', location.pathname + location.search);
      return close(first);
    }
    const fromRoot = !current;
    const switching = current !== id;
    clearTimeout(closeT);
    closeT = 0;
    cancelAnimationFrame(zoomRaf);
    zoomRaf = 0;
    root.classList.remove('closing');
    queued = null;
    activeItem = null;
    selected = null;
    current = id;
    if (fromRoot) collapsed = false;
    hover(null, null, false);
    root.classList.add('in');
    syncActive();
    if (switching || first) {
      body.innerHTML = renderSection(id);
      body.scrollTop = 0;
      panelItems().forEach((el) => {
        const n = Number(el.dataset.item);
        // Hovering (mouse), focusing, or tapping a panel item lights its star; the tooltip window is only for the star itself.
        const light = () => { activeItem = n; hover(id, n, true); tip.classList.remove('show'); };
        el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') light(); });
        el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hover(null, null, false); });
        el.addEventListener('focusin', light);
        el.addEventListener('focusout', () => hover(null, null, false));
        el.addEventListener('click', light);
      });
    }
    if (first || reduced) {
      zoomTo(true);
    } else {
      // Decouple innerHTML DOM layout from frame 1 of the GPU zoom transition so mobile never janks on tap.
      settled = false;
      root.classList.remove('settled');
      field.setPaused(true);
      zoomRaf = requestAnimationFrame(() => { zoomRaf = 0; if (current === id) zoomTo(false); });
    }
    $('#crumb-name').textContent = c.name;
    if (!collapsed) {
      setTimeout(() => {
        const h = body.querySelector('h2');
        if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      }, first ? 0 : 60);
    }
  }

  function close(first) {
    const prev = current;
    cancelAnimationFrame(zoomRaf);
    zoomRaf = 0;
    queued = null;
    activeItem = null;
    selected = prev && !first && !coarse ? prev : null;
    current = null;
    lastZoom = null;
    collapsed = false;
    root.classList.remove('in', 'collapsed', 'settled', 'zooming');
    settled = true;
    hover(null, null, false);
    syncActive();
    if (!first && !reduced) {
      if (coarse) {
        // Mobile: keep SVG child labels hidden while #sky zooms out on GPU, then remove will-change for crisp text.
        root.classList.add('closing');
        zoomEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
        pauseStarsBriefly(500);
        clearTimeout(closeT);
        closeT = setTimeout(finishClose, 500);
      } else {
        zoomEl.style.transform = '';
        pauseStarsBriefly(950);
      }
    } else {
      root.classList.remove('closing');
      zoomEl.style.transform = '';
    }
    if (prev && !first && !coarse) world.querySelector(`.cst[data-id="${prev}"] .cst-link`)?.focus({ preventScroll: true });
  }

  function route(first) {
    const id = location.hash.replace(/^#\/?/, '');
    // Entries opened from the sky are marked so leaving can pop them instead of stacking a new one.
    if (id && !current && !first) history.replaceState({ sky: 1 }, '');
    id ? open(id, first) : close(first);
  }

  // Switching constellations replaces the entry; opening from the sky pushes one.
  function goTo(id) {
    if (id === current) return;
    if (current) { history.replaceState(history.state, '', `#/${id}`); route(false); }
    else location.hash = `/${id}`;
  }
  // Leaving pops the entry we pushed; a deep link has nothing to pop, so it is replaced with the bare URL.
  function leave() {
    if (history.state?.sky) history.back();
    else { history.replaceState(null, '', location.pathname + location.search); route(false); }
  }

  function selectRoot(id, { focus = true } = {}) {
    selected = id;
    world.querySelectorAll('.cst').forEach((el) => el.classList.toggle('selected', !current && el.dataset.id === selected));
    if (focus && selected && !current) {
      world.querySelector(`.cst[data-id="${selected}"] .cst-link`)?.focus({ preventScroll: true });
    }
  }

  function stepRoot(dir) {
    const len = L.constellations.length;
    if (!len) return;
    const focusedId = document.activeElement?.closest?.('.cst-link')?.closest('.cst')?.dataset.id;
    const base = focusedId || selected;
    const idx = base ? L.constellations.findIndex((c) => c.id === base) : -1;
    const next = idx < 0
      ? (dir > 0 ? 0 : len - 1)
      : (idx + dir + len) % len;
    selectRoot(L.constellations[next].id);
  }

  function step(dir) {
    if (!current) return;
    const idx = L.constellations.findIndex((c) => c.id === current);
    if (idx < 0) return;
    const len = L.constellations.length;
    goTo(L.constellations[(idx + dir + len) % len].id);
  }

  function stepItem(dir) {
    if (!current) return;
    const list = items[current];
    if (!list?.length) return;
    const next = activeItem == null
      ? (dir > 0 ? 0 : list.length - 1)
      : (activeItem + dir + list.length) % list.length;
    activeItem = next;
    hover(current, next, true);
    if (!collapsed) {
      tip.classList.remove('show');
      highlightRow(next);
    }
  }

  addEventListener('hashchange', () => route(false));
  $('#back').addEventListener('click', leave);
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
  earthBtn.addEventListener('click', () => onDescend?.());
  closeBtn.addEventListener('click', () => setCollapsed(true));
  reopen.addEventListener('click', () => setCollapsed(false));
  addEventListener('keydown', (e) => {
    if (!interactive || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, [contenteditable]')) return;
    if (e.key === 'Escape' && current) { leave(); return; }
    if (e.key === 'ArrowLeft') { e.preventDefault(); current ? step(-1) : stepRoot(-1); return; }
    if (e.key === 'ArrowRight') { e.preventDefault(); current ? step(1) : stepRoot(1); return; }
    if (!current && e.key === 'Enter') {
      const link = e.target.closest?.('.cst-link');
      const id = link ? link.closest('.cst').dataset.id : selected;
      if (id && (link || !e.target.closest?.('a, button'))) {
        e.preventDefault();
        goTo(id);
        return;
      }
    }
    if (current && e.key === 'ArrowDown') { e.preventDefault(); stepItem(1); return; }
    if (current && e.key === 'ArrowUp') { e.preventDefault(); stepItem(-1); return; }
    const c = L.constellations.find((x) => x.key === e.key);
    if (c) goTo(c.id);
  });

  // Rebuild once per frame, and only when the size really changed (mobile URL bars fire resize on scroll).
  let lastW = innerWidth, lastH = innerHeight, rz = 0;
  addEventListener('resize', () => {
    if (rz) return;
    rz = requestAnimationFrame(() => {
      rz = 0;
      if (innerWidth === lastW && innerHeight === lastH) return;
      lastW = innerWidth; lastH = innerHeight;
      const f = document.activeElement?.closest?.('.item, .cst-link');
      const keep = f && { id: f.closest('.cst').dataset.id, n: f.dataset.n };
      hover(null, null, false);
      field.resize();
      render();
      applyProgress();
      if (keep) world.querySelector(`.cst[data-id="${keep.id}"] ${keep.n == null ? '.cst-link' : `.item[data-n="${keep.n}"]`}`)?.focus({ preventScroll: true });
    });
  });

  /* ---------- Earth hand-off ---------- */
  // While the camera is still rising (p < 1) the constellations are faint, shrunken silhouettes and the sky is inert.
  // From the ground they sit in a band at the top of the sky (above `clear`, the billboard's top edge in px),
  // then grow from there into their real layout positions as p goes to 1.
  let prog = null, lastAsc = null, lastLabels = null, lastSk = -1, lastCstA = -1, lastLineA = -1, lastStarA = -1, lastSkyTf = '';
  function applyProgress() {
    if (!prog) return;
    const { st, p, clear } = prog;
    // Hold constellations at distant scale while Earth & Moon/Sun are in view; zoom in once we reach outer space (p >= 0.78).
    const z = Math.max(0, Math.min(1, (p - 0.78) / 0.22)), e = z * z * (3 - 2 * z);
    const top = 0.04 * H;
    // At least the top 30%: on tall portrait boards the lowest shapes may pass behind the billboard's top rather than collapse.
    const bottom = Math.max(0.3 * H, Math.min(0.4 * H, (clear ?? H) - 16));
    const kMax = L.portrait ? 0.5 : 0.58, k0 = Math.max(0.12, Math.min(kMax, (bottom - top) / (starY1 - starY0)));
    const ty0 = top - starY0 * k0, k = k0 + (1 - k0) * e;
    const asc = p < 1;
    if (asc !== lastAsc) { root.classList.toggle('ascending', asc); lastAsc = asc; }
    if (st.labelsOn !== lastLabels) { root.classList.toggle('labels-on', st.labelsOn); lastLabels = st.labelsOn; }
    if (st.constellationAlpha !== lastCstA) { svg.style.setProperty('--cst-a', st.constellationAlpha); lastCstA = st.constellationAlpha; }
    // On mobile (coarse), step --cst-line to avoid per-frame full-SVG re-rasterization while #sky scales.
    const lineA = coarse ? (st.lineAlpha >= 0.9 ? 1 : 0.6) : st.lineAlpha;
    if (lineA !== lastLineA) { svg.style.setProperty('--cst-line', coarse ? (st.lineAlpha >= 0.9 ? 1 : 0.6) : st.lineAlpha); lastLineA = lineA; }
    // Keep --sk subtle on Earth and settle it right before the space zoom begins so landing triggers zero SVG re-raster/blink.
    const sk = p < 0.78 ? 1.15 : 1;
    if (sk !== lastSk) {
      svg.style.setProperty('--sk', sk);
      lastSk = sk;
    }
    const climbing = p > 0 && p < 1;
    field.setPaused(climbing || !settled);
    if (st.starAlpha !== lastStarA) { field.look(st.starAlpha, st.starAlpha); lastStarA = st.starAlpha; }
    if (asc) {
      const tx = (W * 0.5) * (1 - k), ty = (1 - e) * ty0;
      const tf = `translate3d(${tx}px, ${ty}px, 0) scale(${k})`;
      if (tf !== lastSkyTf) { svg.style.transform = tf; lastSkyTf = tf; }
    } else if (!coarse || !current) {
      // Keep identity translate3d so #sky is never torn down/demoted from its GPU layer at p=1 (prevents 1-frame black blink).
      const tf = 'translate3d(0, 0, 0)';
      if (tf !== lastSkyTf) { svg.style.transform = tf; lastSkyTf = tf; }
    }
  }
  const setProgress = (st, p, clear) => { prog = { st, p, clear }; applyProgress(); };
  // One h1 per mode: the billboard's on Earth, this header's in the sky.
  const nameEl = $('.id .name');
  const setInteractive = (on) => {
    interactive = on;
    root.inert = !on;
    if (!on) selectRoot(null, { focus: false });
    if (on) root.removeAttribute('aria-hidden'); else root.setAttribute('aria-hidden', 'true');
    if (on) { nameEl.setAttribute('role', 'heading'); nameEl.setAttribute('aria-level', '1'); }
    else { nameEl.removeAttribute('role'); nameEl.removeAttribute('aria-level'); }
  };

  /* ---------- Start ---------- */
  root.classList.add('instant');
  field.resize();
  render();
  route(true);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('instant')));
  setInteractive(true);
  return { setProgress, setInteractive, get interactive() { return interactive; }, get current() { return current; } };
}
