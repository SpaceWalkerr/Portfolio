/**
 * A theme colour that also works with an opacity, e.g. border-ink/30. Tailwind can't add an opacity to a
 * plain var(), so it would drop those classes without a word.
 */
const themed =
  (name) =>
  ({ opacityValue }) =>
    opacityValue === undefined || String(opacityValue).startsWith('var(')
      ? `var(${name})`
      : `color-mix(in srgb, var(${name}) ${Number(opacityValue) * 100}%, transparent)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // "The Press" design system — mapped to CSS variables for theme switching
        paper: themed('--color-paper'),
        'paper-bright': themed('--color-paper-bright'),
        ink: themed('--color-ink'),
        'ink-mute': themed('--color-ink-mute'),
        'ink-faint': themed('--color-ink-faint'),
        oxblood: themed('--color-oxblood'),
        vermilion: themed('--color-vermilion'),
      },
      fontFamily: {
        display: ['"Archivo Variable"', 'Archivo', 'Arial Black', 'sans-serif'],
        editorial: ['"Newsreader Variable"', 'Newsreader', 'Georgia', 'serif'],
        monopress: ['"Space Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [],
};
