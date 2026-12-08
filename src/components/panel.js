import { esc } from '../lib/esc.js';

// Panel shell shared by every section. `itemsHtml` is already-escaped markup from the renderer.
export const panelHtml = ({ eyebrow, title, lead, itemsHtml }) => `
  <p class="eyebrow">${esc(eyebrow)}</p>
  <h2 tabindex="-1">${esc(title)}</h2>
  <p class="lead">${esc(lead)}</p>
  ${itemsHtml}`;

export const EXT = 'target="_blank" rel="noopener noreferrer"';
