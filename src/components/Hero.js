import { profileData } from '../data/profileData.js';
import { playSound } from '../utils/audio.js';

let isFormalAvatar = false;

export function renderHero() {
  return `
    <section id="about" class="relative pt-24 pb-16 md:pt-32 md:pb-20 px-4 sm:px-8 max-w-7xl mx-auto z-10 scroll-mt-20">
      
      <!-- Full-Width Unified About Container -->
      <div class="glass-card p-6 sm:p-10 border-slate-800/90 shadow-2xl relative">
        
        <div class="flex flex-col lg:flex-row items-center lg:items-start gap-8 lg:gap-12 w-full">
          
          <!-- Left: Profile Photo Column with Interactive Portrait Flip -->
          <div class="flex flex-col items-center shrink-0 w-60 sm:w-64 space-y-3">
            
            <!-- Photo Frame with Flip Capability -->
            <div class="relative group cursor-pointer w-full" onclick="window.handleAvatarClick()" title="Click to toggle formal/semi-formal portrait">
              <div class="relative w-full h-[290px] sm:h-[320px] rounded-2xl bg-slate-950 border border-slate-700/80 hover:border-cyan-400/80 shadow-xl overflow-hidden flex flex-col justify-end transition-all duration-300">
                
                <!-- Portrait Image -->
                <img 
                  id="hero-avatar-img"
                  src="${profileData.avatar}" 
                  alt="${profileData.name}" 
                  class="absolute inset-0 w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />

                <!-- Top Right Live Status Pill -->
                <div class="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-slate-950/85 border border-emerald-500/50 text-emerald-400 font-mono text-[10px] font-bold backdrop-blur-md flex items-center gap-1.5 shadow-sm">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>ONLINE</span>
                </div>

                <!-- Bottom Hover Hint Pill -->
                <div class="relative z-10 w-full px-3 py-2 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent backdrop-blur-[2px] border-t border-cyan-500/20 text-center">
                  <div class="flex items-center justify-center gap-1.5">
                    <span class="font-mono text-[10px] text-cyan-300/90 tracking-wider">TAP TO TOGGLE PORTRAIT ↺</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Quick Key Metrics Under Photo -->
            <div class="w-full grid grid-cols-2 gap-2 text-center font-mono">
              <div class="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <div class="text-xs text-cyan-400 font-bold">K8s & OTel</div>
                <div class="text-[10px] text-slate-400">Upstream Contrib</div>
              </div>
              <div class="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80">
                <div class="text-xs text-purple-400 font-bold">FastMCP</div>
                <div class="text-[10px] text-slate-400">Agent Tooling</div>
              </div>
            </div>

          </div>

          <!-- Right: Clear, Balanced Developer Identity & Bio taking full width -->
          <div class="flex flex-col justify-between flex-1 text-left space-y-4 py-1">
            
            <div>
              <!-- Status Pill Above Name -->
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-cyan-500/30 text-cyan-400 font-mono text-xs mb-3 w-fit">
                <span class="status-dot"></span>
                <span class="font-semibold tracking-wider">SYSTEM ACTIVE // UIN SUNAN KALIJAGA</span>
                <span class="text-slate-600 hidden sm:inline">|</span>
                <span class="text-slate-400 font-sans text-[11px] hidden sm:inline">${profileData.availability}</span>
              </div>

              <!-- Primary Visual Focus: Full Name -->
              <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-100 tracking-tight font-mono leading-tight my-1.5">
                <span class="text-gradient">${profileData.name}</span>
              </h1>

              <!-- Role, Handle & Origin -->
              <div class="font-mono text-xs sm:text-sm text-slate-300 font-medium flex items-center gap-2 flex-wrap">
                <span class="text-cyan-400 font-semibold">${profileData.role}</span>
                <span class="text-slate-600">•</span>
                <span class="text-slate-400">${profileData.handle}</span>
                <span class="text-slate-600">•</span>
                <span class="text-slate-400">${profileData.location}</span>
              </div>

              <!-- Supporting Bio Text -->
              <p class="text-slate-300 text-sm sm:text-base leading-relaxed font-light mt-3.5 max-w-2xl">
                ${profileData.bio}
              </p>

              <!-- Dynamic Typing Line -->
              <div class="h-6 flex items-center font-mono text-xs sm:text-sm text-cyan-300 font-medium mt-2.5">
                <span class="text-slate-500 mr-2">></span>
                <span id="hero-typing-text" class="border-r-2 border-cyan-400 pr-1 animate-pulse"></span>
              </div>
            </div>

            <!-- Primary CTAs & Social Links located right under the Bio -->
            <div class="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-3">
              
              <a href="#projects" class="btn-cyber py-2.5 px-4 text-xs flex items-center gap-2" onclick="window.handleNavClick(event, 'projects')">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                </svg>
                <span>EXPLORE BUILDS</span>
              </a>

              <a href="#stats" class="btn-cyber btn-cyber-outline py-2.5 px-4 text-xs flex items-center gap-2" onclick="window.handleNavClick(event, 'stats')">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
                <span>UPSTREAM CONTRIBUTIONS</span>
              </a>

              <a href="#contact" class="btn-cyber btn-cyber-outline py-2.5 px-4 text-xs flex items-center gap-2" onclick="window.handleNavClick(event, 'contact')">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
                <span>CONNECT</span>
              </a>

              <div class="flex items-center gap-2 ml-auto">
                <a href="${profileData.socials.github}" target="_blank" rel="noopener noreferrer" class="p-2.5 rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/50 transition-all shadow-sm" title="GitHub Profile">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                  </svg>
                </a>
                <a href="${profileData.socials.linkedin}" target="_blank" rel="noopener noreferrer" class="p-2.5 rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-400 hover:text-cyan-400 hover:border-cyan-500/50 transition-all shadow-sm" title="LinkedIn Profile">
                  <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.67 1.67 0 1 0 0-3.34 1.67 1.67 0 0 0 0 3.34M7.86 18.5V10.13H5.07V18.5h2.79z"/>
                  </svg>
                </a>
              </div>

            </div>

          </div>

        </div>

      </div>

    </section>
  `;
}

export function setupHeroEvents() {
  const typingEl = document.getElementById('hero-typing-text');
  const avatarImg = document.getElementById('hero-avatar-img');

  window.handleAvatarClick = () => {
    playSound('action');
    if (avatarImg) {
      isFormalAvatar = !isFormalAvatar;
      avatarImg.style.opacity = '0.3';
      setTimeout(() => {
        avatarImg.src = isFormalAvatar ? profileData.avatarAlt : profileData.avatar;
        avatarImg.style.opacity = '1';
      }, 150);
    }
  };

  // Typing effect loop
  if (typingEl && profileData.typingLines && profileData.typingLines.length > 0) {
    let lineIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typingSpeed = 65;

    function typeLoop() {
      const currentLine = profileData.typingLines[lineIdx];

      if (isDeleting) {
        typingEl.textContent = currentLine.substring(0, charIdx - 1);
        charIdx--;
        typingSpeed = 30;
      } else {
        typingEl.textContent = currentLine.substring(0, charIdx + 1);
        charIdx++;
        typingSpeed = 65;
      }

      if (!isDeleting && charIdx === currentLine.length) {
        typingSpeed = 2200;
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        lineIdx = (lineIdx + 1) % profileData.typingLines.length;
        typingSpeed = 400;
      }

      setTimeout(typeLoop, typingSpeed);
    }

    typeLoop();
  }
}
