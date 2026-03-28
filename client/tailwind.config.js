/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fefce8',
          100: '#fef8c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#F5C518', // core yellow
          600: '#eab308',
          700: '#ca8a04',
          800: '#a16207',
          900: '#854d0e',
          950: '#713f12',
        },
        accent: {
          DEFAULT: '#1A8CFF',
          light: '#38BFFF'
        },
        surface: {
          DEFAULT: '#0A1F3A',
          800: '#0A1F3A',
          900: '#071428',
          950: '#020B18'
        }
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        fadeUp: 'fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        scaleIn: 'scaleIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards',
        shimmer: 'shimmer 2s infinite linear',
        pulseRing: 'pulseRing 2s cubic-bezier(0.4, 0, 0.6, 1) infinite'
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.8)', opacity: '0.8' },
          '100%': { transform: 'scale(1.5)', opacity: '0' },
        }
      }
    },
  },
  plugins: [],
}
