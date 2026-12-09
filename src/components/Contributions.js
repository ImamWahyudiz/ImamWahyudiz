import { esc } from '../lib/esc.js';
import { orgMeta, orgSummary, prList } from '../lib/orgView.js';

// `n` is the data-item index; collaborations are not stars, so they get none.
const orgRow = (org, n) => `
  <li class="row"${n == null ? '' : ` data-item="${n}"`}>
    <div class="row__head"><h3>${esc(orgMeta(org.name).label)}</h3><span class="row__meta">${esc(orgSummary(org))}</span></div>
    ${prList(org)}
  </li>`;

export function renderContributions({ github }) {
  const { merged, open, orgs } = github.stats;
  const collab = github.collab ?? [];
  return {
    eyebrow: 'Upstream',
    title: 'Contributions',
    lead: `${merged} merged and ${open} open pull requests across ${orgs} organizations. Status comes from GitHub.`,
    itemsHtml: `<ol class="rows">${github.orgs.map((o, n) => orgRow(o, n)).join('')}</ol>
    ${
      collab.length
        ? `<h3 class="group-title">Collaborations</h3><ul class="rows">${collab.map((o) => orgRow(o)).join('')}</ul>`
        : ''
    }`,
  };
}
