/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
      colors: {
        ink: '#1B2A33',
        chalk: '#EEF3F0',
        mint: '#CDEBDD',
        mark: '#FFD84D',
        miss: '#D9482B',
      },
    },
  },
  plugins: [],
}