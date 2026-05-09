/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        bg: {
          DEFAULT: '#0c111d',
          deep: '#080c15',
          glow: '#131d33',
        },
        surface: {
          DEFAULT: '#101828',
          2: '#1d2939',
          3: '#212c3f',
        },
        border: {
          DEFAULT: 'rgba(255, 255, 255, 0.08)',
          strong: 'rgba(255, 255, 255, 0.14)',
        },
        accent: {
          DEFAULT: '#00d9d9',
          dim: 'rgba(0, 217, 217, 0.12)',
          glow: 'rgba(0, 217, 217, 0.25)',
        },
        text: {
          primary: '#f0f4f8',
          secondary: '#97abc1',
          muted: '#617c97',
          dim: '#3f5575',
        },
        status: {
          green: '#22c55e',
          amber: '#f59e0b',
          red: '#ef4444',
          blue: '#3b82f6',
          violet: '#a78bfa',
          gray: '#6b7280',
        },
      },
      boxShadow: {
        soft: '0 1px 0 rgba(255,255,255,0.04) inset, 0 1px 2px rgba(0,0,0,0.4)',
        glow: '0 0 0 1px rgba(0,217,217,0.35), 0 0 24px rgba(0,217,217,0.18)',
      },
      borderRadius: {
        lg: '12px',
        xl: '14px',
      },
      backgroundImage: {
        'app-radial':
          'radial-gradient(circle at 10% 10%, #131d33 0%, #0c111d 45%)',
      },
      keyframes: {
        'fade-in': { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.18s ease-out',
        'slide-up': 'slide-up 0.18s ease-out',
      },
    },
  },
  plugins: [],
};
