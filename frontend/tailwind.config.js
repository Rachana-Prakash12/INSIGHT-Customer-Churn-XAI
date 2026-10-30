/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        telecom: {
          primary: '#0284c7',
          light: '#38bdf8',
          surface: '#0f172a',
          card: '#1e293b',
          border: 'rgba(56, 189, 248, 0.2)',
          badge: 'rgba(14, 165, 233, 0.15)',
        },
        banking: {
          primary: '#059669',
          light: '#10b981',
          surface: '#022c22',
          card: '#064e3b',
          border: 'rgba(16, 185, 129, 0.25)',
          badge: 'rgba(16, 185, 129, 0.15)',
        },
        ecommerce: {
          primary: '#ea580c',
          light: '#fb923c',
          surface: '#1c1917',
          card: '#292524',
          border: 'rgba(251, 146, 60, 0.25)',
          badge: 'rgba(251, 146, 60, 0.15)',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
