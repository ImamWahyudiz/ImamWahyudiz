import { profile } from '../data/profile.js';
import { esc } from '../lib/esc.js';

export function renderContact() {
  const { email, github, linkedin } = profile.socials;
  return `
    <section id="contact" class="section">
      <div class="container">
        <div class="section-head">
          <span class="eyebrow">Get in touch</span>
          <h2>Contact</h2>
          <p class="lead">Mentoring a Google Summer of Code project or hiring interns? I would like to hear from you. Email is the fastest way to reach me.</p>
        </div>
        <div class="contact">
          <a class="btn" href="mailto:${esc(email)}">${esc(email)}</a>
          <a class="btn btn--ghost" href="${esc(github)}" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a class="btn btn--ghost" href="${esc(linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>
    </section>`;
}
