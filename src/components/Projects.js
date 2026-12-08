import { profileData } from '../data/profileData.js';
import { playSound } from '../utils/audio.js';

let currentProjectCategory = 'all';
let isProjectsExpanded = false;
const PROJECTS_INITIAL_LIMIT = 6; // 6 cards in initial view (2 rows x 3 cols)

export function renderProjects() {
  return `
    <section id="projects" class="py-20 px-4 sm:px-8 max-w-7xl mx-auto z-10 relative scroll-mt-20">
      
      <!-- Section Header -->
      <div class="flex flex-col items-center text-center mb-12">
        <div class="cyber-badge cyber-badge-purple mb-3">
          <span class="text-purple-400 font-bold">03 // BUILDS</span> Engineering Repositories & Systems
        </div>
        <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          Featured <span class="text-gradient-purple">Systems & Implementations</span>
        </h2>
        <p class="text-slate-400 text-sm sm:text-base max-w-2xl mt-3 font-light">
          Client-side web applications, local-first ML detection engines, FastMCP protocol servers, and enterprise backends.
        </p>
      </div>

      <!-- Category Filter Buttons -->
      <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-10">
        <button class="project-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.2)] transition-all cursor-pointer" data-category="all">
          ALL_BUILDS (${profileData.projects.length})
        </button>
        <button class="project-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-purple-500/40 hover:text-purple-300 transition-all cursor-pointer" data-category="web">
          CLIENT & WEB
        </button>
        <button class="project-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-purple-500/40 hover:text-purple-300 transition-all cursor-pointer" data-category="systems-ai">
          SYSTEMS & AI
        </button>
        <button class="project-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-purple-500/40 hover:text-purple-300 transition-all cursor-pointer" data-category="tools">
          CLI & TOOLS
        </button>
        <button class="project-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-purple-500/40 hover:text-purple-300 transition-all cursor-pointer" data-category="iot">
          EMBEDDED IOT
        </button>
      </div>

      <!-- Uniform Grid Container (No Spotlight, No Screenshot Banners) -->
      <div id="projects-grid-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${renderProjectCards('all', false)}
      </div>

      <!-- View All / Toggle Button -->
      <div class="mt-12 flex justify-center">
        <button id="toggle-projects-btn" class="btn-cyber btn-cyber-outline flex items-center gap-2 px-6 py-2.5 cursor-pointer">
          <span id="toggle-projects-text">VIEW ALL PROJECTS (${profileData.projects.length})</span>
          <svg id="toggle-projects-icon" class="w-4 h-4 text-purple-400 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
          </svg>
        </button>
      </div>

    </section>
  `;
}

function renderProjectCards(category, expanded = false) {
  const filtered = category === 'all'
    ? profileData.projects
    : profileData.projects.filter(p => p.category === category);

  const displayItems = (!expanded && filtered.length > PROJECTS_INITIAL_LIMIT)
    ? filtered.slice(0, PROJECTS_INITIAL_LIMIT)
    : filtered;

  return displayItems.map((project, idx) => {
    const isFork = project.isFork;
    const badgeColor = isFork 
      ? 'bg-amber-950/40 border-amber-500/30 text-amber-300' 
      : 'bg-cyan-950/40 border-cyan-500/30 text-cyan-300';

    return `
      <div class="glass-card p-6 flex flex-col justify-between group border-slate-800/90 hover:border-cyan-400/70 transition-all duration-300 h-full">
        <div class="space-y-4">
          <!-- Top Bar: Index + Category + Honest Badge -->
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="w-7 h-7 rounded-md bg-slate-900 border border-slate-800 text-cyan-400 flex items-center justify-center font-mono text-xs font-bold shadow-inner shrink-0">
                0${idx + 1}
              </span>
              <span class="font-mono text-[11px] text-purple-400/90 font-semibold tracking-wider uppercase">
                ${project.categoryLabel || 'SYSTEMS'}
              </span>
            </div>
            
            <span class="px-2 py-0.5 rounded font-mono text-[10px] font-semibold border ${badgeColor} shrink-0">
              ${project.badge || 'PROJECT'}
            </span>
          </div>

          <!-- Title -->
          <h3 class="text-lg font-bold text-slate-100 group-hover:text-cyan-300 transition-colors font-mono line-clamp-1">
            ${project.title}
          </h3>

          <!-- Description -->
          <p class="text-slate-300 text-xs sm:text-sm leading-relaxed font-light line-clamp-3">
            ${project.description}
          </p>

          <!-- Tech Tags -->
          <div class="flex flex-wrap gap-1.5 pt-1">
            ${project.tags.map(tag => `
              <span class="px-2 py-0.5 rounded bg-slate-900/90 border border-slate-800 text-cyan-300/90 font-mono text-[10px]">
                ${tag}
              </span>
            `).join('')}
          </div>
        </div>

        <!-- Action Footer -->
        <div class="pt-4 mt-5 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
          ${(project.demo && project.demo !== project.link) ? `
            <a href="${project.demo}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-semibold transition-colors" onclick="playSound('action')">
              <span>LIVE RUN</span>
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
            </a>
            <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors" onclick="playSound('click')">
              <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
              <span>REPO</span>
            </a>
          ` : `
            <a href="${project.link}" target="_blank" rel="noopener noreferrer" class="w-full inline-flex items-center justify-between text-slate-300 hover:text-cyan-400 transition-colors font-medium group/link" onclick="playSound('click')">
              <span class="flex items-center gap-2">
                <svg class="w-3.5 h-3.5 text-cyan-400" fill="currentColor" viewBox="0 0 24 24"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
                <span>SOURCE REPO</span>
              </span>
              <span class="text-cyan-400 group-hover/link:translate-x-1 transition-transform">&rarr;</span>
            </a>
          `}
        </div>
      </div>
    `;
  }).join('');
}

export function setupProjectsEvents() {
  const buttons = document.querySelectorAll('.project-filter-btn');
  const container = document.getElementById('projects-grid-container');
  const toggleBtn = document.getElementById('toggle-projects-btn');
  const toggleText = document.getElementById('toggle-projects-text');
  const toggleIcon = document.getElementById('toggle-projects-icon');

  function updateProjectGrid() {
    if (!container) return;
    container.innerHTML = renderProjectCards(currentProjectCategory, isProjectsExpanded);

    const filtered = currentProjectCategory === 'all'
      ? profileData.projects
      : profileData.projects.filter(p => p.category === currentProjectCategory);

    if (toggleBtn) {
      if (filtered.length <= PROJECTS_INITIAL_LIMIT) {
        toggleBtn.classList.add('hidden');
      } else {
        toggleBtn.classList.remove('hidden');
        if (toggleText) {
          toggleText.textContent = isProjectsExpanded 
            ? 'SHOW LESS (COLLAPSE)' 
            : `VIEW ALL PROJECTS (${filtered.length})`;
        }
        if (toggleIcon) {
          toggleIcon.style.transform = isProjectsExpanded ? 'rotate(180deg)' : 'rotate(0deg)';
        }
      }
    }
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      playSound('click');
      buttons.forEach(b => {
        b.className = 'project-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-slate-900/80 text-slate-400 border border-slate-800 hover:border-purple-500/40 hover:text-purple-300 transition-all cursor-pointer';
      });
      btn.className = 'project-filter-btn px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-[0_0_12px_rgba(168,85,247,0.2)] transition-all cursor-pointer';
      currentProjectCategory = btn.getAttribute('data-category');
      isProjectsExpanded = false;
      updateProjectGrid();
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      playSound('select');
      isProjectsExpanded = !isProjectsExpanded;
      updateProjectGrid();
    });
  }
}
