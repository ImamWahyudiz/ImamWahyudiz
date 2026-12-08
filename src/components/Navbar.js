import { profileData } from '../data/profileData.js';
import { playSound, toggleSound, isSoundEnabled } from '../utils/audio.js';

let isMobileMenuOpen = false;

export function renderNavbar() {
  return `
    <nav class="fixed top-0 left-0 right-0 z-50 px-4 sm:px-8 py-3.5 backdrop-blur-xl bg-slate-950/80 border-b border-cyan-500/20 transition-all duration-300">
      <div class="max-w-7xl mx-auto flex items-center justify-between">
        
        <!-- Brand / Identity Link -->
        <a href="#about" class="flex items-center gap-2 group cursor-pointer" onclick="window.handleNavClick(event, 'about')">
          <div class="w-8 h-8 rounded-lg bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-400 group-hover:border-cyan-400 transition-colors shadow-sm">
            <span class="font-mono font-bold text-xs">IW</span>
          </div>
          <div class="flex flex-col">
            <span class="font-bold text-slate-100 tracking-wide font-mono text-sm sm:text-base group-hover:text-cyan-400 transition-colors">
              ${profileData.username}
            </span>
            <span class="text-[10px] text-cyan-400/80 font-mono flex items-center gap-1.5">
              <span class="status-dot"></span> SYSTEMS DEV // ACTIVE
            </span>
          </div>
        </a>

        <!-- Desktop Navigation Links -->
        <div class="hidden md:flex items-center gap-5 lg:gap-7 font-mono text-xs text-slate-300">
          <a href="#about" class="nav-link hover:text-cyan-400 transition-colors py-1 flex items-center gap-1" data-section="about" onclick="window.handleNavClick(event, 'about')">
            <span class="text-cyan-500">01.</span>// ABOUT
          </a>
          <a href="#tech" class="nav-link hover:text-cyan-400 transition-colors py-1 flex items-center gap-1" data-section="tech" onclick="window.handleNavClick(event, 'tech')">
            <span class="text-cyan-500">02.</span>// STACK
          </a>
          <a href="#projects" class="nav-link hover:text-cyan-400 transition-colors py-1 flex items-center gap-1" data-section="projects" onclick="window.handleNavClick(event, 'projects')">
            <span class="text-cyan-500">03.</span>// BUILDS
          </a>
          <a href="#stats" class="nav-link hover:text-cyan-400 transition-colors py-1 flex items-center gap-1" data-section="stats" onclick="window.handleNavClick(event, 'stats')">
            <span class="text-cyan-500">04.</span>// OPEN_SOURCE
          </a>
          <a href="#timeline" class="nav-link hover:text-cyan-400 transition-colors py-1 flex items-center gap-1" data-section="timeline" onclick="window.handleNavClick(event, 'timeline')">
            <span class="text-cyan-500">05.</span>// JOURNEY
          </a>
          <a href="#contact" class="nav-link hover:text-cyan-400 transition-colors py-1 flex items-center gap-1" data-section="contact" onclick="window.handleNavClick(event, 'contact')">
            <span class="text-cyan-500">06.</span>// CONNECT
          </a>
        </div>

        <!-- Action Tools & Mobile Toggle -->
        <div class="flex items-center gap-2">
          
          <!-- Terminal Quick Open Button -->
          <button id="toggle-terminal-btn" class="min-h-[40px] px-3 py-2 rounded-lg bg-slate-900/90 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 hover:border-cyan-400 hover:text-cyan-300 transition-all font-mono text-xs flex items-center gap-1.5 shadow-[0_0_12px_rgba(0,242,254,0.15)] cursor-pointer" title="Open Interactive CLI Terminal">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
            <span class="hidden sm:inline">CLI_MODE</span>
          </button>

          <!-- Audio FX Toggle -->
          <button id="toggle-audio-btn" class="min-h-[40px] min-w-[40px] p-2 rounded-lg bg-slate-900/90 border border-slate-700/70 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all flex items-center justify-center cursor-pointer" title="Toggle Cyber Audio FX">
            <svg id="audio-icon-svg" class="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>
            </svg>
          </button>

          <!-- Mobile Hamburger Toggle Button -->
          <button id="mobile-menu-btn" class="md:hidden min-h-[40px] min-w-[40px] p-2 rounded-lg bg-slate-900/90 border border-slate-700/70 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/40 transition-all flex items-center justify-center cursor-pointer" aria-label="Toggle Navigation Menu">
            <svg id="hamburger-icon" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
          </button>

        </div>
      </div>

      <!-- Mobile Dropdown Drawer -->
      <div id="mobile-menu-drawer" class="hidden md:hidden pt-4 pb-3 border-t border-slate-800/80 mt-3 space-y-2 font-mono text-xs">
        <a href="#about" class="block py-2.5 px-3 rounded-lg text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60" onclick="window.handleMobileNavClick(event, 'about')">
          <span class="text-cyan-400">01.</span> // ABOUT
        </a>
        <a href="#tech" class="block py-2.5 px-3 rounded-lg text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60" onclick="window.handleMobileNavClick(event, 'tech')">
          <span class="text-cyan-400">02.</span> // TECH_STACK
        </a>
        <a href="#projects" class="block py-2.5 px-3 rounded-lg text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60" onclick="window.handleMobileNavClick(event, 'projects')">
          <span class="text-cyan-400">03.</span> // ENGINEERING_BUILDS
        </a>
        <a href="#stats" class="block py-2.5 px-3 rounded-lg text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60" onclick="window.handleMobileNavClick(event, 'stats')">
          <span class="text-cyan-400">04.</span> // OPEN_SOURCE_TELEMETRY
        </a>
        <a href="#timeline" class="block py-2.5 px-3 rounded-lg text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60" onclick="window.handleMobileNavClick(event, 'timeline')">
          <span class="text-cyan-400">05.</span> // JOURNEY
        </a>
        <a href="#contact" class="block py-2.5 px-3 rounded-lg text-slate-300 hover:text-cyan-400 hover:bg-slate-900/60" onclick="window.handleMobileNavClick(event, 'contact')">
          <span class="text-cyan-400">06.</span> // CONNECT
        </a>
      </div>
    </nav>
  `;
}

