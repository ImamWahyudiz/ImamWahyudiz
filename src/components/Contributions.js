import github from '../data/github.json';
import { esc } from '../lib/esc.js';
import { orgMeta, orgSummary, prList } from '../lib/orgView.js';

const orgCard = (org, extra = '') => {
  const { label, accent } = orgMeta(org.name);
  return `
    <article class="card org${extra}" style="--accent:${esc(accent)}">
      <header class="org__head">
        <h3>${esc(label)}</h3>
        <span class="org__sum">${orgSummary(org)}</span>
      </header>
      ${prList(org)}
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
        <div class="org-grid">${github.orgs.map((o) => orgCard(o)).join('')}</div>
        ${
          github.collab?.length
            ? `<div class="collab">
          <h3 class="collab__title">Collaborations</h3>
          <div class="org-grid">${github.collab.map((o) => orgCard(o, ' org--collab')).join('')}</div>
        </div>`
            : ''
        }
      </div>
    </section>`;
}
