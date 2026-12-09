import { esc } from '../lib/esc.js';
import { EXT } from './panel.js';

const GH = 'https://github.com/';

export function renderHackWeek({ profile, github }) {
  const hw = profile.hackweek;
  const { epic, pr } = hw.upstream;
  const prData = github.orgs.flatMap((o) => o.prs).find((p) => p.repo === pr.repo && p.url.endsWith(`/pull/${pr.number}`));
  const facts = [{ value: github.hackweek.mergedCount, label: 'PRs merged in the project repo' }, ...hw.facts];
  return {
    eyebrow: 'openSUSE Hack Week 26',
    title: hw.title,
    lead: hw.summary,
    itemsHtml: `
  <p class="note">Builds on epic <a href="${esc(`${GH}${epic.repo}/issues/${epic.number}`)}" ${EXT}>${esc(epic.repo)}#${esc(epic.number)}</a> (${esc(epic.title)}) and led to upstream PR <a href="${esc(`${GH}${pr.repo}/pull/${pr.number}`)}" ${EXT}>${esc(pr.repo)}#${esc(pr.number)}</a>${
    prData ? ` <span class="state state--${esc(prData.state)}">${esc(prData.state)}</span>` : ''
  }.</p>
  <ol class="rows">${hw.layers
    .map(
      (l, i) => `
    <li class="row" data-item="${i}">
      <p class="row__tag">Layer ${i + 1}</p>
      <h3>${esc(l.name)}</h3>
      <p>${esc(l.detail)}</p>
    </li>`
    )
    .join('')}</ol>
  <dl class="facts">${facts.map((x) => `<div><dt>${esc(x.value)}</dt><dd>${esc(x.label)}</dd></div>`).join('')}</dl>
  <p class="actions">
    <a href="${esc(hw.url)}" ${EXT}>Hack Week page</a>
    <a href="${esc(hw.repo)}" ${EXT}>Repository</a>${
    hw.blog ? `\n    <a href="${esc(hw.blog)}" ${EXT}>Blog post</a>` : ''
  }
  </p>`,
  };
}
