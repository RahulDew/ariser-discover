/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-family-ui)', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['var(--font-family-display)', 'Georgia', 'serif'],
      },
      colors: {
        theme: {
          bg: 'rgb(var(--rgb-bg) / <alpha-value>)',
          text: 'rgb(var(--rgb-text) / <alpha-value>)',
          accent: 'rgb(var(--rgb-accent) / <alpha-value>)',
          'accent-hover': 'rgb(var(--rgb-accent-hover) / <alpha-value>)',
          border: 'rgb(var(--rgb-border) / <alpha-value>)',
          card: 'rgb(var(--rgb-card-bg) / <alpha-value>)',
          input: 'rgb(var(--rgb-input-bg) / <alpha-value>)',
          muted: 'rgb(var(--rgb-muted-text) / <alpha-value>)',
        },
      },
      fontSize: {
        '2xs': '0.625rem',   // 10px
        '3xs': '0.5625rem',  // 9px
        '4xs': '0.5rem',     // 8px
      },
      boxShadow: {
        'xs': '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        '2xs': '0 1px 2px 0 rgb(0 0 0 / 0.04)',
        '3xs': '0 1px 1px 0 rgb(0 0 0 / 0.03)',
        '4xs': '0 1px 1px 0 rgb(0 0 0 / 0.02)',
      },
      backdropBlur: {
        'xs': '2px',
      },
      opacity: {
        '15': '0.15',
        '35': '0.35',
        '45': '0.45',
        '55': '0.55',
        '65': '0.65',
        '85': '0.85',
      },
      scale: {
        '97': '0.97',
        '98': '0.98',
        '102': '1.02',
        '103': '1.03',
        '104': '1.04',
      },
    },
  },
  plugins: [],
};
