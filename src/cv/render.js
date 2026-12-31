import { esc } from '../lib/esc.js';
import { CV_DOCS, CV_META } from '../data/cv.js';

const EXT = 'target="_blank" rel="noopener noreferrer"';

function renderRuns(runs) {
  return runs
    .map((part) => {
      if (typeof part === 'string') return esc(part);
      if ('b' in part) return `<strong>${esc(part.b)}</strong>`;
      return `<a href="${esc(part.url)}" ${EXT}>${esc(part.label)}</a>`;
    })
    .join('');
}

function renderBullets(bullets) {
  if (!bullets?.length) return '';
  return `<ul class="doc__list">${bullets.map((runs) => `<li>${renderRuns(runs)}</li>`).join('')}</ul>`;
}

export function renderCvSheet(langKey, docs = CV_DOCS, meta = CV_META) {
  const doc = docs[langKey] ?? docs.en;
  const s = doc.sections;
  return `
    <article class="doc" lang="${esc(doc.lang)}" aria-label="${esc(doc.pageTitle)}">
      <header class="doc__head">
        <h1 class="doc__name">${esc(meta.name)}</h1>
        <p class="doc__contact">
          <span>${esc(meta.location)}</span>
          <span class="doc__dot" aria-hidden="true">&bull;</span>
          <a href="mailto:${esc(meta.email)}">${esc(meta.email)}</a>
        </p>
        <p class="doc__contact">
          <a href="${esc(meta.github.url)}" ${EXT}>${esc(meta.github.label)}</a>
          <span class="doc__dot" aria-hidden="true">&bull;</span>
          <a href="${esc(meta.linkedin.url)}" ${EXT}>${esc(meta.linkedin.label)}</a>
          <span class="doc__dot" aria-hidden="true">&bull;</span>
          <a href="${esc(meta.portfolio.url)}">${esc(meta.portfolio.label)}</a>
        </p>
      </header>

      <section class="doc__sec">
        <h2>${esc(s.profile)}</h2>
        <p class="doc__p">${esc(doc.profile)}</p>
      </section>

      <section class="doc__sec">
        <h2>${esc(s.openSource)}</h2>
        <div class="doc__entry">
          <div class="doc__row">
            <strong>${esc(doc.openSource.heading)}</strong>
            <span class="doc__date">${esc(doc.openSource.period)}</span>
          </div>
          ${renderBullets(doc.openSource.bullets)}
        </div>
      </section>

      <section class="doc__sec">
        <h2>${esc(s.projects)}</h2>
        ${doc.projects
          .map(
            (p) => `
          <div class="doc__entry">
            <div class="doc__row">
              <span><a class="doc__proj" href="${esc(p.url)}" ${EXT}>${esc(p.name)}</a><span class="doc__pipe" aria-hidden="true">|</span><em class="doc__stack">${esc(p.stack)}</em></span>
              <span class="doc__date">${esc(p.period)}</span>
            </div>
            ${renderBullets(p.bullets)}
          </div>`
          )
          .join('')}
      </section>

      <section class="doc__sec">
        <h2>${esc(s.organizations)}</h2>
        ${doc.organizations
          .map(
            (o) => `
          <div class="doc__entry">
            <div class="doc__row">
              <strong>${esc(o.name)}</strong>
              <span class="doc__date">${esc(o.meta)}</span>
            </div>
            ${renderBullets(o.bullets)}
          </div>`
          )
          .join('')}
      </section>

      <section class="doc__sec">
        <h2>${esc(s.education)}</h2>
        <div class="doc__entry">
          <div class="doc__row">
            <strong>${esc(doc.education.title)}</strong>
            <span class="doc__date">${esc(doc.education.period)}</span>
          </div>
          <p class="doc__p doc__edu-detail">${esc(doc.education.detail)}</p>
        </div>
      </section>

      <section class="doc__sec">
        <h2>${esc(s.skills)}</h2>
        <dl class="doc__skills">
          ${doc.skills
            .map(
              (sk) => `
            <div class="doc__skill">
              <dt>${esc(sk.label)}</dt>
              <dd>${esc(sk.value)}</dd>
            </div>`
            )
            .join('')}
        </dl>
      </section>
    </article>`;
}
