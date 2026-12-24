/** @type {import('tailwindcss').Config} */
// Shopkart design tokens. Change the look here: `brand` is the main colour, `accent` is for deals and offers.
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
      screens: { xl: '1280px' }
    },
    extend: {
      colors: {
        brand: {
          50: '#f4f2ff', 100: '#e9e5ff', 200: '#d5ceff', 300: '#b5a8ff', 400: '#8f79fb',
          500: '#6d4ff2', 600: '#5533e0', 700: '#4626bd', 800: '#3a2199', 900: '#2b1b70', 950: '#190f47'
        },
        accent: {
          50: '#fff5ee', 100: '#ffe7d6', 200: '#ffcaa8', 300: '#ffa470', 400: '#ff7d3d',
          500: '#f2601c', 600: '#cc4410', 700: '#a5360f', 800: '#842e13'
        },
        ink: {
          50: '#f7f7fa', 100: '#efeff4', 200: '#e2e1ea', 300: '#cac8d6', 400: '#9a97ad',
          500: '#6b6880', 600: '#524f66', 700: '#3d3a4f', 800: '#292738', 900: '#171523', 950: '#0e0c17'
        },
        canvas: '#f8f8fb'
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 2px rgba(23,21,35,.04), 0 4px 16px -4px rgba(23,21,35,.06)',
        lift: '0 2px 4px rgba(23,21,35,.04), 0 18px 40px -12px rgba(43,27,112,.20)',
        pop: '0 24px 64px -16px rgba(23,21,35,.28)'
      },
      keyframes: {
        'fade-up': { from: { opacity: 0, transform: 'translateY(10px)' }, to: { opacity: 1, transform: 'none' } },
        pop: { '0%': { transform: 'scale(.9)' }, '60%': { transform: 'scale(1.06)' }, '100%': { transform: 'none' } },
        'slide-in': { from: { transform: 'translateX(-100%)' }, to: { transform: 'none' } }
      },
      animation: {
        'fade-up': 'fade-up .4s ease-out both',
        pop: 'pop .3s ease-out both',
        'slide-in': 'slide-in .25s ease-out both'
      }
    }
  },
  plugins: []
}
