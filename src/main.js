import './index.css';
import github from './data/github.json';
import { profile } from './data/profile.js';
import { mountSky } from './sky/sky.js';
import { mountEarth } from './earth/scene.js';
import { renderSection } from './components/index.js';
import { itemsFor } from './components/items.js';

const data = { profile, github };

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app');
  if (!app) return;
  // The page opens on Earth; the sky is inert until the ascent reaches it. Earth is the intro, so the sky skips its own.
  const sky = mountSky(app, { renderSection: (id) => renderSection(id, data), itemsFor: (id) => itemsFor(id, data), intro: false });
  mountEarth(document.body, {
    onProgress: sky.setProgress,
    onArrive: () => sky.setInteractive(true),
    onLeave: () => sky.setInteractive(false),
  });
});
