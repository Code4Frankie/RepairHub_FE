/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // NOTE: these are placeholder tokens carried over from an interim design pass —
        // swap to Figma's actual values (https://figma.com/design/orAUZeW4pHVGIFejPLTjWP)
        // once frames/hex codes are shared. `blue` is the one real value, sampled
        // directly from the provided logo (#0061F2) so it's safe to keep as-is.
        steel: { DEFAULT: '#EAEDF7', dim: '#DDE1EF' },
        paper: '#FFFFFF',
        brand: { DEFAULT: '#1647EC', dark: '#0F36B8', tint: '#DCE3FA' },
        ink: { DEFAULT: '#14171F', soft: '#20232D', mute: '#5B6272' },
        amber: { DEFAULT: '#C27103', dim: '#F3E1BF' },
        success: { DEFAULT: '#3F7A5B', bg: '#E3EEE7' },
        alert: { DEFAULT: '#B5432E', bg: '#F5E4E0' },
        line: '#DADDE8',
      },
      fontFamily: {
        display: ['Inter', 'ui-sans-serif', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'sans-serif'],
        mono: ['Inter', 'ui-sans-serif', 'sans-serif'],
      },
      borderRadius: { DEFAULT: '14px' },
    },
  },
  plugins: [],
};
