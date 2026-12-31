/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'ring-charcoal': '#141210',
        'weathered-slate': '#1F1C19',
        'sarpatta-crimson': '#B51F24',
        'brass-gold': '#D49B2A',
        parchment: '#EFE5D1',
        'chalk-muted': '#A89F91',
        'madras-indigo': '#263B52',
      },
      fontFamily: {
        display: ['"Anton"', 'sans-serif'],
        sub: ['"Oswald"', 'sans-serif'],
        body: ['"Work Sans"', 'sans-serif'],
        tamil: ['"Hind Madurai"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
