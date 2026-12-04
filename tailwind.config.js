/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pit: { 950: '#0A0A0B', 900: '#0F0F11', 800: '#18181B', 700: '#27272A', 400: '#A1A1AA' },
        primary: 'var(--pit-primary)',
        surface: 'var(--pit-surface)',
        border: 'var(--pit-border)',
        muted: 'var(--pit-muted)',
        brand: { 500: 'var(--pit-primary)', 600: 'var(--pit-primary-hover)' },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '28px', control: '12px' },
      boxShadow: { card: '0 24px 80px rgba(0,0,0,0.5)' },
    },
  },
  plugins: [],
}
