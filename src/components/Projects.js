import { esc } from '../lib/esc.js';
import { EXT } from './panel.js';

const GH = 'https://github.com/';

const row = (p, n, github) => {
  const stat = p.repo.includes('/') ? null : github.repos.find((r) => r.name === p.repo);
  const repoUrl = stat?.url ?? `${GH}${p.repo.includes('/') ? p.repo : `ImamWahyudiz/${p.repo}`}`;
  const pills = [
    p.private && 'Private repo',
    p.contributor && 'Contributor',
    (p.fork || stat?.isFork) && 'Fork',
    stat?.language,
    stat?.stars > 0 && `★ ${stat.stars}`,
  ].filter(Boolean);
  return `
    <li class="row" data-item="${n}">
      <div class="row__head">
        <h3>${esc(p.title)}</h3>
        <span class="pills">${pills.map((t) => `<span class="pill">${esc(t)}</span>`).join('')}</span>
      </div>
      <p>${esc(p.summary)}</p>
      <ul class="tags" aria-label="Topics">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      <p class="actions">
        ${p.demo ? `<a href="${esc(p.demo)}" ${EXT}>Live demo<span class="sr-only"> of ${esc(p.title)}</span></a>` : ''}
        ${p.private ? '' : `<a href="${esc(repoUrl)}" ${EXT}>Source<span class="sr-only"> for ${esc(p.title)}</span></a>`}
      </p>
    </li>`;
};

export function renderProjects({ profile, github }) {
  return {
    eyebrow: 'Selected work',
    title: 'Projects',
    lead: 'Tools I built or contributed to, outside upstream work.',
    itemsHtml: `<ol class="rows">${profile.projects.map((p, n) => row(p, n, github)).join('')}</ol>`,
  };
}