export function setupNavbarEvents() {
  const audioBtn = document.getElementById('toggle-audio-btn');
  const termBtn = document.getElementById('toggle-terminal-btn');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-menu-drawer');

  window.handleNavClick = (e, targetId) => {
    e.preventDefault();
    playSound('click');
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  window.handleMobileNavClick = (e, targetId) => {
    e.preventDefault();
    playSound('click');
    if (mobileDrawer) {
      mobileDrawer.classList.add('hidden');
      isMobileMenuOpen = false;
    }
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      playSound('select');
      isMobileMenuOpen = !isMobileMenuOpen;
      if (isMobileMenuOpen) {
        mobileDrawer.classList.remove('hidden');
      } else {
        mobileDrawer.classList.add('hidden');
      }
    });
  }

  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      const enabled = toggleSound();
      const iconSvg = document.getElementById('audio-icon-svg');
      if (iconSvg) {
        if (enabled) {
          iconSvg.innerHTML = `
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"></path>
          `;
          iconSvg.classList.add('text-cyan-400');
          iconSvg.classList.remove('text-slate-500');
          playSound('power');
        } else {
          iconSvg.innerHTML = `
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"></path>
          `;
          iconSvg.classList.remove('text-cyan-400');
          iconSvg.classList.add('text-slate-500');
        }
      }
    });
  }

  if (termBtn) {
    termBtn.addEventListener('click', () => {
      playSound('action');
      const terminalSection = document.getElementById('terminal');
      const minBadge = document.getElementById('terminal-minimized-badge');
      const mainWindow = document.getElementById('terminal-main-window');
      
      if (minBadge && mainWindow && minBadge.classList.contains('flex')) {
        minBadge.classList.remove('flex');
        minBadge.classList.add('hidden');
        mainWindow.classList.remove('hidden');
      }

      if (terminalSection) {
        terminalSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          const input = document.getElementById('terminal-input');
          if (input) input.focus();
        }, 400);
      }
    });
  }

  // ScrollSpy to highlight active navigation link
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPos = window.scrollY + 140;

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('text-cyan-400', 'font-semibold');
      if (link.getAttribute('data-section') === current) {
        link.classList.add('text-cyan-400', 'font-semibold');
      }
    });
  }, { passive: true });
}
