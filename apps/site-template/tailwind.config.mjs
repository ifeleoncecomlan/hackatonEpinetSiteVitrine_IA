/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,ts}'],
  theme: {
    extend: {
      // On mappe les couleurs Tailwind sur les variables CSS injectées
      // dynamiquement depuis theme.primaryColor / secondaryColor / accentColor
      // du JSON du site (voir src/lib/theme.ts). Ça permet d'écrire
      // bg-primary, text-accent, border-secondary... dans tous les composants
      // de section, quel que soit le site généré.
      colors: {
        primary: 'var(--color-primary)',
        secondary: 'var(--color-secondary)',
        accent: 'var(--color-accent)',
      },
      fontFamily: {
        heading: 'var(--font-heading), sans-serif',
        body: 'var(--font-body), sans-serif',
      },
    },
  },
  plugins: [],
};
