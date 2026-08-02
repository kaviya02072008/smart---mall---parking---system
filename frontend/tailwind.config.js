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
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc8fc',
          400: '#36aff7',
          500: '#0c93e7',
          600: '#0276c5',
          700: '#035ea0',
          800: '#075085',
          900: '#0c436e',
          950: '#082b4a',
        },
        slotAvailable: '#10b981', // Green
        slotReserved: '#f59e0b',  // Yellow
        slotOccupied: '#ef4444',  // Red
        slotDisabled: '#6b7280',  // Grey
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
