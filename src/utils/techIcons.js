export function getTechVectorIcon(name, size = "w-6 h-6") {
  const key = name.toLowerCase();

  if (key.includes('python')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none">
        <path d="M11.9 2C6.5 2 6.8 4.3 6.8 4.3l.01 2.4h5.2V7.5H5.1S2 7.1 2 12.4c0 5.4 2.7 5.2 2.7 5.2h1.6V15.3s-.1-2.7 2.7-2.7h5.1s2.6.1 2.6-2.5V4.6S17.3 2 11.9 2zm-2.7 1.6c.5 0 .9.4.9.9s-.4.9-.9.9-.9-.4-.9-.9.4-.9.9-.9z" fill="#38bdf8" />
        <path d="M12.1 22c5.4 0 5.1-2.3 5.1-2.3l-.01-2.4H12v-.8h6.9s3.1.4 3.1-4.9c0-5.4-2.7-5.2-2.7-5.2h-1.6v2.3s.1 2.7-2.7 2.7H9.9s-2.6-.1-2.6 2.5v4.8s-.6 2.6 4.8 2.6zm2.7-1.6c-.5 0-.9-.4-.9-.9s.4-.9.9-.9.9.4.9.9-.4.9-.9.9z" fill="#fde047" />
      </svg>
    `;
  }

  if (key.includes('typescript') || key === 'ts') {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#3178c6" />
        <text x="12" y="17" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="900" fill="#ffffff" text-anchor="middle">TS</text>
      </svg>
    `;
  }

  if (key.includes('javascript') || key === 'js') {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#f7df1e" />
        <text x="12" y="17" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="900" fill="#000000" text-anchor="middle">JS</text>
      </svg>
    `;
  }

  if (key.includes('vue')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none">
        <path d="M2 3h4l6 10.5L18 3h4L12 21 2 3z" fill="#42b883" />
        <path d="M6.5 3h3.5L12 7l2-4h3.5L12 13 6.5 3z" fill="#35495e" />
      </svg>
    `;
  }

  if (key.includes('webassembly') || key.includes('wasm')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#654ff0" />
        <text x="12" y="16" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="900" fill="#ffffff" text-anchor="middle">WASM</text>
      </svg>
    `;
  }

  if (key.includes('mcp') || key.includes('fastmcp')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#00f2fe" stroke-width="1.8">
        <path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        <circle cx="6" cy="18" r="2" fill="#00f2fe" stroke="none" />
      </svg>
    `;
  }

  if (key.includes('node')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="#22c55e">
        <path d="M12 2l10 5.8v11.6L12 22 2 19.4V7.8L12 2z" />
      </svg>
    `;
  }

  if (key.includes('tailwind')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="#38bdf8">
        <path d="M12 6c-3.3 0-5.5 1.7-6.6 5 1.1-1.6 2.5-2.2 4.1-1.7 1 0.3 1.7 1 2.5 1.8 1.3 1.3 2.8 2.9 6 2.9 3.3 0 5.5-1.7 6.6-5-1.1 1.6-2.5 2.2-4.1 1.7-1-.3-1.7-1-2.5-1.8-1.3-1.3-2.8-2.9-6-2.9zm-6 6c-3.3 0-5.5 1.7-6.6 5 1.1-1.6 2.5-2.2 4.1-1.7 1 .3 1.7 1 2.5 1.8 1.3 1.3 2.8 2.9 6 2.9 3.3 0 5.5-1.7 6.6-5-1.1 1.6-2.5 2.2-4.1 1.7-1-.3-1.7-1-2.5-1.8-1.3-1.3-2.8-2.9-6-2.9z" />
      </svg>
    `;
  }

  if (key.includes('c++') || key.includes('cpp') || key === 'c / c++' || key.includes('c /')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#00599c" />
        <text x="12" y="16" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="900" fill="#ffffff" text-anchor="middle">C/C++</text>
      </svg>
    `;
  }

  if (key.includes('java')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="4" fill="#ea580c" />
        <text x="12" y="16" font-family="'JetBrains Mono', monospace" font-size="10" font-weight="900" fill="#ffffff" text-anchor="middle">JAVA</text>
      </svg>
    `;
  }

  if (key.includes('sql') || key.includes('postgres') || key.includes('bash')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 7c0-1.657 3.582-3 8-3s8 1.343 8 3m-16 0c0 1.657 3.582 3 8 3s8-1.343 8-3m-16 0v10c0 1.657 3.582 3 8 3s8-1.343 8-3V7m0 5c0 1.657-3.582 3-8 3s-8-1.343-8-3" />
      </svg>
    `;
  }

  if (key.includes('esp32') || key.includes('hardware') || key.includes('embedded')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
        <rect x="5" y="5" width="14" height="14" rx="2" fill="#064e3b" />
        <line x1="2" y1="9" x2="5" y2="9" />
        <line x1="2" y1="15" x2="5" y2="15" />
        <line x1="19" y1="9" x2="22" y2="9" />
        <line x1="19" y1="15" x2="22" y2="15" />
        <line x1="9" y1="2" x2="9" y2="5" />
        <line x1="15" y1="2" x2="15" y2="5" />
        <line x1="9" y1="19" x2="9" y2="22" />
        <line x1="15" y1="19" x2="15" y2="22" />
        <circle cx="12" cy="12" r="2" fill="#10b981" />
      </svg>
    `;
  }

  if (key.includes('parallel') || key.includes('openmp')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16M8 3v18M16 3v18" />
      </svg>
    `;
  }

  if (key.includes('drift') || key.includes('ml') || key.includes('model')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M7 12l3-3 3 3 4-4M3 21h18M5 21V5a2 2 0 012-2h10a2 2 0 012 2v16" />
      </svg>
    `;
  }

  if (key.includes('transformer') || key.includes('nlp')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#ec4899" stroke-width="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v4m0 12v4M2 12h4m12 0h4m-3.5-6.5l-2.8 2.8m-7.4 7.4l-2.8 2.8m13 0l-2.8-2.8m-7.4-7.4l-2.8-2.8" />
      </svg>
    `;
  }

  if (key.includes('git')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="#f05032">
        <path d="M21.6 10.9L13.1 2.4c-.5-.5-1.4-.5-2 0L9 4.5l2.5 2.5c.6-.2 1.3 0 1.7.5.5.5.6 1.2.4 1.8l2.4 2.4c.6-.2 1.3 0 1.8.4.7.7.7 1.9 0 2.6-.7.7-1.9.7-2.6 0-.5-.5-.6-1.3-.3-1.9l-2.3-2.3v5.5c.2.2.3.4.3.7 0 .8-.7 1.5-1.5 1.5s-1.5-.7-1.5-1.5c0-.6.4-1.2.9-1.4V9c-.6-.2-.9-.8-.9-1.4 0-.6.3-1.1.8-1.4L8.7 3.7 2.4 10c-.5.5-.5 1.4 0 2l8.5 8.5c.5.5 1.4.5 2 0l8.7-8.7c.5-.5.5-1.4 0-1.9z" />
      </svg>
    `;
  }

  if (key.includes('linux')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#facc15" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    `;
  }

  if (key.includes('network') || key.includes('pnetlab') || key.includes('wireshark')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2">
        <circle cx="12" cy="5" r="3" />
        <circle cx="5" cy="19" r="3" />
        <circle cx="19" cy="19" r="3" />
        <path d="M12 8v4m-5 4l3-2m7 0l-3-2" />
      </svg>
    `;
  }

  if (key.includes('telemetry') || key.includes('otel') || key.includes('opentelemetry')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    `;
  }

  if (key.includes('vite')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none">
        <path d="M19.8 4.3L12.5 21a.7.7 0 01-1.3 0L3.9 4.3a.7.7 0 01.9-.9l7.2 2.2 7-2.2a.7.7 0 01.8.9z" fill="#bd34fe" />
        <path d="M14.6 3.5L9.8 14.8l2.5-4.5 4.3-.8-2 6.5 4-8.8-4-3.7z" fill="#ffea83" />
      </svg>
    `;
  }

  if (key.includes('canvas')) {
    return `
      <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    `;
  }

  // Fallback Modern Chip Icon
  return `
    <svg class="${size}" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M9 9h6v6H9z" />
      <path d="M9 3v3m6-3v3M9 18v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3" />
    </svg>
  `;
}
