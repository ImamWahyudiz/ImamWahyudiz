import { profile } from '../data/profile.js';
import github from '../data/github.json';
import { esc } from '../lib/esc.js';

export function renderHackWeek() {
  const hw = profile.hackweek;
  const facts = [{ label: 'PRs merged in the project repo', value: String(github.hackweek.mergedCount) }, ...hw.facts];
  const f = hw.followUp;
  const follow = f && github.orgs.flatMap((o) => o.prs).find((p) => p.repo === f.repo && p.url.endsWith(`/pull/${f.number}`));

  return `
    <section id="hackweek" class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">openSUSE Hack Week 26</span>
          <h2>${esc(hw.title)}</h2>
          <p class="lead">${esc(hw.summary)}</p>
        </div>
        <ol class="layers">
          ${hw.layers
            .map(
              (l, i) => `
            <li class="card layer">
              <span class="layer__tag">Layer ${i + 1}</span>
              <h3>${esc(l.name)}</h3>
              <p>${esc(l.detail)}</p>
            </li>`
            )
            .join('')}
        </ol>
        <dl class="facts">
          ${facts.map((x) => `<div><dt>${esc(x.value)}</dt><dd>${esc(x.label)}</dd></div>`).join('')}
        </dl>
        <div class="hw-links">
          <a class="btn" href="${esc(hw.url)}" target="_blank" rel="noopener noreferrer">Hack Week page</a>
          <a class="btn btn--ghost" href="${esc(hw.repo)}" target="_blank" rel="noopener noreferrer">Repository</a>
          ${
            follow
              ? `<a class="hw-follow" href="${esc(follow.url)}" target="_blank" rel="noopener noreferrer">Upstream follow-up: ${esc(f.repo)}#${f.number} <span class="pill pill--${esc(follow.state)}">${esc(follow.state)}</span></a>`
              : ''
          }
        </div>
      </div>
    </section>`;
}
