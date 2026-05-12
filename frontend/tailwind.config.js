/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        batter: '#E8D1A7',
        caramel: {
          DEFAULT: '#84592B',
          dark: '#743014',
        },
        olive: '#9D9167',
        cocoa: '#442D1C',
        forest: {
          DEFAULT: '#2d6a4f',
          light: '#52b788',
          dark: '#1b4332',
          muted: '#40916c',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Space Mono"', 'Courier New', 'monospace'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(68, 45, 28, 0.08)',
        'card-hover': '0 4px 24px rgba(68, 45, 28, 0.14)',
        'glow-green': '0 0 30px rgba(82, 183, 136, 0.35)',
        'glow-caramel': '0 0 30px rgba(132, 89, 43, 0.35)',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0a1a0a 0%, #0f2a14 40%, #0a1f1f 100%)',
        'cta-gradient': 'linear-gradient(135deg, #1b4332 0%, #2d6a4f 50%, #1b4332 100%)',
      },
    },
  },
  plugins: [],
}
