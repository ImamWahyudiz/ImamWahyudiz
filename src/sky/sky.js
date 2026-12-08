import './sky.css';
import github from '../data/github.json';
import { profile } from '../data/profile.js';
import { esc } from '../lib/esc.js';
import { layoutSky, labelBoxes, zoomTransform } from './layout.js';
import { createStarfield } from './starfield.js';

// Panel elements that correspond to each constellation's items (same order as itemsFor).
const ITEM_SEL = {
  contributions: '.org-grid .org',
  hackweek: '.layer',
  projects: '.project',
  skills: '.skills__group',
  contact: '.contact a',
};

const SUBS = {
  contributions: `${github.stats.merged} merged upstream PRs`,
  projects: `${profile.projects.length} selected builds`,
  skills: `${profile.skills.length} groups`,
};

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

export function mountSky(root, { renderSection, itemsFor }) {
  const { name, role, socials } = profile;
  root.classList.add('sky');
  root.innerHTML = `
    <canvas class="stars" aria-hidden="true"></canvas>
    <svg id="sky" aria-label="Sections as constellations">
      <defs><radialGradient id="halo"><stop offset="0" stop-color="#bfefff" stop-opacity=".55"/><stop offset="1" stop-color="#00f2fe" stop-opacity="0"/></radialGradient></defs>
      <g id="world"></g>
    </svg>
    <header class="corner id"><h1>${esc(name)}</h1><p>${esc(role)}</p></header>
    <nav class="corner links" aria-label="Elsewhere"><a href="${esc(socials.github)}" target="_blank" rel="noopener noreferrer">GitHub</a><a href="mailto:${esc(socials.email)}">Email</a></nav>
    <p class="corner hint">Pick a constellation to open it<span class="keys"> &nbsp;·&nbsp; keys <kbd>1</kbd>–<kbd>5</kbd> &nbsp;·&nbsp; <kbd>Esc</kbd> to return</span></p>
    <div class="corner crumb"><button id="back" type="button">Sky</button><span aria-hidden="true">/</span><span id="crumb-name"></span></div>
    <aside class="panel" id="panel" aria-label="Details" tabindex="-1"><div class="panel__body" id="panel-body"></div></aside>
    <button class="toggle" type="button" aria-controls="panel-body" aria-expanded="true">Hide details</button>
    <div class="tip" role="tooltip" id="tip"></div>`;

  const $ = (s) => root.querySelector(s);
  const svg = $('#sky'), world = $('#world'), panel = $('#panel'), body = $('#panel-body');
  const toggle = $('.toggle'), tip = $('#tip');
  const field = createStarfield($('.stars'), { still: reduced });

  let W, H, L, current = null, collapsed = false, pinned = false, lastPointer = 'mouse';
  const items = {}; // id -> [{title, meta, hint, label}]
  const itemStars = {}; // id -> star indexes (brightest first)

  function render() {
    W = innerWidth; H = innerHeight;
    L = layoutSky(W, H, SUBS);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const boxes = labelBoxes(L);
    world.innerHTML = grid(W, H) + L.constellations.map((c, ci) => {
      items[c.id] ??= itemsFor(c.id);
      const its = items[c.id].slice(0, c.stars.length);
      itemStars[c.id] = c.stars.map((s, i) => [s.r, i]).sort((a, b) => b[0] - a[0]).slice(0, its.length).map((x) => x[1]);
      const own = boxes.filter((b) => b.id === c.id);
      const x0 = Math.min(c.box.x, ...own.map((b) => b.x)), y0 = Math.min(c.box.y, ...own.map((b) => b.y));
      const x1 = Math.max(c.box.x + c.box.w, ...own.map((b) => b.x + b.w)), y1 = Math.max(c.box.y + c.box.h, ...own.map((b) => b.y + b.h));
      return `<g class="cst" data-id="${c.id}" style="--i:${ci}">
        <a class="cst-link" href="#/${c.id}" aria-label="${esc(c.name)}: ${esc(c.subText)}">
          <rect class="hit" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12"/>
          <rect class="ring" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="12"/>
          ${c.lines.map(([a, b]) => `<line pathLength="1" x1="${c.stars[a].x}" y1="${c.stars[a].y}" x2="${c.stars[b].x}" y2="${c.stars[b].y}"/>`).join('')}
          ${c.stars.map((s, i) => `<circle class="glow" data-i="${i}" cx="${s.x}" cy="${s.y}" r="${s.r * 5}"/><circle class="star" data-i="${i}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join('')}
          <text class="label" x="${c.label.x}" y="${c.label.y}" text-anchor="${c.label.anchor}">${esc(c.name)}</text>
          <text class="sub" x="${c.sub.x}" y="${c.sub.y}" text-anchor="${c.label.anchor}">${esc(c.subText)}</text>
        </a>
        <g class="items">${its.map((it, n) => {
          const s = c.stars[itemStars[c.id][n]];
          return `<g class="item" role="button" tabindex="-1" aria-hidden="true" data-n="${n}" data-i="${itemStars[c.id][n]}" aria-label="${esc(it.title)}. ${esc(it.meta)}">
            <circle class="item-ring" cx="${s.x}" cy="${s.y}" r="10"/><circle class="item-hit" cx="${s.x}" cy="${s.y}" r="16"/>
            <text class="item-label" x="${s.x}" y="${s.y}" font-size="11">${esc(it.label ?? it.title)}</text></g>`;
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
      el.querySelector('.cst-link').setAttribute('tabindex', current ? '-1' : '0');
      el.querySelectorAll('.item').forEach((it) => {
        it.setAttribute('tabindex', on ? '0' : '-1');
        it.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
    });
  }

  function zoomTo(instant) {
    const c = cur();
    if (!c) return;
    const { tx, ty, s } = zoomTransform(c.box, W, H, { portrait: L.portrait, panelOpen: !collapsed });
    if (instant) world.style.transition = 'none';
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
    // Keep item labels, rings and hit areas a constant on-screen size whatever the zoom.
    const hit = (coarse ? 22 : 16) / s;
    const area = { r: L.portrait || collapsed ? W - 12 : W - Math.min(560, 0.46 * W) - 12, l: 12, t: 12, b: L.portrait && !collapsed ? 0.38 * H : H - 12 };
    const scr = (st) => ({ x: tx + st.x * s, y: ty + st.y * s });
    const dots = c.stars.map((st) => ({ ...scr(st), r: st.r * s + 6 }));
    const placed = [];
    world.querySelectorAll(`.cst[data-id="${c.id}"] .item`).forEach((it) => {
      const st = c.stars[+it.dataset.i], p = scr(st), t = it.querySelector('text');
      const w = t.textContent.length * 6.6, h = 13;
      // Try right/left, above/below the star; keep the first spot clear of other labels, stars and the panel.
      const spots = [[12, -10, 'start'], [12, 20, 'start'], [-12, -10, 'end'], [-12, 20, 'end'], [12, -28, 'start'], [12, 38, 'start'], [-12, -28, 'end'], [-12, 38, 'end'], [0, -18, 'middle'], [0, 32, 'middle']].map(([dx, dy, anchor]) => ({
        dx, dy, anchor, x: p.x + dx - (anchor === 'end' ? w : anchor === 'middle' ? w / 2 : 0), y: p.y + dy - 11,
      }));
      const free = (q) => q.x >= area.l && q.x + w <= area.r && q.y >= area.t && q.y + h <= area.b
        && !placed.some((o) => q.x < o.x + o.w + 6 && o.x < q.x + w + 6 && q.y < o.y + o.h + 4 && o.y < q.y + h + 4)
        && !dots.some((d) => q.x < d.x + d.r && d.x - d.r < q.x + w && q.y < d.y + d.r && d.y - d.r < q.y + h);
      const pick = spots.find(free) ?? spots[0];
      placed.push({ x: pick.x, y: pick.y, w, h });
      t.setAttribute('font-size', 11 / s);
      t.setAttribute('text-anchor', pick.anchor);
      t.setAttribute('x', st.x + pick.dx / s);
      t.setAttribute('y', st.y + pick.dy / s);
      it.querySelector('.item-ring').setAttribute('r', 10 / s);
      it.querySelector('.item-hit').setAttribute('r', hit);
    });
    if (instant) { world.getBoundingClientRect(); world.style.transition = ''; }
  }

  /* ---------- Hover window ---------- */
  const starEl = (id, i) => world.querySelector(`.cst[data-id="${id}"] .star[data-i="${i}"]`);
  function setHot(id, n, on) {
    const i = itemStars[id]?.[n];
    if (i == null) return;
    world.querySelectorAll(`.cst[data-id="${id}"] .star[data-i="${i}"], .cst[data-id="${id}"] .glow[data-i="${i}"]`).forEach((el) => el.classList.toggle('hot', on));
    world.querySelector(`.cst[data-id="${id}"] .item[data-n="${n}"]`)?.classList.toggle('hot', on);
    panelItems(id)[n]?.toggleAttribute('data-hot', on);
  }
  function showTip(id, n) {
    const it = items[id]?.[n];
    const star = starEl(id, itemStars[id]?.[n]);
    if (!it || !star) return;
    tip.innerHTML = `<b>${esc(it.title)}</b>${it.meta ? `<span>${esc(it.meta)}</span>` : ''}${it.hint ? `<i>${esc(it.hint)}</i>` : ''}`;
    const r = star.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight, m = 8, off = 16;
    let x = r.right + off, y = r.bottom + off;
    if (x + tw > W - m) x = r.left - off - tw; // flip left
    if (y + th > H - m) y = r.top - off - th; // flip above
    tip.style.transform = `translate(${Math.min(Math.max(x, m), W - m - tw)}px, ${Math.min(Math.max(y, m), H - m - th)}px)`;
    tip.classList.add('show');
  }
  let shown = null;
  function hover(id, n, on) {
    if (shown) setHot(shown.id, shown.n, false);
    shown = on ? { id, n } : null;
    if (on) { setHot(id, n, true); showTip(id, n); } else { tip.classList.remove('show'); pinned = false; }
  }

  const panelItems = (id) => [...body.querySelectorAll(ITEM_SEL[id] ?? '[data-item]')];
  function activate(id, n) {
    if (collapsed) setCollapsed(false);
    const el = panelItems(id)[n];
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    if (lastPointer !== 'mouse') pinned = true; // touch: keep the window up until the next tap elsewhere
  }

  world.addEventListener('pointerover', (e) => {
    const it = e.target.closest?.('.item');
    if (it && e.pointerType === 'mouse') hover(it.closest('.cst').dataset.id, +it.dataset.n, true);
  });
  world.addEventListener('pointerout', (e) => {
    const it = e.target.closest?.('.item');
    if (it && e.pointerType === 'mouse' && !it.contains(e.relatedTarget) && !pinned) hover(null, null, false);
  });
  world.addEventListener('focusin', (e) => {
    const it = e.target.closest?.('.item');
    if (it) hover(it.closest('.cst').dataset.id, +it.dataset.n, true);
  });
  world.addEventListener('focusout', (e) => { if (e.target.closest?.('.item') && !pinned) hover(null, null, false); });
  world.addEventListener('click', (e) => {
    const it = e.target.closest?.('.item');
    if (!it) return;
    const id = it.closest('.cst').dataset.id, n = +it.dataset.n;
    hover(id, n, true);
    activate(id, n);
  });
  world.addEventListener('keydown', (e) => {
    const it = e.target.closest?.('.item');
    if (it && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); it.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  addEventListener('pointerdown', (e) => {
    lastPointer = e.pointerType;
    if (pinned && !e.target.closest?.('.item')) { pinned = false; hover(null, null, false); }
  });

  /* ---------- Navigation ---------- */
  function setCollapsed(v) {
    collapsed = v;
    root.classList.toggle('collapsed', v);
    body.inert = v;
    toggle.textContent = v ? 'Show details' : 'Hide details';
    toggle.setAttribute('aria-expanded', String(!v));
    zoomTo();
  }

  function open(id, first) {
    const c = L.constellations.find((x) => x.id === id);
    if (!c) return close(first);
    const switching = current !== id;
    current = id;
    collapsed = false;
    root.classList.remove('collapsed');
    body.inert = false;
    toggle.textContent = 'Hide details';
    toggle.setAttribute('aria-expanded', 'true');
    hover(null, null, false);
    root.classList.add('in');
    syncActive();
    zoomTo(first);
    if (switching || first) {
      body.innerHTML = renderSection(id);
      panel.scrollTop = 0;
      panelItems(id).forEach((el, n) => {
        // Hovering a panel item lights its star; the window is only for the star itself.
        const light = () => { hover(id, n, true); tip.classList.remove('show'); };
        el.addEventListener('pointerenter', light);
        el.addEventListener('focusin', light);
        el.addEventListener('pointerleave', () => hover(null, null, false));
        el.addEventListener('focusout', () => hover(null, null, false));
      });
    }
    $('#crumb-name').textContent = c.name;
    setTimeout(() => {
      const h = body.querySelector('h2');
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    }, first ? 0 : 60);
  }

  function close(first) {
    const prev = current;
    current = null;
    collapsed = false;
    root.classList.remove('in', 'collapsed');
    body.inert = false;
    hover(null, null, false);
    syncActive();
    world.style.transform = '';
    if (prev && !first) world.querySelector(`.cst[data-id="${prev}"] .cst-link`)?.focus({ preventScroll: true });
  }

  function route(first) {
    const id = location.hash.replace(/^#\/?/, '');
    id ? open(id, first) : close(first);
  }

  addEventListener('hashchange', () => route(false));
  $('#back').addEventListener('click', () => { location.hash = ''; });
  toggle.addEventListener('click', () => setCollapsed(!collapsed));
  panel.addEventListener('click', (e) => { if (collapsed && !e.target.closest('a')) setCollapsed(false); });
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('input, textarea, [contenteditable]')) return;
    if (e.key === 'Escape' && current) { location.hash = ''; return; }
    const c = L.constellations.find((x) => x.key === e.key);
    if (c) location.hash = `/${c.id}`;
  });
  addEventListener('resize', () => { root.classList.remove('intro'); hover(null, null, false); field.resize(); render(); });

  /* ---------- Start ---------- */
  const deepLink = /^#\/?\w/.test(location.hash);
  if (!reduced && !deepLink) {
    root.classList.add('intro');
    setTimeout(() => root.classList.remove('intro'), 1500);
  }
  root.classList.add('instant');
  field.resize();
  render();
  route(true);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('instant')));
}
