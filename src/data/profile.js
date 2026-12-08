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
    openSUSE: { label: 'openSUSE', accent: '#00f2fe' },
    'kubernetes-sigs': { label: 'Kubernetes SIGs', accent: '#a855f7' },
    'open-telemetry': { label: 'OpenTelemetry', accent: '#38bdf8' },
    IndahCodee: { label: 'Collaboration', accent: '#10b981' }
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
      { label: 'Tests', value: '44' },
      { label: 'Evaluation report', value: 'SLES 16.1' }
    ],
    followUp: { repo: 'openSUSE/docbuild', number: 833 }
  },

  projects: [
    {
      repo: 'Cherdocky',
      title: 'Cherdocky',
      summary:
        'Client-side PDF and image redaction. OCR runs in the browser, so documents never leave the device.',
      image: './projects/cherdocky-preview.png',
      tags: ['TypeScript', 'Vue 3', 'WebAssembly'],
      demo: 'https://imamwahyudiz.github.io/Cherdocky/'
    },
    {
      repo: 'modeldrift',
      title: 'ModelDrift',
      summary:
        'Local-first data drift detection CLI. KS test, PSI and cosine distance, with CI exit codes.',
      image: './projects/modeldrift-architecture.svg',
      tags: ['Python', 'SciPy', 'CLI']
    },
    {
      repo: 'pixy',
      title: 'Pixy',
      summary: 'CLI for batch image compression and upscaling, published on npm as pixy-cli.',
      image: './projects/pixy-terminal.svg',
      tags: ['TypeScript', 'Node.js', 'npm'],
      demo: 'https://www.npmjs.com/package/pixy-cli'
    },
    {
      repo: 'ziswafierlite',
      title: 'ZISWAFier Lite',
      summary:
        'Offline-first classifier that maps charity bank transactions to a chart of accounts, no backend.',
      image: './projects/ziswafier-pipeline.svg',
      tags: ['JavaScript', 'PWA'],
      demo: 'https://ziswafierlite.vercel.app'
    }
  ],

  skills: [
    { group: 'Languages', items: ['Python', 'TypeScript', 'JavaScript', 'Go', 'C / C++', 'SQL'] },
    { group: 'Web', items: ['Vue 3', 'Vite', 'NestJS', 'WebAssembly', 'PostgreSQL'] },
    { group: 'Systems & tooling', items: ['Linux', 'Git', 'GitHub Actions', 'Docker', 'OpenTelemetry', 'MCP'] }
  ]
};
