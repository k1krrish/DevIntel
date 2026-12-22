/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        void: '#04040a',
        obsidian: '#090914',
        neon: {
          cyan: '#00f5d4',
          magenta: '#ff2a85',
          violet: '#9d4edd',
          amber: '#ffb703',
          cobalt: '#3a86ff',
        },
      },
      animation: {
        'aurora-slow': 'aurora 16s ease-in-out infinite alternate',
        'prism-shift': 'prismShift 6s ease infinite',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
        'pulse-ring': 'pulseRing 2.6s cubic-bezier(0.24, 0, 0.38, 1) infinite',
      },
      keyframes: {
        aurora: {
          '0%': { transform: 'translate3d(-4%, -2%, 0) scale(1)' },
          '50%': { transform: 'translate3d(4%, 3%, 0) scale(1.06)' },
          '100%': { transform: 'translate3d(-2%, 4%, 0) scale(1.02)' },
        },
        prismShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.75' },
          '70%': { transform: 'scale(1.35)', opacity: '0' },
          '100%': { transform: 'scale(1.35)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
}
