import './index.css';
import { renderNavbar, setupNavbarEvents } from './components/Navbar.js';
import { renderHero, setupHero } from './components/Hero.js';
import { renderContributions } from './components/Contributions.js';
import { renderHackWeek } from './components/HackWeek.js';
import { renderProjects } from './components/Projects.js';
import { renderSkills } from './components/Skills.js';
import { renderContact } from './components/Contact.js';
import { renderFooter } from './components/Footer.js';

function initApp() {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = `
    ${renderNavbar()}
    <main>
      ${renderHero()}
      ${renderContributions()}
      ${renderHackWeek()}
      ${renderProjects()}
      ${renderSkills()}
      ${renderContact()}
    </main>
    ${renderFooter()}
  `;

  setupNavbarEvents();
  setupHero();
}

document.addEventListener('DOMContentLoaded', initApp);
