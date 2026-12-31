const GH = 'https://github.com/ImamWahyudiz';

export const profile = {
  name: 'Imam Wahyudi',
  handle: '@ImamWahyudiz',
  role: 'Informatics student',
  occupation: 'Informatics student',
  // The billboard's two-part line: the second half is the accent.
  tagline: ['Learning by doing,', 'Perfect through collaboration.'],
  location: 'Yogyakarta, Indonesia',
  photo: './billboard-photo.webp',
  socials: {
    github: 'https://github.com/ImamWahyudiz',
    linkedin: 'https://www.linkedin.com/in/imam-wahyudi-981b50300/',
    email: 'wahyupasangkayu178@gmail.com'
  },

  orgMeta: {
    openSUSE: { label: 'openSUSE' },
    'kubernetes-sigs': { label: 'Kubernetes SIGs' },
    'open-telemetry': { label: 'OpenTelemetry' },
    IndahCodee: { label: 'IndahCodee' }
  },

  hackweek: {
    title: 'AI readiness eval and MCP testbed for docbuild llms.txt',
    url: 'https://hackweek.opensuse.org/26/projects/ai-readiness-eval-and-mcp-testbed-for-docbuild-llms-dot-txt',
    repo: `${GH}/docbuild-llms-eval`,
    blog: 'https://dev.to/imamwahyudiz/my-ai-agent-scored-100-the-docs-still-got-an-f-28o0',
    summary:
      'Checks whether the Markdown and llms.txt that docbuild generates from SUSE documentation are ready for AI agents, and ships an MCP server to test it. Scoped through discussion with a docbuild maintainer.',
    layers: [
      { name: 'llms.txt and silent-loss auditor', detail: 'Checks llms.txt structure, links, token savings and content lost in HTML-to-Markdown conversion.' },
      { name: 'FastMCP server', detail: 'docbuild-llms-mcp: a read-only MCP server over the generated llms.txt and Markdown files.' },
      { name: 'Navigation benchmark', detail: 'Tests whether an agent finds the right page in two hops or fewer, and renders an HTML scorecard.' }
    ],
    facts: [
      { label: 'tests', value: '44' },
      { label: 'report', value: 'SLES 16.1' }
    ],
    // The project builds on epic #800 and led to upstream PR #833.
    upstream: {
      epic: { repo: 'openSUSE/docbuild', number: 800, title: 'LLMS Markdown Requirements' },
      pr: { repo: 'openSUSE/docbuild', number: 833 }
    }
  },

  projects: [
    {
      repo: 'Cherdocky',
      featured: true,
      title: 'Cherdocky',
      summary: 'Client-side PDF and image redaction. OCR runs in the browser, so documents never leave the device.',
      tags: ['OCR', 'Offline-first', 'Vue 3'],
      demo: 'https://imamwahyudiz.github.io/Cherdocky/'
    },
    {
      repo: 'ziswafierlite',
      title: 'ZISWAFier Lite',
      summary: 'Client-side ZISWAF bank-statement classifier and reconciliation demo. Runs a 5-layer hybrid classification pipeline in the browser and exports SIAK-ready Excel/CSV journals with zero backend.',
      tags: ['JavaScript', 'Client-side', 'PWA'],
      demo: 'https://ziswafierlite.vercel.app'
    },
    {
      repo: 'INFONIC_2026',
      title: 'INFONIC 2026',
      summary: 'Orientation web page, learning modules, and hands-on Git & GitHub workflow repository for incoming Informatics freshmen at UIN Sunan Kalijaga, practicing real Fork and Pull Request reviews.',
      tags: ['Vite', 'Git & GitHub', 'Education'],
      demo: 'https://imamwahyudiz.github.io/INFONIC_2026/'
    },
    {
      repo: 'pixy',
      title: 'Pixy',
      summary: 'Agent-native, offline-first local developer CLI and progressive MCP server with 38 built-in tools for images, SVG, diagrams, documents, and data.',
      tags: ['TypeScript', 'CLI', 'MCP']
    },
    {
      repo: 'pnetlab-mcp-server',
      title: 'pnetlab-mcp-server',
      fork: true,
      summary: 'Fork of an MCP server that lets AI agents work with PNETLab network labs through its API.',
      tags: ['MCP', 'Networking']
    },
    {
      repo: 'HMIT-UINSUKA/HMPS-Platform',
      title: 'HMPS Platform',
      private: true,
      summary: 'Backend for a student organization platform at UIN Sunan Kalijaga. NestJS modular monolith on PostgreSQL with an outbox pattern.',
      tags: ['NestJS', 'PostgreSQL', 'Docker']
    },
    {
      repo: 'IndahCodee/Bank-statement-converter',
      title: 'Bank Statement Converter',
      contributor: true,
      summary: 'Browser-based parser that turns Indonesian bank statements into Odoo bank statement format and an Excel audit sheet. I contributed the BCA, BSI and BRI parsers to the IndahCodee project.',
      tags: ['JavaScript', 'Client-side', 'Odoo']
    }
  ],

  skills: [
    { group: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Go', 'C / C++', 'SQL'] },
    { group: 'Web', items: ['Vue 3', 'Vite', 'NestJS', 'PostgreSQL', 'WebAssembly'] },
    { group: 'Systems & AI tooling', items: ['Linux', 'Git', 'MCP', 'FastMCP', 'LLM evaluation'] },
    { group: 'Infra & observability', items: ['Docker', 'Kubernetes', 'GitHub Actions', 'OpenTelemetry'] },
    { group: 'Networking & security', items: ['Wireshark', 'PNETLab', 'Network labs', 'PII redaction'] }
  ]
};
