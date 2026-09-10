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
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-glass': 'var(--surface-glass)',
        ink: 'var(--ink)',
        'ink-muted': 'var(--ink-muted)',
        border: 'var(--border)',
        accent: 'var(--accent)',
        'signal-high': 'var(--signal-high)',
        'signal-mid': 'var(--signal-mid)',
        'signal-low': 'var(--signal-low)',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        'input': '6px',
        'panel': '12px',
      }
    },
  },
  plugins: [],
}
