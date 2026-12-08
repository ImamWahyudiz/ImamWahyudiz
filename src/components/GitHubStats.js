import { profileData } from '../data/profileData.js';
import { playSound } from '../utils/audio.js';

let isPrsExpanded = false;
const PRS_INITIAL_LIMIT = 3;

export function renderGitHubStats() {
  return `
    <section id="stats" class="py-20 px-4 sm:px-8 max-w-7xl mx-auto z-10 relative scroll-mt-20">
      
      <!-- Section Header -->
      <div class="flex flex-col items-center text-center mb-12">
        <div class="cyber-badge mb-3">
          <span class="text-cyan-400 font-bold">04 // TELEMETRY</span> Upstream Open Source & Activity
        </div>
        <h2 class="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          Verified Upstream <span class="text-gradient">Contributions & Activity</span>
        </h2>
        <p class="text-slate-400 text-sm sm:text-base max-w-2xl mt-3 font-light">
          Real upstream pull requests, systems telemetry, and continuous code commits across open source ecosystems.
        </p>
      </div>

      <!-- Main Layout: 2 Columns with items-stretch for perfect horizontal balance -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
        
        <!-- Left Column: Upstream Highlights (Span 7) - h-full flex flex-col justify-between -->
        <div class="lg:col-span-7 glass-card p-6 sm:p-7 border-cyan-500/30 flex flex-col justify-between h-full">
          <div>
            <!-- Header Bar -->
            <div class="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
              <div class="flex items-center gap-2">
                <span class="status-dot"></span>
                <span class="font-mono text-xs text-cyan-300 font-bold tracking-wider">UPSTREAM OPEN SOURCE PRS</span>
              </div>
              <span class="font-mono text-[11px] text-slate-400">@${profileData.username}</span>
            </div>

            <!-- PR List Container -->
            <div id="prs-list-container" class="space-y-2.5 font-mono">
              ${renderPRCards(false)}
            </div>

            <!-- Toggle Button: Lihat Semua PR -->
            <button id="toggle-prs-btn" class="w-full mt-3 py-2 px-3 rounded-lg bg-slate-900/70 border border-slate-800 hover:border-cyan-500/40 text-xs font-mono text-cyan-400 hover:text-cyan-300 transition-all flex items-center justify-center gap-1.5 cursor-pointer">
              <span id="toggle-prs-text">Lihat Semua PR (${profileData.openSourceContributions.length})</span>
              <svg id="toggle-prs-icon" class="w-3.5 h-3.5 transition-transform duration-300 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
              </svg>
            </button>
          </div>

          <!-- Bottom Footer Bar -->
          <div class="mt-5 pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 gap-3">
            <span class="flex items-center gap-1.5 text-cyan-300 font-sans">
              <svg class="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
              Kubernetes • OpenTelemetry • openSUSE • DeepEval
            </span>
            <a href="${profileData.socials.github}?tab=repositories" target="_blank" class="text-cyan-400 hover:underline flex items-center gap-1">
              All 25+ Repos &rarr;
            </a>
          </div>
        </div>

        <!-- Right Column: Streak & Metrics + Quick Box (Span 5) - h-full flex flex-col justify-between -->
        <div class="lg:col-span-5 flex flex-col gap-5 justify-between h-full">
          
          <!-- GitHub Streak Telemetry Card -->
          <div class="glass-card p-6 border-purple-500/30 flex-1 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                <span class="font-mono text-xs text-purple-400 font-bold flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-purple-400"></span> STREAK TELEMETRY
                </span>
                <span class="font-mono text-[10px] text-slate-500">REALTIME</span>
              </div>
              
              <div class="flex justify-center items-center py-2 overflow-hidden rounded-xl bg-slate-950/40">
                <img 
                  id="github-streak-img"
                  src="https://github-readme-streak-stats.herokuapp.com/?user=${profileData.username}&theme=tokyonight&hide_border=true&background=030712&ring=00f2fe&fire=a855f7&currStreakLabel=00f2fe&sideLabels=00f2fe" 
                  alt="GitHub Streak Telemetry" 
                  class="w-full max-w-md rounded-xl transition-transform duration-300 hover:scale-[1.02]"
                  loading="lazy"
                  onerror="this.style.display='none'; document.getElementById('streak-fallback').classList.remove('hidden');"
                />
                <div id="streak-fallback" class="hidden py-8 px-4 text-center font-mono text-xs text-slate-400">
                  <div class="text-cyan-400 font-bold mb-1">Continuous GitHub Commits</div>
                  <div>Active Daily Development in Public & Private Repositories</div>
                </div>
              </div>
            </div>

            <!-- Custom Clean Telemetry Metrics -->
            <div class="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-3 text-center font-mono">
              <div class="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div class="text-base font-bold text-cyan-400">6+</div>
                <div class="text-[10px] text-slate-400">Upstream Open Source</div>
              </div>
              <div class="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div class="text-base font-bold text-purple-400">25+</div>
                <div class="text-[10px] text-slate-400">Public Repositories</div>
              </div>
            </div>
          </div>

          <!-- Quick Connect & Profile Box -->
          <div class="glass-card p-4 sm:p-5 border-slate-800/90 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <div class="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-500/30 text-cyan-400">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </div>
              <div>
                <h4 class="font-mono text-xs font-bold text-slate-200">GitHub Profile</h4>
                <p class="font-mono text-[10px] text-slate-400">@${profileData.username}</p>
              </div>
            </div>
            <a href="https://github.com/${profileData.username}?tab=followers" target="_blank" class="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-mono text-cyan-400 font-semibold transition-all">
              Follow +
            </a>
          </div>

        </div>

      </div>

    </section>
  `;
}

