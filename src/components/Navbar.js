import { profile } from '../data/profile.js';

const LINKS = [
  { id: 'contributions', label: 'Contributions' },
  { id: 'hackweek', label: 'Hack Week' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' }
];

export function renderNavbar() {
  const links = LINKS.map(
    (l) => `<a class="nav__link" href="#${l.id}" data-section="${l.id}">${l.label}</a>`
  ).join('');
  return `
    <header class="nav">
      <div class="container">
        <a class="nav__brand" href="#home" aria-label="${profile.name}, back to top">${profile.name}<span>_</span></a>
        <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Toggle menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
        <nav class="nav__links" id="nav-links" aria-label="Primary">${links}</nav>
      </div>
    </header>`;
}

export function setupNavbarEvents() {
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('nav-links');
  const anchors = [...menu.querySelectorAll('.nav__link')];

  const setOpen = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(!menu.classList.contains('is-open')));
  anchors.forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  const setActive = (id) =>
    anchors.forEach((a) => a.classList.toggle('is-active', a.dataset.section === id));

  const sections = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean);
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => e.isIntersecting && setActive(e.target.id));
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );
  sections.forEach((s) => observer.observe(s));
  const home = document.getElementById('home');
  if (home) {
    new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive('')),
      { rootMargin: '-40% 0px -55% 0px' }
    ).observe(home);
  }
  // Contact is shorter than the viewport band, so force it active at the page bottom.
  const checkBottom = () => {
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) setActive('contact');
  };
  window.addEventListener('scroll', checkBottom, { passive: true });
  checkBottom();
}
