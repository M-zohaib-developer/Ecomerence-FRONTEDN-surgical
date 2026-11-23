/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F7F4ED',
        cream: '#EAE2D5',
        walnut: {
          light: '#6B4E3A',
          DEFAULT: '#493326',
          dark: '#3A281D',
        },
        forest: {
          light: '#4A6654',
          DEFAULT: '#344B3A',
          dark: '#26382B',
        },
        copper: {
          light: '#D19A7C',
          DEFAULT: '#B97852',
          dark: '#96603F',
        },
        charcoal: '#282622',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        widest2: '0.25em',
      },
      boxShadow: {
        soft: '0 8px 30px rgba(73, 51, 38, 0.08)',
        lifted: '0 20px 50px rgba(73, 51, 38, 0.14)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};
