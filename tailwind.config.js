/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        // solid grounds — no translucency, no gradients. The page sits on `bg-alt`;
        // tiles and cards are the white surfaces on top of it.
        bg: {
          DEFAULT: '#FFFFFF',
          alt: '#ECEFF5',
        },
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#10152A',
          2: '#4A5163',
          3: '#6A7180',
          // legible on the dark tiles, where ink-3 would be too close to the fill
          4: '#8A93AE',
        },
        line: {
          DEFAULT: '#E1E5EE',
          soft: '#ECEFF5',
          strong: '#C7CEDB',
        },
        // institutional blue, used as a solid fill
        navy: {
          DEFAULT: '#172E6E',
          deep: '#0F1F4D',
          soft: '#E8ECFB',
          // secondary text on a navy fill
          lite: '#9FB2EE',
        },
        acc: {
          DEFAULT: '#2B4BD8',
          deep: '#1E38AE',
          soft: '#E8ECFB',
        },
        // saffron: the second solid, for a single tile and the stripe's markers
        sun: {
          DEFAULT: '#F2B138',
          ink: '#5E4106',
        },
        ok: {
          DEFAULT: '#0E7C5A',
          soft: '#E7F5EE',
        },
        warn: {
          DEFAULT: '#B45309',
          soft: '#FBF0E4',
        },
      },
      fontFamily: {
        sans: [
          '"Instrument Sans"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'sans-serif',
        ],
        // kept as an alias so any `font-serif` left in a template still resolves to the display face
        serif: [
          '"Instrument Sans"',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          '"Segoe UI"',
          'sans-serif',
        ],
        mono: ['"JetBrains Mono"', 'ui-monospace', '"Cascadia Mono"', 'monospace'],
      },
      borderRadius: {
        tile: '22px',
        pill: '999px',
      },
      maxWidth: {
        shell: '1180px',
        prose: '65ch',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
      fontSize: {
        'd-1': ['clamp(2.5rem, 6.2vw, 4.4rem)', { lineHeight: '0.98', letterSpacing: '-0.042em' }],
        'd-2': ['clamp(1.8rem, 3.6vw, 2.6rem)', { lineHeight: '1.08', letterSpacing: '-0.035em' }],
        'd-3': ['clamp(1.25rem, 2.4vw, 1.6rem)', { lineHeight: '1.15', letterSpacing: '-0.025em' }],
      },
      keyframes: {
        ring: {
          '0%': { transform: 'scale(1)', opacity: '0.5' },
          '70%, 100%': { transform: 'scale(2.8)', opacity: '0' },
        },
        blip: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
      },
      animation: {
        ring: 'ring 2.6s ease-out infinite',
        blip: 'blip 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
