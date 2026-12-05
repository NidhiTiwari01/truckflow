/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#F0F7FF',
          100: '#E0EFFF',
          200: '#B9DDFF',
          300: '#7CC0FF',
          400: '#369EFF',
          500: '#0C7EFF',
          600: '#0062E3',
          700: '#004DBA',
          800: '#004199',
          900: '#06377B',
          950: '#042250',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)',
        'card': '0 1px 4px 0 rgba(15, 23, 42, 0.08)',
        'elevated': '0 4px 20px -2px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
}
