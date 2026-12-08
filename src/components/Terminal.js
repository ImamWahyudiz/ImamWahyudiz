import { profileData } from '../data/profileData.js';
import { playSound, toggleSound, isSoundEnabled } from '../utils/audio.js';

export function renderTerminal() {
  return `
    <section id="terminal" class="py-16 px-4 sm:px-8 max-w-5xl mx-auto z-10 relative scroll-mt-28">
      
      <!-- Minimized App Icon Trigger (Shown when terminal is closed / minimized) -->
      <div id="terminal-minimized-badge" class="hidden flex-col items-center justify-center p-8 text-center">
        <button id="restore-terminal-btn" class="group flex items-center gap-3 px-6 py-4 rounded-2xl bg-slate-900/90 border-2 border-cyan-500/50 hover:border-cyan-400 hover:shadow-[0_0_30px_rgba(0,242,254,0.4)] transition-all cursor-pointer backdrop-blur-xl">
          <div class="w-10 h-10 rounded-xl bg-slate-950 border border-cyan-400 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
          </div>
          <div class="text-left font-mono">
            <div class="text-sm font-bold text-slate-100 group-hover:text-cyan-300 flex items-center gap-2">
              <span>CYBER CLI // INTERACTIVE</span>
              <span class="status-dot"></span>
            </div>
            <div class="text-xs text-cyan-400/80">Click to launch developer terminal</div>
          </div>
        </button>
      </div>

      <!-- Main Window Frame -->
      <div id="terminal-main-window" class="terminal-window scanline">
        
        <!-- Window Top Bar -->
        <div class="terminal-header">
          <div class="flex items-center gap-2">
            <!-- Red: Close / Minimize to Icon -->
            <button id="term-btn-close" class="w-3.5 h-3.5 rounded-full bg-red-500 hover:opacity-80 transition-opacity cursor-pointer" title="Hide / Minimize to App Icon"></button>
            <!-- Yellow: Clear History Buffer -->
            <button id="term-btn-minimize" class="w-3.5 h-3.5 rounded-full bg-yellow-500 hover:opacity-80 transition-opacity cursor-pointer" title="Clear History Buffer"></button>
            <!-- Green: Fullscreen / Maximize -->
            <button id="term-btn-maximize" class="w-3.5 h-3.5 rounded-full bg-green-500 hover:opacity-80 transition-opacity cursor-pointer" title="Toggle Expanded Window"></button>
            
            <span class="ml-3 text-xs text-slate-300 font-semibold font-mono tracking-wider">
              bash // imam@cyber-core:~ (tty1)
            </span>
          </div>

          <div class="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
            <span class="hidden sm:inline text-cyan-400">Type <b class="text-white bg-slate-800 px-1.5 py-0.5 rounded">help</b> for commands</span>
            <span class="status-dot"></span>
          </div>
        </div>

        <!-- Terminal Output Area -->
        <div id="terminal-history" class="p-4 sm:p-6 text-xs sm:text-sm font-mono text-slate-200 min-h-[260px] max-h-[460px] overflow-y-auto space-y-3 leading-relaxed">
          <div class="mb-2">
            <img src="./terminal-banner.svg" alt="Imam Wahyudi Terminal Shell Banner" class="w-full max-w-full drop-shadow-[0_4px_12px_rgba(0,242,254,0.15)]" />
          </div>
          <div class="text-slate-400 text-xs font-mono">
            [System initialized at ${new Date().toLocaleTimeString()}]. Type any command below or try <span class="text-cyan-400 cursor-pointer underline" onclick="window.executeTerminalCommand('contribs')">contribs</span>, <span class="text-cyan-400 cursor-pointer underline" onclick="window.executeTerminalCommand('skills')">skills</span>, <span class="text-cyan-400 cursor-pointer underline" onclick="window.executeTerminalCommand('projects')">projects</span>:
          </div>
        </div>

        <!-- Terminal Input Prompt -->
        <div class="p-3 sm:p-4 bg-slate-950/90 border-t border-slate-800 flex items-center gap-2">
          <span class="text-cyan-400 font-mono font-bold text-xs sm:text-sm select-none hidden sm:inline">imam@cyber:~$</span>
          <span class="text-cyan-400 font-mono font-bold text-xs sm:text-sm select-none sm:hidden">~$</span>
          <input 
            id="terminal-input" 
            type="text" 
            autocomplete="off" 
            spellcheck="false" 
            placeholder="Type 'help', 'skills', 'projects', 'contribs', 'timeline'..."
            class="flex-1 bg-transparent border-none outline-none text-slate-100 font-mono text-xs sm:text-sm placeholder-slate-600 caret-cyan-400"
          />
          <button id="terminal-submit-btn" class="px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 rounded text-cyan-300 font-mono text-xs transition-colors cursor-pointer shrink-0">
            RUN ↵
          </button>
        </div>

      </div>
    </section>
  `;
}

