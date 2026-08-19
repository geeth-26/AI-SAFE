/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#080d1a',
          surface: '#0d1527',
          card: '#131e36',
          border: '#1e2d4d',
          highlight: '#1e3a5f',
          cyan: '#00f2fe',
          teal: '#4facfe',
          emerald: '#10b981',
          danger: '#f43f5e',
          warning: '#fbbf24',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['Fira Code', 'Courier New', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -5px rgba(0, 242, 254, 0.3)',
        'glow-emerald': '0 0 20px -5px rgba(16, 185, 129, 0.3)',
        'glow-danger': '0 0 20px -5px rgba(244, 63, 94, 0.3)',
      },
    },
  },
  plugins: [],
};
