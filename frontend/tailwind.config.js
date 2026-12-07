/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#1B365D',
          'navy-hover': '#142949',
          'navy-soft': '#EEF2F7',
          teal: '#0F766E',
          'teal-hover': '#0D625B',
          'teal-soft': '#EDF7F6',
        },
        canvas: '#F8FAFC',
        surface: '#FFFFFF',
        border: '#E2E8F0',
        ink: {
          DEFAULT: '#1E293B',
          secondary: '#475569',
          muted: '#64748B',
        },
        status: {
          success: '#059669',
          'success-bg': '#ECFDF5',
          'success-border': '#A7F3D0',
          warning: '#D97706',
          'warning-bg': '#FFFBEB',
          'warning-border': '#FDE68A',
          danger: '#DC2626',
          'danger-bg': '#FEF2F2',
          'danger-border': '#FECACA',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
