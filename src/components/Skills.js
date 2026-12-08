import { esc } from '../lib/esc.js';

export function renderSkills({ profile }) {
  return {
    eyebrow: 'Toolbox',
    title: 'Skills',
    lead: 'What I reach for, grouped by the kind of work.',
    itemsHtml: `<ol class="rows">${profile.skills
      .map(
        (g, n) => `
    <li class="row" data-item="${n}">
      <h3>${esc(g.group)}</h3>
      <ul class="tags">${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
    </li>`
      )
      .join('')}</ol>`,
  };
}
