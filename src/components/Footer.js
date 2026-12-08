import { profile } from '../data/profile.js';

export function renderFooter() {
  const { github, linkedin, email } = profile.socials;
  return `
    <footer class="footer">
      <div class="container">
        <p>&copy; ${new Date().getFullYear()} ${profile.name} &middot; ${profile.location}</p>
        <div class="footer__links">
          <a href="${github}" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="${linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="mailto:${email}">Email</a>
        </div>
      </div>
    </footer>`;
}
