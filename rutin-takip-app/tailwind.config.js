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
        dark: {
          950: '#06080D',
          900: '#0B0F17',
          850: '#111723',
          800: '#172030',
          750: '#1F293D',
          700: '#2A3650',
          600: '#3B4B6C',
        },
        brand: {
          emerald: '#10B981',
          emeraldLight: '#34D399',
          violet: '#8B5CF6',
          violetLight: '#A78BFA',
          cyan: '#06B6D4',
          cyanLight: '#22D3EE',
          amber: '#F59E0B',
          amberLight: '#FBBF24',
          rose: '#F43F5E',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-emerald': '0 0 20px -3px rgba(16, 185, 129, 0.35)',
        'glow-violet': '0 0 20px -3px rgba(139, 92, 246, 0.35)',
        'glow-cyan': '0 0 20px -3px rgba(6, 182, 212, 0.35)',
        'glow-amber': '0 0 20px -3px rgba(245, 158, 11, 0.35)',
      }
    },
  },
  plugins: [],
}
