/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // --- Image 1 Palette: Landing Page (Warm Amber, Terracotta, Ivory Cream, Deep Espresso) ---
        amberNoir: {
          cognac: '#713600',       // Swatch 1
          amber: '#C05800',        // Swatch 2
          amberHover: '#a34800',
          ivory: '#FDFBD4',        // Swatch 3
          espresso: '#38240D',     // Swatch 4
          deepNoir: '#1E1206',     // Deepest backdrop
          surface: '#2C1B0B',      // Card surfaces
        },

        // --- Image 2 Palette: Dining Portal (Emerald Forest, Mint Milk, Mint Sage, Deep Spruce) ---
        portalGreen: {
          forest: '#2E6F40',       // Swatch 1
          forestHover: '#235732',
          mintMilk: '#CFFFDC',     // Swatch 2
          mintMilkLight: '#E8FFF0',
          sage: '#68BA7F',         // Swatch 3
          spruce: '#253D2C',       // Swatch 4
          spruceDark: '#192B1F',   // Dark accents/drawers
          spruceSurface: '#1F3325',
        },

        cream: {
          50: '#FDFCF7',
          100: '#FBF9F0',
          200: '#F5F0E1',
          300: '#EAE1CE',
          400: '#D8CAB3',
          500: '#B8A48D',
        },
        forest: {
          50: '#F0F9F3',
          100: '#CFFFDC',
          200: '#A1E3B6',
          300: '#68BA7F',
          400: '#46955D',
          500: '#2E6F40',
          600: '#235732',
          700: '#1D4528',
          800: '#253D2C',
          900: '#192B1F',
          950: '#0E1A12',
        },
        rust: {
          50: '#FFF8F2',
          100: '#FEEDDE',
          200: '#FDD5B7',
          300: '#F8B486',
          400: '#E07D38',
          500: '#C05800',
          600: '#A24800',
          700: '#713600',
          800: '#4F2500',
          900: '#38240D',
        },
        gold: {
          50: '#FAF7EE',
          100: '#FDFBD4',
          200: '#F6EFA8',
          300: '#E5D671',
          400: '#D4AF37',
          500: '#BA9422',
          600: '#9E7818',
          700: '#713600',
          800: '#38240D',
          900: '#221406',
        },
        noir: {
          900: '#1A1108',
          950: '#0F0904',
        }
      },
      fontFamily: {
        cinzel: ['"Cinzel"', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(212, 175, 55, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.2)',
        'card': '0 10px 30px -4px rgba(0, 0, 0, 0.5), 0 4px 8px -2px rgba(212, 175, 55, 0.05)',
        'elevated': '0 20px 40px -6px rgba(0, 0, 0, 0.7), 0 8px 16px -4px rgba(212, 175, 55, 0.1)',
        'gold-glow': '0 0 25px -3px rgba(212, 175, 55, 0.35)',
      }
    },
  },
  plugins: [],
}