function renderPRCards(expanded = false) {
  const items = expanded 
    ? profileData.openSourceContributions 
    : profileData.openSourceContributions.slice(0, PRS_INITIAL_LIMIT);

  return items.map(pr => `
    <a href="${pr.prUrl}" target="_blank" rel="noopener noreferrer" class="block p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-cyan-400/60 hover:bg-slate-900/90 transition-all group" onclick="playSound('click')">
      <div class="flex items-center justify-between mb-1 flex-wrap gap-1">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold text-cyan-400 group-hover:text-cyan-300">
            ${pr.org} / ${pr.repo}
          </span>
          <span class="text-[10px] text-slate-500">•</span>
          <span class="text-[10px] text-purple-400 font-sans">${pr.tag}</span>
        </div>
        <span class="text-[10px] px-2 py-0.5 rounded font-semibold ${pr.status.includes('MERGED') ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30' : 'bg-cyan-950/60 text-cyan-400 border border-cyan-500/30'}">
          ${pr.status}
        </span>
      </div>
      <p class="text-xs text-slate-300 font-sans group-hover:text-slate-100 transition-colors leading-relaxed line-clamp-1">
        ${pr.title}
      </p>
    </a>
  `).join('');
}

export function setupGitHubStatsEvents() {
  const toggleBtn = document.getElementById('toggle-prs-btn');
  const toggleText = document.getElementById('toggle-prs-text');
  const toggleIcon = document.getElementById('toggle-prs-icon');
  const container = document.getElementById('prs-list-container');

  if (!toggleBtn || !container) return;

  toggleBtn.addEventListener('click', () => {
    playSound('action');
    isPrsExpanded = !isPrsExpanded;
    container.innerHTML = renderPRCards(isPrsExpanded);

    if (isPrsExpanded) {
      toggleText.textContent = "Tutup PR (Tampilkan 3)";
      toggleIcon.style.transform = "rotate(180deg)";
    } else {
      toggleText.textContent = `Lihat Semua PR (${profileData.openSourceContributions.length})`;
      toggleIcon.style.transform = "rotate(0deg)";
    }
  });
}
