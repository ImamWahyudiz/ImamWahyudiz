import { panelHtml } from './panel.js';
import { renderContributions } from './Contributions.js';
import { renderHackWeek } from './HackWeek.js';
import { renderProjects } from './Projects.js';
import { renderSkills } from './Skills.js';
import { renderContact } from './Contact.js';

export const sections = {
  contributions: renderContributions,
  hackweek: renderHackWeek,
  projects: renderProjects,
  skills: renderSkills,
  contact: renderContact,
};

// `data` is { profile, github }. Each renderer returns { eyebrow, title, lead, itemsHtml }.
export const renderSection = (id, data) => panelHtml(sections[id](data));
