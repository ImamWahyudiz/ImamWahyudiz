import { profile } from '../data/profile.js';
import { layoutNodes } from '../lib/layout.js';

const VIEW = 480;
const C = VIEW / 2;
export const RADII = [172, 232];
export const MIN_NODE = 50;
export const MAX_NODE = 72;
export const nodeDiameter = (merged) => Math.min(MIN_NODE + merged * 5, MAX_NODE);

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const meta = (org) => ({
  label: profile.orgMeta?.[org.name]?.label ?? org.name,
  accent: profile.orgMeta?.[org.name]?.accent ?? 'var(--cyan)'
});

const prList = (org) => `
  <ul class="cn-prs">
    ${org.prs
      .map(
        (pr) => `
      <li>
        <a class="cn-pr" href="${esc(pr.url)}" target="_blank" rel="noopener noreferrer">
          <span class="cn-pr__meta">
            <span class="cn-pr__repo">${esc(pr.repo)}</span>
            <span class="pill pill--${pr.state}">${pr.state}</span>
          </span>
          <span class="cn-pr__title" title="${esc(pr.title)}">${esc(pr.title)}</span>
        </a>
      </li>`
      )
      .join('')}
  </ul>`;

const summary = (org) =>
  `${org.merged} merged${org.open ? ` · ${org.open} open` : ''}`;

export function renderConstellation(orgs) {
  const pts = layoutNodes(orgs.length, { radius: RADII });
  const pos = (p) => ({ x: C + p.x, y: C + p.y });

  const rings = RADII.map((r) => `<circle cx="${C}" cy="${C}" r="${r}" class="cn-ring"/>`).join('');
  const lines = pts
    .map((p, i) => {
      const { x, y } = pos(p);
      return `<line x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="cn-line" data-i="${i}" style="--accent:${meta(orgs[i]).accent}"/>`;
    })
    .join('');

  const nodes = orgs
    .map((org, i) => {
      const { x, y } = pos(pts[i]);
      const d = nodeDiameter(org.merged);
      const { label, accent } = meta(org);
      return `
      <button type="button" class="cn-node${org.merged === 0 ? ' is-open-only' : ''}" data-i="${i}"
        aria-pressed="${i === 0}" aria-controls="cn-panel-${i}"
        style="--accent:${accent};--x:${((x / VIEW) * 100).toFixed(2)}%;--y:${((y / VIEW) * 100).toFixed(2)}%;--d:${((d / VIEW) * 100).toFixed(2)}cqw">
        <span class="cn-node__count" aria-hidden="true">${org.merged}</span>
        <span class="cn-node__label">${esc(label)}<span class="sr-only"> ${org.merged} merged</span></span>
      </button>`;
    })
    .join('');

  const panels = orgs
    .map((org, i) => {
      const { label, accent } = meta(org);
      return `
      <div class="cn-panel card${i === 0 ? ' is-active' : ''}" id="cn-panel-${i}" style="--accent:${accent}"${i === 0 ? '' : ' inert'}>
        <div class="cn-panel__head">
          <h3>${esc(label)}</h3>
          <span class="cn-panel__sum">${summary(org)}</span>
        </div>
        ${prList(org)}
      </div>`;
    })
    .join('');

  const accordion = orgs
    .map((org, i) => {
      const { label, accent } = meta(org);
      return `
      <details class="cn-acc__item" name="cn-acc" style="--accent:${accent}"${i === 0 ? ' open' : ''}>
        <summary><span class="cn-acc__label">${esc(label)}</span><span class="cn-panel__sum">${summary(org)}</span></summary>
        ${prList(org)}
      </details>`;
    })
    .join('');

  return `
    <div class="cn" data-constellation>
      <div class="cn-figure-wrap">
        <div class="cn-figure">
          <svg class="cn-svg" viewBox="0 0 ${VIEW} ${VIEW}" aria-hidden="true" focusable="false">
            <g class="cn-drift">${rings}<circle cx="${C}" cy="${C - RADII[0]}" r="2.5" class="cn-sat"/></g>
            ${lines}
          </svg>
          <div class="cn-id">
            <img class="cn-id__photo" src="${profile.photo}" alt="" width="72" height="72" decoding="async">
            <div class="cn-id__text">
              <strong>${esc(profile.name)}</strong>
              <span>${esc(profile.role)}</span>
              <code>${esc(profile.handle)}</code>
            </div>
          </div>
          ${nodes}
        </div>
        <p class="cn-hint">Upstream organizations. Select one to list its pull requests.</p>
      </div>
      <div class="cn-panels" aria-live="off">${panels}</div>
      <div class="cn-acc">${accordion}</div>
    </div>`;
}

export function setupConstellation(root) {
  const nodes = [...root.querySelectorAll('.cn-node')];
  const panels = [...root.querySelectorAll('.cn-panel')];
  const lines = [...root.querySelectorAll('.cn-line')];
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

  const select = (i) => {
    nodes.forEach((n, k) => n.setAttribute('aria-pressed', String(k === i)));
    panels.forEach((p, k) => {
      p.classList.toggle('is-active', k === i);
      p.toggleAttribute('inert', k !== i);
    });
    lines.forEach((l, k) => l.classList.toggle('is-active', k === i));
  };

  nodes.forEach((n) => {
    const i = Number(n.dataset.i);
    n.addEventListener('click', () => select(i));
    n.addEventListener('pointerenter', (e) => {
      if (fine.matches && e.pointerType === 'mouse') select(i);
    });
  });
  select(0);
}
