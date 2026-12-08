import { profileData } from '../data/profileData.js';
import { playSound } from '../utils/audio.js';
import { getTechVectorIcon } from '../utils/techIcons.js';

let currentCategory = 'all';
let isExpanded = false;

function getInitialLimit() {
  // Mobile (< 640px) shows 6 cards (2 columns x 3 rows); Desktop (>= 640px) shows 8 cards (4 columns x 2 rows)
  return window.innerWidth < 640 ? 6 : 8;
}

export function renderTechStack() {
  return `
    <section id="tech" class="py-20 px-4 sm:px-8 max-w-7xl mx-auto z-10 relative scroll-mt-20">
      
      <!-- Section Header -->
      <div class="flex flex-col items-center text-center mb-12">
        <div class="cyber-badge mb-3">
          <span class="text-cyan-400 font-bold">02 // ARSENAL</span> Verified Tech Stack
        </div>
        <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          Technologies & <span class="text-gradient">Core Architecture</span>
        </h2>
        <p class="text-slate-400 text-sm sm:text-base max-w-2xl mt-3 font-light">
          Disciplined languages, runtime systems, protocols, and toolchains actively exercised across GitHub repositories.
        </p>
      </div>

      <!-- Filter Buttons -->
      <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-10">
        <button class="tech-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,242,254,0.2)] transition-all cursor-pointer" data-category="all">
          ALL_STACK (${profileData.techStack.length})
        </button>
        <button class="tech-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-cyan-500/40 hover:text-cyan-300 transition-all cursor-pointer" data-category="languages">
          LANGUAGES
        </button>
        <button class="tech-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-cyan-500/40 hover:text-cyan-300 transition-all cursor-pointer" data-category="web">
          CLIENT & WEB
        </button>
        <button class="tech-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-cyan-500/40 hover:text-cyan-300 transition-all cursor-pointer" data-category="systems-ai">
          SYSTEMS & AI
        </button>
        <button class="tech-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-cyan-500/40 hover:text-cyan-300 transition-all cursor-pointer" data-category="tools">
          DEVOPS & TOOLS
        </button>
      </div>

      <!-- Tech Grid -->
      <div id="tech-grid-container" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        ${renderTechCards('all', false)}
      </div>

      <!-- View All / Toggle Button -->
      <div class="mt-10 flex justify-center">
        <button id="toggle-tech-btn" class="btn-cyber btn-cyber-outline flex items-center gap-2 px-6 py-2.5 cursor-pointer">
          <span id="toggle-tech-text">EXPAND ALL TECHNOLOGIES (${profileData.techStack.length})</span>
          <svg id="toggle-tech-icon" class="w-4 h-4 text-cyan-400 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </button>
      </div>

    </section>
  `;
}

function getCategoryBadgeLabel(cat) {
  switch (cat) {
    case 'languages': return 'LANG';
    case 'web': return 'CLIENT';
    case 'systems-ai': return 'SYSTEMS / AI';
    case 'tools': return 'TOOLCHAIN';
    default: return 'STACK';
  }
}

function renderTechCards(category, expanded = false) {
  const filtered = category === 'all'
    ? profileData.techStack
    : profileData.techStack.filter(item => item.category === category);

  const limit = getInitialLimit();
  const displayItems = (!expanded && filtered.length > limit)
    ? filtered.slice(0, limit)
    : filtered;

  return displayItems.map(item => `
    <div class="glass-card p-5 flex flex-col justify-between group hover:border-cyan-400/80 transition-all duration-300" onmouseenter="window.handleTechHover()">
      <div>
        <div class="flex items-center justify-between mb-3.5">
          <div class="w-11 h-11 rounded-xl bg-slate-950/90 border border-slate-800 shadow-inner flex items-center justify-center group-hover:scale-105 group-hover:border-cyan-500/40 transition-transform">
            ${getTechVectorIcon(item.name, 'w-5 h-5')}
          </div>
          <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800/80 text-cyan-400 group-hover:border-cyan-500/40 tracking-wider">
            ${getCategoryBadgeLabel(item.category)}
          </span>
        </div>

        <h3 class="text-base font-bold text-slate-100 font-mono group-hover:text-cyan-300 transition-colors mb-1.5">
          ${item.name}
        </h3>

        <p class="text-slate-400 text-xs leading-relaxed font-light">
          ${item.level}
        </p>
      </div>

      <div class="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-500">
        <span class="tracking-wider">VERIFIED IN REPO</span>
        <span class="text-emerald-400/90 flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> ACTIVE
        </span>
      </div>
    </div>
  `).join('');
}

export function setupTechStackEvents() {
  const buttons = document.querySelectorAll('.tech-filter-btn');
  const container = document.getElementById('tech-grid-container');
  const toggleBtn = document.getElementById('toggle-tech-btn');
  const toggleText = document.getElementById('toggle-tech-text');
  const toggleIcon = document.getElementById('toggle-tech-icon');

  window.handleTechHover = () => {
    playSound('hover');
  };

  function updateGrid() {
    if (!container) return;
    container.innerHTML = renderTechCards(currentCategory, isExpanded);
    
    const filtered = currentCategory === 'all'
      ? profileData.techStack
      : profileData.techStack.filter(item => item.category === currentCategory);

    if (toggleBtn) {
      if (filtered.length <= getInitialLimit()) {
        toggleBtn.classList.add('hidden');
      } else {
        toggleBtn.classList.remove('hidden');
        if (toggleText) {
          toggleText.textContent = isExpanded 
            ? 'SHOW LESS (COLLAPSE)' 
            : `EXPAND ALL (${filtered.length})`;
        }
        if (toggleIcon) {
          toggleIcon.style.transform = isExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
        }
      }
    }
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      playSound('click');
      buttons.forEach(b => {
        b.className = 'tech-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-cyan-500/40 hover:text-cyan-300 transition-all cursor-pointer';
      });
      btn.className = 'tech-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-[0_0_12px_rgba(0,242,254,0.2)] transition-all cursor-pointer';
      currentCategory = btn.getAttribute('data-category');
      isExpanded = false;
      updateGrid();
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      playSound('select');
      isExpanded = !isExpanded;
      updateGrid();
    });
  }

  window.addEventListener('resize', () => {
    updateGrid();
  }, { passive: true });
}
