export const profileData = {
  name: "Imam Wahyudi",
  handle: "@ImamWahyudiz",
  username: "ImamWahyudiz",
  role: "Informatics Student & Systems Developer",
  location: "Indonesia",
  availability: "Open to Collaborate & Systems Engineering",
  bio: "Informatics student at UIN Sunan Kalijaga building Client-Side & Offline-First Web Architecture, Local-First ML Systems, FastMCP Agent Tooling, and Upstream Open Source (Kubernetes, OpenTelemetry, openSUSE).",
  avatar: "./semi-formal.jpeg",
  avatarAlt: "./foto-formal.jpeg",

  typingLines: [
    "Client-Side & Offline-First Architect",
    "Open Source Contributor (Kubernetes, OTel, openSUSE)",
    "FastMCP & AI Agent Protocol Developer",
    "Local-First ML & Statistical Systems (ModelDrift)",
    "Low-Level Parallel Computing (C / OpenMP) & Embedded",
  ],

  socials: {
    github: "https://github.com/ImamWahyudiz",
    linkedin: "https://www.linkedin.com/in/imam-wahyudi-981b50300/",
    instagram: "https://www.instagram.com/apachersa/",
    email: "wahyupasangkayu178@gmail.com"
  },

  // Open Source Contributions in upstream projects (Kubernetes, OpenTelemetry, openSUSE, DeepEval, Overleaf)
  openSourceContributions: [
    {
      org: "kubernetes-sigs",
      repo: "kueue",
      title: "fix(sparkapplication): watch executor pods when ElasticJobsViaWorkloadSlices enabled",
      prUrl: "https://github.com/kubernetes-sigs/kueue/pull/18449",
      status: "OPEN // UNDER REVIEW",
      tag: "Kubernetes / Go"
    },
    {
      org: "open-telemetry",
      repo: "opentelemetry-python",
      title: "fix(metrics): add explicit bucket boundaries advisory to duration histograms",
      prUrl: "https://github.com/open-telemetry/opentelemetry-python/pull/5895",
      status: "OPEN // REVIEW",
      tag: "Observability / Python"
    },
    {
      org: "openSUSE",
      repo: "docbuild",
      title: "feat(cli): group check files deliverables by repository and branch",
      prUrl: "https://github.com/openSUSE/docbuild/pull/741",
      status: "MERGED // UPSTREAM",
      tag: "openSUSE / Python"
    },
    {
      org: "openSUSE",
      repo: "mcp-bugzilla",
      title: "fix: set new flag parameter when updating flag by name",
      prUrl: "https://github.com/openSUSE/mcp-bugzilla/pull/165",
      status: "OPEN // MCP SERVER",
      tag: "FastMCP / Python"
    },
    {
      org: "confident-ai",
      repo: "deepeval",
      title: "fix(cache): include JsonCorrectnessMetric expected_schema in metric cache key",
      prUrl: "https://github.com/confident-ai/deepeval/pull/3582",
      status: "OPEN // LLM EVAL",
      tag: "AI Agents / Python"
    },
    {
      org: "overleaf",
      repo: "overleaf",
      title: "feat(file-tree): add 'Copy path' option to file tree item menu",
      prUrl: "https://github.com/overleaf/overleaf/pull/1530",
      status: "OPEN // WEB PLATFORM",
      tag: "TypeScript / Frontend"
    }
  ],

  // Realistic Tech Stack synchronized with real GitHub repositories and contributions
  techStack: [
    // 1. Core Languages
    { name: "JavaScript", category: "languages", level: "ESNext // Client-Side & Node.js Architecture", icon: "js" },
    { name: "TypeScript", category: "languages", level: "Strict Typing, CLI Tools & NestJS Services", icon: "ts" },
    { name: "Python", category: "languages", level: "FastMCP, SciPy Drift Detection & ML Pipelines", icon: "python" },
    { name: "C / C++", category: "languages", level: "Low-Level Parallel Computing (OpenMP) & Embedded Firmware", icon: "cpp" },
    { name: "Java", category: "languages", level: "Data Structures, Algorithms & OOP Foundations", icon: "java" },
    { name: "SQL & Shell", category: "languages", level: "PostgreSQL Schema Invariants, Bash & POSIX Scripts", icon: "bash" },

    // 2. Web & Client Architecture
    { name: "Vue.js", category: "web", level: "Vue 3 Composition API & Reactive Client UI", icon: "vue" },
    { name: "WebAssembly", category: "web", level: "In-Browser Tesseract OCR & MediaPipe AI Engines", icon: "wasm" },
    { name: "Tailwind CSS", category: "web", level: "Refined Obsidian Dark UI & Responsive Layouts", icon: "tailwind" },
    { name: "Vite", category: "web", level: "Modern Modular Bundler & Static Asset Pipeline", icon: "vite" },
    { name: "HTML5 Canvas", category: "web", level: "Pixel Rasterization & Flat PDF Text Scrubbing", icon: "canvas" },

    // 3. Systems, AI & Data Engineering
    { name: "FastMCP / Agent Tooling", category: "systems-ai", level: "31-Tool Model Context Protocol Server for Network Labs", icon: "mcp" },
    { name: "Local-First ML", category: "systems-ai", level: "Kolmogorov-Smirnov, PSI & Cosine Embedding Drift", icon: "ml" },
    { name: "Transformers / NLP", category: "systems-ai", level: "IndoBERT, XLM-RoBERTa & HPC SLURM Training", icon: "transformers" },
    { name: "Parallel Computing", category: "systems-ai", level: "OpenMP Multi-Core Threading & OpenMPI Clustering", icon: "openmp" },
    { name: "Embedded Firmware", category: "systems-ai", level: "ESP32 (C++/Arduino) & Pico W (MicroPython) IoT", icon: "esp32" },

    // 4. DevOps, Networking & Toolchain
    { name: "Linux CLI", category: "tools", level: "POSIX Shell, Sysadmin & Server Environments", icon: "linux" },
    { name: "Git / GitHub Actions", category: "tools", level: "Automated CI/CD Workflows & GitHub Pages Deployment", icon: "git" },
    { name: "PNETLab & Wireshark", category: "tools", level: "Network Lab Topology Emulation & Packet Telemetry", icon: "network" },
    { name: "Node.js & NPM Tooling", category: "tools", level: "Published Global CLI Packages (pixy-cli)", icon: "node" },
    { name: "OpenTelemetry", category: "tools", level: "Distributed Tracing, Metrics SDK & Histogram Telemetry", icon: "otel" }
  ],

  // Real Projects synchronized with GitHub Repositories (Clean, high-craft, no screenshot banners)
  projects: [
    {
      title: "Cherdocky",
      repoName: "Cherdocky",
      category: "web",
      categoryLabel: "WEB APP // CLIENT WASM",
      badge: "CLIENT-SIDE WASM",
      description: "100% client-side secure document processing web app with automated PII redaction and face masking using WebAssembly (Tesseract.js & Google MediaPipe BlazeFace) with flat rasterization to permanently eliminate text-layer forensic leaks in local memory.",
      tags: ["Vue 3", "WebAssembly", "Tesseract.js", "MediaPipe", "Flat PDF", "Zero-Knowledge"],
      stars: 0,
      forks: 0,
      link: "https://github.com/ImamWahyudiz/Cherdocky",
      demo: "https://imamwahyudiz.github.io/Cherdocky/"
    },
    {
      title: "HMPS Platform & Backend Core",
      repoName: "HMPS-Platform",
      category: "web",
      categoryLabel: "ENTERPRISE // NESTJS & POSTGRES",
      badge: "ENTERPRISE CORE",
      description: "Lead backend architecture for organizational management platform at UIN Sunan Kalijaga. Features NestJS modular monolith, strict PostgreSQL schema invariants, transactional row-level locks (SELECT ... FOR UPDATE), Outbox pattern, and 51 automated tests.",
      tags: ["NestJS", "TypeScript", "PostgreSQL", "Outbox Pattern", "OpenAPI", "Docker"],
      stars: 0,
      forks: 0,
      link: "https://github.com/HMIT-UINSUKA/HMPS-Platform",
      demo: "https://github.com/HMIT-UINSUKA/HMPS-Platform"
    },
    {
      title: "PNETLab MCP Server",
      repoName: "pnetlab-mcp-server",
      category: "systems-ai",
      categoryLabel: "AGENT TOOLING // FORK & ENHANCED",
      badge: "FORK & ENHANCED",
      isFork: true,
      description: "Fork of eveng-mcp-server re-engineered for PNETLab's session-bound API. Exposes 31 FastMCP tools for AI agent lab orchestration, automated topologies, startup-config injection, and Guacamole WebSocket terminal consoles.",
      tags: ["Python", "FastMCP", "Fork / Enhanced", "WebSockets", "PNETLab", "Network Automation"],
      stars: 0,
      forks: 0,
      link: "https://github.com/ImamWahyudiz/pnetlab-mcp-server",
      demo: "https://github.com/ImamWahyudiz/pnetlab-mcp-server"
    },
    {
      title: "ModelDrift Engine",
      repoName: "modeldrift",
      category: "systems-ai",
      categoryLabel: "CLI // ML DRIFT ENGINE",
      badge: "LOCAL ML STATS",
      description: "Local-first ML data drift detection engine and CLI with zero cloud dependencies. Computes 2-sample Kolmogorov-Smirnov tests, Population Stability Index (PSI), and Cosine Distance on vector embeddings with CI/CD exit gates.",
      tags: ["Python", "Pydantic V2", "SciPy", "Statistical Tests", "CLI Tool", "CI/CD Gate"],
      stars: 0,
      forks: 0,
      link: "https://github.com/ImamWahyudiz/modeldrift",
      demo: "https://github.com/ImamWahyudiz/modeldrift"
    },
    {
      title: "Bank Statement Converter",
      repoName: "Bank-statement-converter",
      category: "web",
      categoryLabel: "FINTECH // CLIENT PARSER",
      badge: "CLIENT PARSER",
      description: "Zero-knowledge client-side parser for Indonesian bank statements (Mandiri, BCA, BRI, BSI). Extracts spatial PDF text coordinates (X, Y) into standard Odoo Accounting format and Excel audit sheets entirely within browser RAM.",
      tags: ["JavaScript", "PDF.js", "SheetJS", "Odoo Accounting", "Zero-Knowledge"],
      stars: 1,
      forks: 0,
      link: "https://github.com/ImamWahyudiz/Bank-statement-converter",
      demo: "https://github.com/ImamWahyudiz/Bank-statement-converter"
    },
    {
      title: "Pixy Image Tool",
      repoName: "pixy",
      category: "tools",
      categoryLabel: "NPM PACKAGE // AI VISION",
      badge: "PUBLISHED NPM",
      description: "Published global CLI and interactive wizard on NPM (`pixy-cli`) for batch image compression and AI super-resolution using Lanczos3 resampling via Sharp and Real-ESRGAN Vulkan ncnn deep learning models.",
      tags: ["TypeScript", "Node.js", "Sharp", "Real-ESRGAN", "Vulkan", "NPM Package"],
      stars: 0,
      forks: 0,
      link: "https://github.com/ImamWahyudiz/pixy",
      demo: "https://www.npmjs.com/package/pixy-cli"
    },
    {
      title: "ZISWAFier Lite",
      repoName: "ziswafierlite",
      category: "web",
      categoryLabel: "FINTECH // 5-LAYER PIPELINE",
      badge: "DETERMINISTIC PIPELINE",
      description: "Deterministic client-side classification engine for Islamic charity transactions. Evaluates mutasi accounts into standard Chart of Accounts (COA) with zero backend requirement.",
      tags: ["JavaScript", "Regex Engine", "Deterministic Pipeline", "PWA", "Offline-First"],
      stars: 1,
      forks: 0,
      link: "https://github.com/ImamWahyudiz/ziswafierlite",
      demo: "https://ziswafierlite.vercel.app"
    },
    {
      title: "Donation Accounting Classification",
      repoName: "donation-accounting-classification",
      category: "systems-ai",
      categoryLabel: "RESEARCH // TRANSFORMERS",
      badge: "HPC RESEARCH",
      description: "Reproducible ML/NLP research repo evaluating IndoBERT, XLM-RoBERTa, and multimodal feature fusion (narrative + amount + calendar) on transaction classification across HPC SLURM clusters.",
      tags: ["Python", "PyTorch", "IndoBERT", "XLM-RoBERTa", "HPC SLURM", "Research"],
      stars: 0,
      forks: 0,
      link: "https://github.com/ImamWahyudiz/donation-accounting-classification",
      demo: "https://github.com/ImamWahyudiz/donation-accounting-classification"
    },
    {
      title: "Box Security System",
      repoName: "Box-Security-System",
      category: "iot",
      categoryLabel: "IOT // EMBEDDED TELEMETRY",
      badge: "EMBEDDED HARDWARE",
      description: "Smart storage security monitoring system supporting ESP32 (C++/Arduino) and Raspberry Pi Pico W (MicroPython), with Telegram bot remote arm/disarm, tamper detection, and low-power sleep modes.",
      tags: ["ESP32", "Raspberry Pi Pico", "C++", "MicroPython", "Telegram Bot API"],
      stars: 0,
      forks: 0,
      link: "https://github.com/ImamWahyudiz/Box-Security-System",
      demo: "https://github.com/ImamWahyudiz/Box-Security-System"
    }
  ],

  timeline: [
    {
      year: "2026",
      title: "Upstream Open Source & FastMCP Protocols",
      subtitle: "PHASE 03 // SYSTEMS ARCHITECTURE",
      description: "Contributing to Kubernetes Kueue, OpenTelemetry Python, and openSUSE. Engineered PNETLab FastMCP server with 31 tools for LLM agent control, architected client-side WASM zero-leak redaction (Cherdocky), published pixy-cli on NPM, and built the ModelDrift statistical engine.",
      tags: ["Kubernetes", "OpenTelemetry", "openSUSE", "FastMCP", "WebAssembly", "Vue 3", "NPM Tooling"]
    },
    {
      year: "2025 - 2026",
      title: "Enterprise Platform Lead & HPC ML Research",
      subtitle: "PHASE 02 // NESTJS & DISTRIBUTED SYSTEMS",
      description: "Architected HMIT HMPS Platform backend (NestJS, PostgreSQL, Outbox pattern). Co-authored donation accounting ML research using IndoBERT on HPC SLURM clusters; implemented dual-platform ESP32 & Pico W IoT system; benchmarked OpenMP/OpenMPI distributed clustering in C.",
      tags: ["NestJS", "PostgreSQL", "IndoBERT", "ESP32", "OpenMP", "OpenMPI", "SLURM"]
    },
    {
      year: "2024 - 2025",
      title: "Foundations in Informatics & Systems Engineering",
      subtitle: "PHASE 01 // UIN SUNAN KALIJAGA",
      description: "Rigorous coursework and core systems engineering in computer architecture, object-oriented design, data structures, discrete mathematics, and low-level C programming at UIN Sunan Kalijaga Yogyakarta.",
      tags: ["Computer Science", "Data Structures", "C Programming", "Linux CLI"]
    }
  ],

  terminalHelp: [
    { cmd: "help", desc: "List all executable cyber terminal commands" },
    { cmd: "about", desc: "Display core developer profile & status" },
    { cmd: "skills", desc: "List verified programming languages & tech stacks" },
    { cmd: "projects", desc: "View real GitHub repositories & descriptions" },
    { cmd: "contribs", desc: "Show upstream open source contributions (Kubernetes, OTel, SUSE)" },
    { cmd: "stats", desc: "Inspect live GitHub activity & telemetry" },
    { cmd: "timeline", desc: "Read chronological development journey" },
    { cmd: "contact", desc: "Direct channels: GitHub, LinkedIn, Email" },
    { cmd: "sound", desc: "Toggle cyber acoustic sound feedback" },
    { cmd: "flip", desc: "Toggle between semi-formal and formal profile portraits" },
    { cmd: "clear", desc: "Flush terminal display output buffer" }
  ]
};
