// Stub: rewritten in a later task.
import { profile } from '../data/profile.js';

export function renderHero() {
  return `
    <section id="home" class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">${profile.role}</span>
          <h2>${profile.name}</h2>
          <p class="lead">${profile.tagline}</p>
        </div>
      </div>
    </section>`;
}
