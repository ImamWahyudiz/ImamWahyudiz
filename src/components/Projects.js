import { profile } from '../data/profile.js';
import github from '../data/github.json';
import { esc } from '../lib/esc.js';

const GH = 'https://github.com/';

function card(p) {
  const stat = p.repo.includes('/') ? null : github.repos.find((r) => r.name === p.repo);
  const repoUrl = stat?.url ?? `${GH}${p.repo.includes('/') ? p.repo : `ImamWahyudiz/${p.repo}`}`;
  const meta = [
    p.private ? '<span class="pill">Private repo</span>' : '',
    p.contributor ? '<span class="pill">Contributor</span>' : '',
    (p.fork || stat?.isFork) ? '<span class="pill">Fork</span>' : '',
    stat?.language ? `<span class="pill">${esc(stat.language)}</span>` : '',
    stat && stat.stars > 0 ? `<span class="pill">&#9733; ${esc(stat.stars)}</span>` : ''
  ].join('');
  return `
    <li class="card project${p.featured ? ' project--featured' : ''}">
      <img class="project__img" src="${esc(p.image)}" alt="${esc(p.alt)}" width="960" height="440" loading="lazy" />
      <div class="project__body">
        <div class="project__head">
          <h3>${esc(p.title)}</h3>
          <span class="project__meta">${meta}</span>
        </div>
        <p>${esc(p.summary)}</p>
        <ul class="tags" aria-label="Topics">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="project__links">
          ${p.demo ? `<a class="btn" href="${esc(p.demo)}" target="_blank" rel="noopener noreferrer">Live demo</a>` : ''}
          ${p.private ? '' : `<a class="btn btn--ghost" href="${esc(repoUrl)}" target="_blank" rel="noopener noreferrer">Source<span class="sr-only"> for ${esc(p.title)}</span></a>`}
        </div>
      </div>
    </li>`;
}

export function renderProjects() {
  return `
    <section id="projects" class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Selected work</span>
          <h2>Projects</h2>
          <p class="lead">Tools I built or maintain outside upstream contributions.</p>
        </div>
        <ul class="projects">${profile.projects.map(card).join('')}</ul>
      </div>
    </section>`;
}
