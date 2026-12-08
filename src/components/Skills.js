import { profile } from '../data/profile.js';
import { esc } from '../lib/esc.js';

export function renderSkills() {
  return `
    <section id="skills" class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Toolbox</span>
          <h2>Skills</h2>
        </div>
        <dl class="skills">
          ${profile.skills
            .map(
              (g) => `
            <div class="skills__group">
              <dt>${esc(g.group)}</dt>
              <dd><ul class="tags">${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></dd>
            </div>`
            )
            .join('')}
        </dl>
      </div>
    </section>`;
}
