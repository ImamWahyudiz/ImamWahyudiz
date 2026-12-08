import { SHAPES } from './shapes.js';

const IDS = new Set(SHAPES.map((s) => s.id));

// The section id a URL hash points at ("#/projects" or "#projects"), or null for anything else (old anchors, junk).
export const sectionIdFromHash = (hash) => {
  const id = String(hash).replace(/^#\/?/, '');
  return IDS.has(id) ? id : null;
};
