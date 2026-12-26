/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        surface: v('surface'),
        'surface-2': v('surface-2'),
        'surface-3': v('surface-3'),
        line: v('line'),
        fg: v('fg'),
        muted: v('muted'),
        subtle: v('subtle'),
        accent: v('accent'),
        'accent-2': v('accent-2'),
        amber: { DEFAULT: v('amber'), 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706' },
        led: v('led'),
        danger: v('danger'),
        violet: { DEFAULT: v('violet'), 400: '#a78bfa', 500: '#8b5cf6' },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Rajdhani"', '"Inter Variable"', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
        lcd: ['"Orbitron Variable"', 'Orbitron', '"JetBrains Mono Variable"', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 0 0 rgb(255 255 255 / 0.04) inset, 0 10px 30px -12px rgb(0 0 0 / 0.6)',
        glow: '0 0 24px -4px rgb(var(--accent) / 0.55)',
        'glow-amber': '0 0 24px -4px rgb(var(--amber) / 0.55)',
        'glow-led': '0 0 12px 0 rgb(var(--led) / 0.7)',
        knob: 'inset 0 2px 3px rgb(255 255 255 / 0.15), inset 0 -3px 6px rgb(0 0 0 / 0.6), 0 6px 14px rgb(0 0 0 / 0.55)',
      },
      backgroundImage: {
        'brushed': 'repeating-linear-gradient(90deg, rgb(255 255 255 / 0.015) 0px, rgb(255 255 255 / 0.015) 1px, transparent 1px, transparent 3px)',
        'grid-lines': 'linear-gradient(rgb(var(--line) / 0.35) 1px, transparent 1px), linear-gradient(90deg, rgb(var(--line) / 0.35) 1px, transparent 1px)',
      },
      keyframes: {
        'meter-bounce': {
          '0%,100%': { transform: 'scaleY(0.25)' },
          '20%': { transform: 'scaleY(0.9)' },
          '40%': { transform: 'scaleY(0.5)' },
          '60%': { transform: 'scaleY(1)' },
          '80%': { transform: 'scaleY(0.4)' },
        },
        'led-pulse': {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'wave-scroll': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
        'scan': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
      },
      animation: {
        'meter-bounce': 'meter-bounce 1.2s ease-in-out infinite',
        'led-pulse': 'led-pulse 1.6s ease-in-out infinite',
        shimmer: 'shimmer 1.4s linear infinite',
        'wave-scroll': 'wave-scroll 12s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'spin-slow': 'spin-slow 18s linear infinite',
        scan: 'scan 4s linear infinite',
      },
    },
  },
  plugins: [],
};
