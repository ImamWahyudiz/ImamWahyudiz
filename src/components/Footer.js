import { profileData } from '../data/profileData.js';

export function renderFooter() {
  return `
    <footer class="border-t border-slate-900 bg-slate-950/90 backdrop-blur-md py-8 px-4 sm:px-8 text-xs font-mono text-slate-500 z-10 relative">
      <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2 text-slate-400">
          <span class="text-cyan-400 font-bold">IW</span>
          <span>© ${new Date().getFullYear()} ${profileData.name}. All rights reserved.</span>
        </div>
        <div class="flex items-center gap-4 text-slate-400">
          <span class="text-cyan-400 hidden sm:inline">OFFLINE-FIRST ARCHITECTURE // FAST MCP // HIGH PERFORMANCE</span>
          <a href="#about" class="text-slate-400 hover:text-cyan-400 transition-colors flex items-center gap-1 cursor-pointer" onclick="window.handleNavClick(event, 'about')">
            <span>BACK TO TOP</span>
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  `;
}
