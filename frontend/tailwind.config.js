/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Government of India brand colors
        'gov-blue': '#003580',
        'gov-blue-light': '#1a4fa0',
        'gov-orange': '#FF6600',
        'gov-orange-light': '#ff8533',
        'gov-green': '#138808',
        'gov-saffron': '#FF9933',
        'gov-bg': '#f0f4f8',
        'gov-card': '#ffffff',
        'gov-border': '#d1d9e6',
        'gov-text': '#1a1a2e',
        'gov-muted': '#6b7280',
        'tricolor-top': '#FF9933',
        'tricolor-mid': '#FFFFFF',
        'tricolor-bot': '#138808',
      },
      fontFamily: {
        sans: ['system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
