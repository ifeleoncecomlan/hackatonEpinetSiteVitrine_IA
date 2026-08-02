import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

// Config volontairement minimale : output "static" (le mode par défaut),
// aucun adapter serveur nécessaire  -  c'est le "Mode fiable / Architecture A"
// décrit dans le document de conception (Partie 2) : Wayhost/Vercel buildent
// le HTML/CSS/JS statique à partir de ce projet + du JSON injecté.
export default defineConfig({
  output: 'static',
  integrations: [
    tailwind({
      // On applique nos propres variables CSS de thème (voir src/lib/theme.ts)
      // par-dessus Tailwind plutôt que d'utiliser sa palette par défaut.
      applyBaseStyles: true,
    }),
  ],
  build: {
    // Assets avec hash pour un bon cache CDN une fois déployés
    assets: '_assets',
  },
});
