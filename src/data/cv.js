const GH = 'https://github.com/ImamWahyudiz';

export const CV_META = {
  name: 'IMAM WAHYUDI',
  location: 'Yogyakarta, Indonesia',
  email: 'wahyupasangkayu178@gmail.com',
  github: { label: 'github.com/ImamWahyudiz', url: GH },
  linkedin: { label: 'linkedin.com/in/imamwahyudiz', url: 'https://www.linkedin.com/in/imamwahyudiz/' },
  portfolio: { label: 'Portfolio', url: './' },
};

export const CV_DOCS = {
  en: {
    lang: 'en',
    label: 'EN',
    pageTitle: 'CV — Imam Wahyudi',
    backLabel: 'Back',
    downloadLabel: 'Download PDF',
    pdfHref: './cv/Imam_Wahyudi_CV_EN.pdf',
    pdfFilename: 'Imam_Wahyudi_CV_EN.pdf',
    sections: {
      profile: 'PROFILE',
      openSource: 'OPEN SOURCE EXPERIENCE',
      projects: 'PROJECTS',
      organizations: 'ORGANIZATIONS',
      education: 'EDUCATION',
      skills: 'SKILLS',
    },
    profile:
      'Informatics student at UIN Sunan Kalijaga Yogyakarta, focused on building developer tools with Python and TypeScript. Active open source contributor since November 2026, with 9 merged pull requests, including in openSUSE and OpenTelemetry repositories. Currently looking for a remote Software Engineer internship, and open to other IT roles.',
    openSource: {
      heading: 'openSUSE, OpenTelemetry, Kubernetes SIGs',
      period: 'Nov 2026 – Present',
      bullets: [
        [
          { b: 'openSUSE docbuild:' },
          ' added a config option for the Markdown output path, with validation and tests (',
          { label: '#833', url: 'https://github.com/openSUSE/docbuild/pull/833' },
          ').',
        ],
        [
          { b: 'OpenTelemetry Python:' },
          ' fixed Gauge metrics that had no start time (',
          { label: '#5852', url: 'https://github.com/open-telemetry/opentelemetry-python/pull/5852' },
          '), plus two smaller metrics bugs (',
          { label: '#5893', url: 'https://github.com/open-telemetry/opentelemetry-python/pull/5893' },
          ', ',
          { label: '#5895', url: 'https://github.com/open-telemetry/opentelemetry-python/pull/5895' },
          ').',
        ],
        [
          { b: 'Kueue (Go):' },
          ' fixed a controller bug that missed Spark executor pods, with a regression test (',
          { label: '#18449', url: 'https://github.com/kubernetes-sigs/kueue/pull/18449' },
          ').',
        ],
      ],
    },
    projects: [
      {
        name: 'docbuild-llms-eval',
        url: `${GH}/docbuild-llms-eval`,
        stack: 'Python, MCP',
        period: 'Dec 2026',
        bullets: [
          [
            'A tool that checks whether docbuild’s output is complete and easy for AI agents to read. Built during openSUSE Hack Week, with two issues found and reported (',
            { label: '#856', url: 'https://github.com/openSUSE/docbuild/issues/856' },
            ', ',
            { label: '#857', url: 'https://github.com/openSUSE/docbuild/issues/857' },
            ').',
          ],
        ],
      },
      {
        name: 'Pixy',
        url: `${GH}/pixy`,
        stack: 'TypeScript, MCP',
        period: 'Sep 2026 – Present',
        bullets: [['A CLI with 38 tools for images, diagrams, documents and data, published on npm.']],
      },
      {
        name: 'Cherdocky',
        url: `${GH}/Cherdocky`,
        stack: 'Vue, OCR',
        period: 'Aug – Sep 2026',
        bullets: [['A web app that redacts personal data in PDFs and images. Runs in the browser, so nothing gets uploaded.']],
      },
    ],
    organizations: [
      {
        name: 'HMPS Informatics, UIN Sunan Kalijaga',
        meta: '2 years',
        bullets: [
          ['Public relations coordinator in the second year.'],
          [
            'Built the ',
            { label: 'INFONIC 2026', url: `${GH}/INFONIC_2026` },
            ' orientation website and the GitHub repo used for 100+ student assignments.',
          ],
        ],
      },
      {
        name: 'SCIT Study Club and KSL (Linux Study Group)',
        meta: 'Member',
        bullets: [],
      },
    ],
    education: {
      title: 'Informatics, UIN Sunan Kalijaga',
      period: '2024 – 2028 (expected)',
      detail: 'Coursework: Web Security, Cloud Computing, Distributed Systems',
    },
    skills: [
      { label: 'Programming', value: 'Python, TypeScript, Vue, Go (basic)' },
      { label: 'Tools', value: 'MCP, pytest, GitHub Actions, Linux, Git' },
      { label: 'Languages', value: 'Indonesian (native), English (intermediate)' },
    ],
  },

  id: {
    lang: 'id',
    label: 'ID',
    pageTitle: 'CV — Imam Wahyudi',
    backLabel: 'Kembali',
    downloadLabel: 'Unduh PDF',
    pdfHref: './cv/Imam_Wahyudi_CV_ID.pdf',
    pdfFilename: 'Imam_Wahyudi_CV_ID.pdf',
    sections: {
      profile: 'PROFIL',
      openSource: 'PENGALAMAN OPEN SOURCE',
      projects: 'PROJECTS',
      organizations: 'ORGANISASI',
      education: 'PENDIDIKAN',
      skills: 'SKILLS',
    },
    profile:
      'Mahasiswa Informatika UIN Sunan Kalijaga Yogyakarta dengan fokus pengembangan developer tools berbasis Python dan TypeScript. Aktif berkontribusi di proyek open source sejak November 2026 dengan total 9 pull request yang telah di-merge, termasuk di repositori openSUSE dan OpenTelemetry. Saat ini mencari kesempatan magang remote sebagai Software Engineer, serta terbuka untuk peran IT lainnya.',
    openSource: {
      heading: 'openSUSE, OpenTelemetry, Kubernetes SIGs',
      period: 'Nov 2026 – Sekarang',
      bullets: [
        [
          { b: 'openSUSE docbuild:' },
          ' menambahkan config untuk output path file Markdown, lengkap dengan validasi dan unit test (',
          { label: '#833', url: 'https://github.com/openSUSE/docbuild/pull/833' },
          ').',
        ],
        [
          { b: 'OpenTelemetry Python:' },
          ' memperbaiki Gauge metrics yang tidak punya start time (',
          { label: '#5852', url: 'https://github.com/open-telemetry/opentelemetry-python/pull/5852' },
          '), plus dua bug metrics yang lebih kecil (',
          { label: '#5893', url: 'https://github.com/open-telemetry/opentelemetry-python/pull/5893' },
          ', ',
          { label: '#5895', url: 'https://github.com/open-telemetry/opentelemetry-python/pull/5895' },
          ').',
        ],
        [
          { b: 'Kueue (Go):' },
          ' memperbaiki bug controller yang melewatkan Spark executor pods, plus regression test (',
          { label: '#18449', url: 'https://github.com/kubernetes-sigs/kueue/pull/18449' },
          ').',
        ],
      ],
    },
    projects: [
      {
        name: 'docbuild-llms-eval',
        url: `${GH}/docbuild-llms-eval`,
        stack: 'Python, MCP',
        period: 'Des 2026',
        bullets: [
          [
            'Tool untuk mengecek apakah output docbuild sudah lengkap dan mudah dibaca AI agent. Dibuat saat openSUSE Hack Week, dengan dua issue yang ditemukan dan dilaporkan (',
            { label: '#856', url: 'https://github.com/openSUSE/docbuild/issues/856' },
            ', ',
            { label: '#857', url: 'https://github.com/openSUSE/docbuild/issues/857' },
            ').',
          ],
        ],
      },
      {
        name: 'Pixy',
        url: `${GH}/pixy`,
        stack: 'TypeScript, MCP',
        period: 'Sep 2026 – Sekarang',
        bullets: [['CLI dengan 38 tools untuk gambar, diagram, dokumen, dan data. Sudah rilis di npm.']],
      },
      {
        name: 'Cherdocky',
        url: `${GH}/Cherdocky`,
        stack: 'Vue, OCR',
        period: 'Agu – Sep 2026',
        bullets: [['Web app untuk menyensor data pribadi di PDF dan gambar. Semuanya jalan di browser, tanpa upload file.']],
      },
    ],
    organizations: [
      {
        name: 'HMPS Informatika, UIN Sunan Kalijaga',
        meta: '2 tahun',
        bullets: [
          ['Koordinator Humas di tahun kedua.'],
          [
            'Membuat website orientasi ',
            { label: 'INFONIC 2026', url: `${GH}/INFONIC_2026` },
            ' dan repo GitHub untuk 100+ tugas mahasiswa baru.',
          ],
        ],
      },
      {
        name: 'SCIT Study Club dan Kelompok Studi Linux (KSL)',
        meta: 'Anggota',
        bullets: [],
      },
    ],
    education: {
      title: 'Informatika, UIN Sunan Kalijaga',
      period: '2024 – 2028 (perkiraan)',
      detail: 'Mata kuliah: Web Security, Cloud Computing, Distributed Systems',
    },
    skills: [
      { label: 'Programming', value: 'Python, TypeScript, Vue, Go (basic)' },
      { label: 'Tools', value: 'MCP, pytest, GitHub Actions, Linux, Git' },
      { label: 'Bahasa', value: 'Indonesia (native), Inggris (intermediate)' },
    ],
  },
};

export function resolveCvLang(search) {
  const params = new URLSearchParams(search || '');
  const raw = (params.get('lang') || '').toLowerCase();
  return raw === 'id' ? 'id' : 'en';
}
