import github from '../data/github.json';
import { profile } from '../data/profile.js';
import { esc } from '../lib/esc.js';
import { renderConstellation, setupConstellation } from './Constellation.js';

export function renderHero() {
  const { stats, orgs } = github;
  const rows = [
    [stats.merged, 'merged upstream PRs'],
    [stats.orgs, 'orgs'],
    [stats.open, 'open upstream PRs in review']
  ];
  return `
    <section id="home" class="section hero">
      <div class="container hero__grid">
        <div class="hero__copy">
          <span class="eyebrow hero__loc">${profile.location}</span>
          <h1>${profile.name}</h1>
          <p class="hero__role">${profile.role}</p>
          <p class="hero__tagline">${profile.tagline}</p>
          <dl class="hero__stats">
            ${rows.map(([n, l]) => `<div><dt>${n}</dt><dd>${l}</dd></div>`).join('')}
          </dl>
          <div class="hero__cta">
            <a class="btn" href="#contributions">View contributions</a>
            <a class="btn btn--ghost" href="${profile.socials.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a class="btn btn--ghost" href="mailto:${esc(profile.socials.email)}">Email</a>
          </div>
        </div>
        <div class="hero__fig">${renderConstellation(orgs)}</div>
      </div>
    </section>`;
}

export function setupHero() {
  const root = document.querySelector('[data-constellation]');
  if (root) setupConstellation(root);
}
