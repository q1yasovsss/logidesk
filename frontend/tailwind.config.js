/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        rail: {
          DEFAULT: '#0F172A',
          elevated: '#182235',
          hover: '#1E293B',
          border: '#1E293B',
        },
        brand: {
          navy: '#1B365D',
          'navy-hover': '#132847',
          'navy-soft': '#EEF2F7',
          teal: '#0F766E',
          'teal-hover': '#0B5D57',
          'teal-soft': '#ECFDF5',
        },
        canvas: '#F5F6F8',
        surface: '#FFFFFF',
        border: '#E5E7EB',
        ink: {
          DEFAULT: '#111827',
          secondary: '#4B5563',
          muted: '#6B7280',
        },
        status: {
          success: '#047857',
          'success-bg': '#ECFDF5',
          'success-border': '#A7F3D0',
          warning: '#B45309',
          'warning-bg': '#FFFBEB',
          'warning-border': '#FDE68A',
          danger: '#B91C1C',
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
