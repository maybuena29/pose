/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        studio: {
          50: '#FAF9F6',
          100: '#F5F2EB',
          200: '#EBE7DF',
          300: '#DFDACF',
          400: '#B8B2A6',
          500: '#8E877B',
          600: '#645E54',
          700: '#433E37',
          800: '#262421',
          900: '#141413',
        },
        latte: '#D4B996',
        sage: '#98A892',
        rosewood: '#C58F8B',
        terracotta: '#C87D65',
        analog: '#302C27',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        mono: ['"Space Mono"', '"Courier Prime"', 'monospace'],
        handwriting: ['"Caveat"', 'cursive'],
        script: ['"Great Vibes"', 'cursive'],
        display: ['"Syne"', 'sans-serif'],
        korean: ['"Noto Sans KR"', '"Inter"', 'sans-serif'],
      },
      screens: {
        'xs': '375px',
      },
      boxShadow: {
        'subtle': '0 2px 10px rgba(0, 0, 0, 0.03), 0 1px 3px rgba(0, 0, 0, 0.05)',
        'float': '0 8px 30px rgba(0, 0, 0, 0.08)',
        'photo': '0 4px 20px -2px rgba(0, 0, 0, 0.12), 0 2px 6px -1px rgba(0, 0, 0, 0.08)',
        'korean-booth': '0 20px 40px -15px rgba(26, 26, 26, 0.25)',
      }
    },
  },
  plugins: [],
}
