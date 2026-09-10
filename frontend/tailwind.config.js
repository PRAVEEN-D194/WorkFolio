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
        bg: '#F8FAFC',
        surface: '#FFFFFF',
        'surface-glass': 'rgba(255, 255, 255, 0.92)',
        ink: '#0F172A',
        'ink-body': '#334155',
        'ink-muted': '#64748B',
        border: '#E2E8F0',
        accent: '#1E2A78',
        'accent-ice': '#EFF6FF',
        'accent-periwinkle': '#DBEAFE',
        'accent-lavender': '#E0E7FF',
        'royal-indigo': '#1E2A78',
        'clean-white': '#FFFFFF',
        'signal-high': '#EF4444',
        'signal-mid': '#F59E0B',
        'signal-low': '#10B981',
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'Inter', '-apple-system', 'sans-serif'],
        serif: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        sans: ['Inter', '"Plus Jakarta Sans"', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        'input': '10px',
        'panel': '18px',
        'pill': '9999px',
      }
    },
  },
  plugins: [],
}