export function setupTerminalEvents() {
  const input = document.getElementById('terminal-input');
  const history = document.getElementById('terminal-history');
  const submitBtn = document.getElementById('terminal-submit-btn');
  const mainWindow = document.getElementById('terminal-main-window');
  const minimizedBadge = document.getElementById('terminal-minimized-badge');
  const restoreBtn = document.getElementById('restore-terminal-btn');

  const btnClose = document.getElementById('term-btn-close');
  const btnMinimize = document.getElementById('term-btn-minimize');
  const btnMaximize = document.getElementById('term-btn-maximize');

  if (!input || !history || !mainWindow) return;

  const commandHistory = [];
  let historyIndex = -1;
  let isMaximized = false;

  // Window control functions
  window.minimizeTerminal = () => {
    playSound('select');
    mainWindow.classList.add('hidden');
    if (minimizedBadge) {
      minimizedBadge.classList.remove('hidden');
      minimizedBadge.classList.add('flex');
    }
  };

  window.restoreTerminal = () => {
    playSound('power');
    if (minimizedBadge) {
      minimizedBadge.classList.remove('flex');
      minimizedBadge.classList.add('hidden');
    }
    mainWindow.classList.remove('hidden');
    input.focus();
  };

  if (btnClose) {
    btnClose.addEventListener('click', () => {
      window.minimizeTerminal();
    });
  }

  if (btnMinimize) {
    btnMinimize.addEventListener('click', () => {
      playSound('action');
      history.innerHTML = `<div class="text-slate-500 text-xs">[Buffer cleared] Type 'help' for commands.</div>`;
    });
  }

  if (btnMaximize) {
    btnMaximize.addEventListener('click', () => {
      playSound('select');
      isMaximized = !isMaximized;
      if (isMaximized) {
        history.style.maxHeight = '700px';
      } else {
        history.style.maxHeight = '460px';
      }
    });
  }

  if (restoreBtn) {
    restoreBtn.addEventListener('click', () => {
      window.restoreTerminal();
    });
  }

  window.executeTerminalCommand = (cmd) => {
    input.value = cmd;
    processCommand(cmd);
    input.value = '';
    input.focus();
  };

  function appendLine(html, type = 'output') {
    const line = document.createElement('div');
    if (type === 'input') {
      line.className = 'flex items-center gap-2 text-cyan-400 font-semibold';
      line.innerHTML = `<span class="text-slate-500 select-none">imam@cyber:~$</span> <span>${escapeHtml(html)}</span>`;
    } else if (type === 'error') {
      line.className = 'text-red-400';
      line.innerHTML = html;
    } else {
      line.className = 'text-slate-200';
      line.innerHTML = html;
    }
    history.appendChild(line);
    history.scrollTop = history.scrollHeight;
  }

  function escapeHtml(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function processCommand(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return;

    playSound('typing');
    appendLine(trimmed, 'input');
    commandHistory.push(trimmed);
    historyIndex = commandHistory.length;

    const args = trimmed.split(/\s+/);
    const cmd = args[0].toLowerCase();

    switch (cmd) {
      case 'help':
      case '?':
        let helpText = `<div class="space-y-1 my-1">`;
        profileData.terminalHelp.forEach(h => {
          helpText += `<div><span class="text-cyan-300 font-bold w-24 inline-block underline cursor-pointer" onclick="window.executeTerminalCommand('${h.cmd}')">${h.cmd}</span> <span class="text-slate-400">- ${h.desc}</span></div>`;
        });
        helpText += `</div>`;
        appendLine(helpText);
        break;

      case 'about':
        appendLine(`
          <div class="bg-slate-900/60 p-3 rounded-lg border border-cyan-500/30 space-y-1.5">
            <div class="text-cyan-300 font-bold">${profileData.name} (${profileData.handle})</div>
            <div class="text-emerald-400 font-mono text-xs">${profileData.role} • ${profileData.location}</div>
            <div class="text-slate-300 leading-relaxed font-sans text-xs">${profileData.bio}</div>
            <div class="text-slate-400 text-[11px] mt-2">Availability: ${profileData.availability}</div>
          </div>
        `);
        break;

      case 'skills':
      case 'stack':
        let stackText = `<div class="text-cyan-400 font-bold mb-2">VERIFIED TECH ARSENAL:</div>`;
        stackText += `<div class="space-y-2">`;
        const categories = {
          languages: "Core Languages",
          web: "Client & Web Architecture",
          "systems-ai": "Systems, AI & Protocols",
          tools: "DevOps, Networking & Toolchain"
        };
        for (const [key, title] of Object.entries(categories)) {
          const items = profileData.techStack.filter(s => s.category === key);
          stackText += `<div><span class="text-purple-400 font-bold">${title}:</span> <span class="text-slate-200">${items.map(i => i.name).join('  |  ')}</span></div>`;
        }
        stackText += `</div>`;
        appendLine(stackText);
        break;

      case 'projects':
      case 'repos':
        let projText = `<div class="text-cyan-400 font-bold mb-2">FEATURED REPOSITORIES:</div>`;
        projText += `<div class="space-y-2.5">`;
        profileData.projects.forEach((p, idx) => {
          projText += `
            <div class="bg-slate-900/50 p-2.5 rounded border border-slate-800">
              <div class="flex items-center justify-between text-cyan-300 font-bold">
                <span>${idx + 1}. ${p.title} (${p.categoryLabel})</span>
                <a href="${p.link}" target="_blank" class="text-purple-400 hover:underline text-xs">Repo &rarr;</a>
              </div>
              <p class="text-slate-300 text-xs my-1 font-sans">${p.description}</p>
              <div class="text-[11px] text-slate-400 font-mono">Tags: ${p.tags.join(', ')}</div>
            </div>
          `;
        });
        projText += `</div>`;
        appendLine(projText);
        break;

      case 'contribs':
      case 'opensource':
        let contribText = `<div class="text-cyan-400 font-bold mb-2">UPSTREAM OPEN SOURCE CONTRIBUTIONS:</div>`;
        contribText += `<div class="space-y-2">`;
        profileData.openSourceContributions.forEach(pr => {
          contribText += `
            <div class="bg-slate-900/60 p-2.5 rounded border border-cyan-500/30">
              <div class="flex items-center justify-between text-xs font-bold text-cyan-300">
                <span>${pr.org} / ${pr.repo}</span>
                <span class="${pr.status.includes('MERGED') ? 'text-emerald-400' : 'text-purple-400'}">[${pr.status}]</span>
              </div>
              <div class="text-slate-300 text-xs my-1 font-sans">${pr.title}</div>
              <a href="${pr.prUrl}" target="_blank" class="text-cyan-400 hover:underline text-[11px]">${pr.prUrl}</a>
            </div>
          `;
        });
        contribText += `</div>`;
        appendLine(contribText);
        break;

      case 'stats':
        appendLine(`
          <div class="bg-slate-900/60 p-3 rounded-lg border border-cyan-500/30 space-y-2">
            <div class="text-cyan-300 font-bold">UPSTREAM & TELEMETRY SUMMARY:</div>
            <div class="text-slate-200">GitHub: <span class="text-cyan-400 font-bold">@${profileData.username}</span></div>
            <div class="text-slate-200">Upstream Contributions: <span class="text-emerald-400 font-bold">Kubernetes, OpenTelemetry, openSUSE, DeepEval</span></div>
            <div class="text-slate-200">Core Stacks: <span class="text-purple-400">Client-Side WASM, FastMCP Protocols, Local ML Drift, Parallel C</span></div>
          </div>
        `);
        break;

      case 'timeline':
        let timeText = `<div class="text-cyan-400 font-bold mb-2">MILESTONES & JOURNEY:</div>`;
        timeText += `<div class="space-y-2">`;
        profileData.timeline.forEach(t => {
          timeText += `<div><span class="text-purple-300 font-bold">[${t.year}]</span> <span class="text-cyan-300 font-semibold">${t.title}</span> - <span class="text-slate-300 font-sans">${t.description}</span></div>`;
        });
        timeText += `</div>`;
        appendLine(timeText);
        break;

      case 'flip':
        if (typeof window.handleAvatarClick === 'function') {
          window.handleAvatarClick();
          appendLine(`<div class="text-emerald-400 font-mono">Toggled avatar between formal and semi-formal portrait!</div>`);
        }
        break;

      case 'contact':
        appendLine(`
          <div class="bg-slate-900/60 p-3 rounded-lg border border-cyan-500/30 space-y-1.5">
            <div class="text-cyan-300 font-bold">DIRECT CHANNELS:</div>
            <div>GitHub: <a href="${profileData.socials.github}" target="_blank" class="text-cyan-400 underline">${profileData.socials.github}</a></div>
            <div>LinkedIn: <a href="${profileData.socials.linkedin}" target="_blank" class="text-cyan-400 underline">linkedin.com/in/imam-wahyudi</a></div>
            <div>Instagram: <a href="${profileData.socials.instagram}" target="_blank" class="text-cyan-400 underline">${profileData.socials.instagram}</a></div>
            <div>Email: <span class="text-emerald-400">${profileData.socials.email}</span></div>
          </div>
        `);
        break;

      case 'sound':
        const state = toggleSound();
        appendLine(`<div class="text-emerald-400">Cyber Audio FX: <b>${state ? 'ENABLED' : 'DISABLED'}</b></div>`);
        break;

      case 'initialize':
      case 'init':
      case 'fastfetch':
      case 'neofetch':
      case 'fetch':
      case 'profile':
        playSound('power');
        appendLine(`
          <div class="my-2 space-y-2">
            <div class="text-cyan-400 font-mono text-xs font-bold flex items-center gap-2">
              <span class="status-dot"></span>
              <span>SYSTEM INITIALIZED // IMAM WAHYUDI TELEMETRY</span>
            </div>
            <img src="./terminal-banner.svg" alt="Imam Wahyudi Terminal Shell Banner" class="w-full max-w-full drop-shadow-[0_4px_12px_rgba(0,242,254,0.15)]" />
          </div>
        `);
        break;

      case 'clear':
      case 'cls':
        history.innerHTML = '';
        break;

      case 'sudo':
        appendLine(`<div class="text-amber-400">Permission granted: guest root privileges active.</div>`);
        break;

      case 'echo':
        appendLine(escapeHtml(args.slice(1).join(' ')));
        break;

      default:
        appendLine(`Command not found: '<span class="text-red-400">${escapeHtml(cmd)}</span>'. Type '<span class="text-cyan-300 underline cursor-pointer" onclick="window.executeTerminalCommand('help')">help</span>' for available commands.`, 'error');
        break;
    }
  }

  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = input.value;
        input.value = '';
        processCommand(val);
      } else if (e.key === 'ArrowUp') {
        if (historyIndex > 0) {
          historyIndex--;
          input.value = commandHistory[historyIndex] || '';
        }
      } else if (e.key === 'ArrowDown') {
        if (historyIndex < commandHistory.length - 1) {
          historyIndex++;
          input.value = commandHistory[historyIndex] || '';
        } else {
          historyIndex = commandHistory.length;
          input.value = '';
        }
      }
    });
  }

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const val = input.value;
      input.value = '';
      processCommand(val);
      input.focus();
    });
  }
}
