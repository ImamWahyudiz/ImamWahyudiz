import { profile } from '../data/profile.js';
import github from '../data/github.json';
import { esc } from '../lib/esc.js';

const meta = (org) => ({
  label: profile.orgMeta?.[org.name]?.label ?? org.name,
  accent: profile.orgMeta?.[org.name]?.accent ?? 'var(--cyan)'
});

const prItem = (pr) => `
  <li>
    <a class="pr" href="${esc(pr.url)}" target="_blank" rel="noopener noreferrer">
      <span class="pr__meta">
        <span class="pr__repo">${esc(pr.repo)}</span>
        <span class="pill pill--${esc(pr.state)}">${esc(pr.state)}</span>
      </span>
      <span class="pr__title" title="${esc(pr.title)}">${esc(pr.title)}</span>
    </a>
  </li>`;

const orgCard = (org) => {
  const { label, accent } = meta(org);
  return `
    <article class="card org" style="--accent:${esc(accent)}">
      <header class="org__head">
        <h3>${esc(label)}</h3>
        <span class="org__sum">${org.merged} merged${org.open ? ` · ${org.open} open` : ''}</span>
      </header>
      <ul class="prs">${org.prs.map(prItem).join('')}</ul>
    </article>`;
};

export function renderContributions() {
  const { merged, open, orgs } = github.stats;
  return `
    <section id="contributions" class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Upstream</span>
          <h2>Contributions</h2>
          <p class="lead">${merged} merged and ${open} open pull requests across ${orgs} organizations. Status comes from GitHub.</p>
        </div>
        <div class="org-grid">${github.orgs.map(orgCard).join('')}</div>
      </div>
    </section>`;
}
