const fs = require('fs');
const path = require('path');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 900 370" width="100%" height="370">
  <defs>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700;800&amp;family=Orbitron:wght@700;900&amp;display=swap');

      text {
        font-family: 'JetBrains Mono', monospace;
      }
      .font-orbitron {
        font-family: 'Orbitron', 'JetBrains Mono', sans-serif;
      }

      .card-glow {
        filter: drop-shadow(0 0 10px rgba(0, 242, 254, 0.15));
      }
      .cyan-glow {
        filter: drop-shadow(0 0 8px rgba(0, 242, 254, 0.4));
      }
    </style>

    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#030712" />
      <stop offset="50%" stop-color="#080e1c" />
      <stop offset="100%" stop-color="#030712" />
    </linearGradient>

    <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#00f2fe" />
      <stop offset="100%" stop-color="#38bdf8" />
    </linearGradient>
  </defs>

  <!-- Container Box -->
  <rect x="2" y="2" width="896" height="366" rx="16" fill="url(#bgGrad)" stroke="#1e293b" stroke-width="1.5" />

  <!-- Section Header -->
  <g transform="translate(35, 36)">
    <text x="0" y="0" font-size="16" font-weight="900" fill="#00f2fe" letter-spacing="2" class="font-orbitron">02 // ARSENAL &amp; TECH SPECS</text>
    <text x="350" y="0" font-size="12" fill="#64748b">Verified core capabilities synced with @ImamWahyudiz GitHub</text>
  </g>
  <line x1="35" y1="52" x2="865" y2="52" stroke="#1e293b" stroke-width="1" />

  <!-- ================= 4 COLUMNS ================= -->

  <!-- COLUMN 1: LANGUAGES -->
  <g transform="translate(35, 75)" class="card-glow">
    <rect x="0" y="0" width="195" height="265" rx="12" fill="#0b1329" stroke="#38bdf8" stroke-width="1.2" />
    
    <!-- Header -->
    <path d="M 0 12 Q 0 0 12 0 L 183 0 Q 195 0 195 12 L 195 38 L 0 38 Z" fill="#0f172a" />
    <line x1="0" y1="38" x2="195" y2="38" stroke="#38bdf8" stroke-width="1" />
    
    <!-- Code Bracket Icon -->
    <path d="M 16 19 L 10 24 L 16 29 M 22 19 L 28 24 L 22 29" fill="none" stroke="#38bdf8" stroke-width="2" />
    <text x="36" y="25" font-size="12" font-weight="800" fill="#38bdf8">LANGUAGES</text>

    <!-- JavaScript -->
    <g transform="translate(14, 52)">
      <rect x="0" y="0" width="14" height="14" fill="#f7df1e" rx="2" />
      <text x="7" y="11" font-size="9" font-weight="900" fill="#000" text-anchor="middle">JS</text>
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">JavaScript</text>
      <text x="165" y="12" font-size="9" fill="#f7df1e" text-anchor="end">Client &amp; Node</text>
    </g>

    <!-- TypeScript -->
    <g transform="translate(14, 92)">
      <rect x="0" y="0" width="14" height="14" fill="#3178c6" rx="2" />
      <text x="7" y="11" font-size="9" font-weight="900" fill="#fff" text-anchor="middle">TS</text>
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">TypeScript</text>
      <text x="165" y="12" font-size="9" fill="#38bdf8" text-anchor="end">NestJS &amp; CLI</text>
    </g>

    <!-- Python -->
    <g transform="translate(14, 132)">
      <circle cx="7" cy="7" r="7" fill="#0284c7" />
      <text x="7" y="10.5" font-size="8" font-weight="900" fill="#fff" text-anchor="middle">PY</text>
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">Python</text>
      <text x="165" y="12" font-size="9" fill="#00f2fe" text-anchor="end">FastMCP &amp; ML</text>
    </g>

    <!-- C / C++ -->
    <g transform="translate(14, 172)">
      <rect x="0" y="0" width="14" height="14" fill="#00599c" rx="2" />
      <text x="7" y="10.5" font-size="7" font-weight="900" fill="#fff" text-anchor="middle">C++</text>
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">C / C++</text>
      <text x="165" y="12" font-size="9" fill="#60a5fa" text-anchor="end">OpenMP &amp; IoT</text>
    </g>

    <!-- SQL & Bash -->
    <g transform="translate(14, 212)">
      <ellipse cx="7" cy="7" rx="7" ry="5" fill="#10b981" />
      <text x="7" y="9.5" font-size="6" font-weight="900" fill="#fff" text-anchor="middle">SQL</text>
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">SQL / Bash</text>
      <text x="165" y="12" font-size="9" fill="#34d399" text-anchor="end">PostgreSQL</text>
    </g>
  </g>

  <!-- COLUMN 2: WEB & CLIENT-SIDE ARCHITECTURE -->
  <g transform="translate(245, 75)" class="card-glow">
    <rect x="0" y="0" width="195" height="265" rx="12" fill="#0b1329" stroke="#00f2fe" stroke-width="1.2" />
    
    <path d="M 0 12 Q 0 0 12 0 L 183 0 Q 195 0 195 12 L 195 38 L 0 38 Z" fill="#0f172a" />
    <line x1="0" y1="38" x2="195" y2="38" stroke="#00f2fe" stroke-width="1" />
    
    <path d="M 12 16 L 20 12 L 28 16 L 20 20 Z M 12 21 L 20 25 L 28 21 M 12 26 L 20 30 L 28 26" fill="none" stroke="#00f2fe" stroke-width="1.5" />
    <text x="36" y="25" font-size="12" font-weight="800" fill="#00f2fe">WEB &amp; CLIENT</text>

    <!-- Vue.js -->
    <g transform="translate(14, 52)">
      <path d="M 0 2 L 7 14 L 14 2 L 10.5 2 L 7 8 L 3.5 2 Z" fill="#42b883" />
      <path d="M 3.5 2 L 7 8 L 10.5 2 Z" fill="#35495e" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">Vue 3</text>
      <text x="165" y="12" font-size="9" fill="#42b883" text-anchor="end">Cherdocky</text>
    </g>

    <!-- WebAssembly -->
    <g transform="translate(14, 92)">
      <rect x="0" y="0" width="14" height="14" fill="#654ff0" rx="2" />
      <text x="7" y="10.5" font-size="6" font-weight="900" fill="#fff" text-anchor="middle">WASM</text>
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">WebAssembly</text>
      <text x="165" y="12" font-size="9" fill="#c084fc" text-anchor="end">Tesseract/OCR</text>
    </g>

    <!-- Tailwind CSS -->
    <g transform="translate(14, 132)">
      <path d="M 2 8 Q 5 4 8 7 Q 11 10 14 6 Q 11 12 8 9 Q 5 6 2 8 Z" fill="#38bdf8" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">Tailwind CSS</text>
      <text x="165" y="12" font-size="9" fill="#38bdf8" text-anchor="end">Obsidian UI</text>
    </g>

    <!-- Vite -->
    <g transform="translate(14, 172)">
      <path d="M 7 1 L 13 4 L 7 15 L 1 4 Z" fill="#bd34fe" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">Vite</text>
      <text x="165" y="12" font-size="9" fill="#bd34fe" text-anchor="end">Fast Bundler</text>
    </g>

    <!-- HTML5 & Canvas -->
    <g transform="translate(14, 212)">
      <path d="M 2 1 L 12 1 L 11 13 L 7 15 L 3 13 Z" fill="#e34f26" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">HTML5 Canvas</text>
      <text x="165" y="12" font-size="9" fill="#e34f26" text-anchor="end">PDF Raster</text>
    </g>
  </g>

  <!-- COLUMN 3: SYSTEMS & AI PROTOCOLS -->
  <g transform="translate(455, 75)" class="card-glow">
    <rect x="0" y="0" width="195" height="265" rx="12" fill="#0b1329" stroke="#10b981" stroke-width="1.2" />
    
    <path d="M 0 12 Q 0 0 12 0 L 183 0 Q 195 0 195 12 L 195 38 L 0 38 Z" fill="#0f172a" />
    <line x1="0" y1="38" x2="195" y2="38" stroke="#10b981" stroke-width="1" />
    
    <rect x="12" y="13" width="12" height="12" fill="#10b981" rx="2" />
    <line x1="10" y1="16" x2="8" y2="16" stroke="#10b981" stroke-width="2" />
    <line x1="10" y1="22" x2="8" y2="22" stroke="#10b981" stroke-width="2" />
    <line x1="24" y1="16" x2="26" y2="16" stroke="#10b981" stroke-width="2" />
    <line x1="24" y1="22" x2="26" y2="22" stroke="#10b981" stroke-width="2" />
    <text x="36" y="25" font-size="12" font-weight="800" fill="#10b981">SYSTEMS &amp; AI</text>

    <!-- FastMCP Protocols -->
    <g transform="translate(14, 52)">
      <rect x="0" y="0" width="14" height="14" rx="2" fill="#064e3b" stroke="#10b981" stroke-width="1.5" />
      <circle cx="7" cy="7" r="3" fill="#10b981" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">FastMCP</text>
      <text x="165" y="12" font-size="9" fill="#10b981" text-anchor="end">31 Agent Tools</text>
    </g>

    <!-- Local ML Drift -->
    <g transform="translate(14, 92)">
      <path d="M 2 7 L 12 7 M 7 2 L 7 12" stroke="#34d399" stroke-width="2" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">Local-First ML</text>
      <text x="165" y="12" font-size="9" fill="#34d399" text-anchor="end">KS-Test &amp; PSI</text>
    </g>

    <!-- Transformers / NLP -->
    <g transform="translate(14, 132)">
      <circle cx="7" cy="7" r="5" fill="#f43f5e" opacity="0.8" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">IndoBERT / NLP</text>
      <text x="165" y="12" font-size="9" fill="#f43f5e" text-anchor="end">Multimodal</text>
    </g>

    <!-- Parallel Computing -->
    <g transform="translate(14, 172)">
      <path d="M 2 3 L 7 8 L 12 3 M 2 8 L 7 13 L 12 8" fill="none" stroke="#60a5fa" stroke-width="1.5" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">OpenMP / MPI</text>
      <text x="165" y="12" font-size="9" fill="#60a5fa" text-anchor="end">Multi-Core C</text>
    </g>

    <!-- Embedded Firmware -->
    <g transform="translate(14, 212)">
      <rect x="0" y="2" width="14" height="10" rx="1" fill="#334155" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">ESP32 &amp; Pico W</text>
      <text x="165" y="12" font-size="9" fill="#94a3b8" text-anchor="end">Firmware</text>
    </g>
  </g>

  <!-- COLUMN 4: DEVOPS & NETWORKING -->
  <g transform="translate(665, 75)" class="card-glow">
    <rect x="0" y="0" width="195" height="265" rx="12" fill="#0b1329" stroke="#a855f7" stroke-width="1.2" />
    
    <path d="M 0 12 Q 0 0 12 0 L 183 0 Q 195 0 195 12 L 195 38 L 0 38 Z" fill="#0f172a" />
    <line x1="0" y1="38" x2="195" y2="38" stroke="#a855f7" stroke-width="1" />
    
    <path d="M 22 13 L 26 17 L 17 26 L 13 22 Z M 22 13 Q 26 9 20 9" fill="none" stroke="#a855f7" stroke-width="1.8" />
    <text x="36" y="25" font-size="12" font-weight="800" fill="#a855f7">DEVOPS &amp; TOOLS</text>

    <!-- Git & GitHub Actions -->
    <g transform="translate(14, 52)">
      <circle cx="4" cy="4" r="2.5" fill="#f43f5e" />
      <circle cx="10" cy="10" r="2.5" fill="#f43f5e" />
      <line x1="4" y1="4" x2="10" y2="10" stroke="#f43f5e" stroke-width="1.5" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">Git &amp; Actions</text>
      <text x="165" y="12" font-size="9" fill="#f43f5e" text-anchor="end">CI/CD Pipeline</text>
    </g>

    <!-- Linux CLI -->
    <g transform="translate(14, 92)">
      <path d="M 2 4 L 6 7 L 2 10 M 7 10 L 12 10" fill="none" stroke="#fde047" stroke-width="1.5" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">Linux Shell</text>
      <text x="165" y="12" font-size="9" fill="#fde047" text-anchor="end">Bash Sysadmin</text>
    </g>

    <!-- PNETLab & Wireshark -->
    <g transform="translate(14, 132)">
      <circle cx="7" cy="7" r="5" fill="none" stroke="#38bdf8" stroke-width="1.5" />
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">PNETLab / Wire</text>
      <text x="165" y="12" font-size="9" fill="#38bdf8" text-anchor="end">Net Lab &amp; Packets</text>
    </g>

    <!-- NPM Tooling -->
    <g transform="translate(14, 172)">
      <rect x="0" y="1" width="14" height="12" rx="2" fill="#cb3837" />
      <text x="7" y="10" font-size="7" font-weight="900" fill="#fff" text-anchor="middle">NPM</text>
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">NPM Tooling</text>
      <text x="165" y="12" font-size="9" fill="#cb3837" text-anchor="end">pixy-cli pkg</text>
    </g>

    <!-- OpenTelemetry -->
    <g transform="translate(14, 212)">
      <rect x="0" y="1" width="14" height="12" rx="2" fill="#f59e0b" />
      <text x="7" y="10" font-size="7" font-weight="900" fill="#fff" text-anchor="middle">OTel</text>
      <text x="22" y="12" font-size="11" font-weight="700" fill="#f1f5f9">OpenTelemetry</text>
      <text x="165" y="12" font-size="9" fill="#f59e0b" text-anchor="end">Telemetry SDK</text>
    </g>
  </g>
</svg>`;

fs.writeFileSync(path.join(__dirname, '../public/tech-matrix.svg'), svg);
console.log('Successfully updated public/tech-matrix.svg with synced GitHub arsenal!');
