const GH = 'https://github.com/ImamWahyudiz';

export const profile = {
  name: 'Imam Wahyudi',
  handle: '@ImamWahyudiz',
  role: 'Informatics student · open source contributor',
  tagline:
    'Informatics student at UIN Sunan Kalijaga. I send fixes to openSUSE, Kubernetes and OpenTelemetry, and build local-first tools.',
  location: 'Yogyakarta, Indonesia',
  photo: './semi-formal.jpeg',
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
      image: './projects/cherdocky-preview.png',
      alt: 'Cherdocky OCR benchmark charts',
      tags: ['OCR', 'Offline-first', 'Vue 3'],
      demo: 'https://imamwahyudiz.github.io/Cherdocky/'
    },
    {
      repo: 'modeldrift',
      title: 'ModelDrift',
      summary: 'Local-first data drift detection CLI. KS test, PSI and cosine distance, with CI exit codes.',
      image: './projects/modeldrift-architecture.svg',
      alt: 'ModelDrift architecture: baseline, drift engine and report stages',
      tags: ['SciPy', 'CLI', 'CI']
    },
    {
      repo: 'pnetlab-mcp-server',
      title: 'pnetlab-mcp-server',
      fork: true,
      summary: 'Fork of an MCP server that lets AI agents work with PNETLab network labs through its API.',
      image: './projects/pnetlab-mcp-architecture.svg',
      alt: 'pnetlab-mcp-server architecture: agent, MCP server and PNETLab API',
      tags: ['MCP', 'Networking']
    },
    {
      repo: 'HMIT-UINSUKA/HMPS-Platform',
      title: 'HMPS Platform',
      private: true,
      summary: 'Backend for a student organization platform at UIN Sunan Kalijaga. NestJS modular monolith on PostgreSQL with an outbox pattern.',
      image: './projects/hmps-dashboard.svg',
      alt: 'HMPS Platform admin dashboard',
      tags: ['NestJS', 'PostgreSQL', 'Docker']
    },
    {
      repo: 'IndahCodee/Bank-statement-converter',
      title: 'Bank Statement Converter',
      contributor: true,
      summary: 'Browser-based parser that turns Indonesian bank statements into Odoo bank statement format and an Excel audit sheet. I contributed the BCA, BSI and BRI parsers to the IndahCodee project.',
      image: './projects/bank-converter-workflow.svg',
      alt: 'Bank statement converter workflow from bank PDFs to Odoo and Excel outputs',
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
