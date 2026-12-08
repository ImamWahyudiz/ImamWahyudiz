import { profile } from '../data/profile.js';
import { esc } from './esc.js';

export const orgMeta = (name) => ({
  label: profile.orgMeta?.[name]?.label ?? name,
  accent: profile.orgMeta?.[name]?.accent ?? 'var(--cyan)'
});

export const orgSummary = (org) => `${org.merged} merged${org.open ? ` · ${org.open} open` : ''}`;

export const prItem = (pr) => `
  <li>
    <a class="pr" href="${esc(pr.url)}" target="_blank" rel="noopener noreferrer">
      <span class="pr__meta">
        <span class="pr__repo">${esc(pr.repo)}</span>
        <span class="pill pill--${esc(pr.state)}">${esc(pr.state)}</span>
      </span>
      <span class="pr__title" title="${esc(pr.title)}">${esc(pr.title)}</span>
    </a>
  </li>`;

export const prList = (org) => `<ul class="prs">${org.prs.map(prItem).join('')}</ul>`;
