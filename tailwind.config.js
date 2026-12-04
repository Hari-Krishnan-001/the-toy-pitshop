/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pit: {
          950: '#0A0A0B',
          900: '#0F0F11',
          800: '#18181B',
          700: '#27272A',
          400: '#A1A1AA',
        },
        brand: {
          500: '#E5372B',
          600: '#C92F25',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '20px',
        control: '12px',
      },
      boxShadow: {
        card: '0 28px 90px rgba(0, 0, 0, 0.48)',
      },
    },
  },
  plugins: [],
}
