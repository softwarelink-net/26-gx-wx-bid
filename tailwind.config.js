/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        wx: {
          deep: '#0c4a6e',
          navy: '#0a2540',
          sky: '#0369a1',
          radar: '#0d9488',
          cyan: '#22d3ee',
          glow: '#38bdf8',
          alert: '#f59e0b',
          danger: '#ef4444',
          panel: '#0f2744',
        },
      },
      fontFamily: {
        display: ['"Noto Sans SC"', '"Source Han Sans SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        panel: '0 0 24px rgba(14, 165, 233, 0.12)',
      },
    },
  },
  plugins: [],
}
