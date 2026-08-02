// Transforme le bloc `theme` du site-schema.json en variables CSS
// et en URL Google Fonts. Utilisé une seule fois dans BaseLayout.astro.
//
// Rappel du contrat (packages/schema/site-schema.json, bloc "theme") :
// {
//   "paletteId": "warm-craft-04",
//   "primaryColor": "#8B5A2B",
//   "secondaryColor": "#2C1810",
//   "accentColor": "#D4A574",
//   "fontHeading": "Playfair Display",
//   "fontBody": "Inter"
// }

export interface SiteTheme {
  paletteId?: string;
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  fontHeading: string;
  fontBody: string;
  style?: string;
}

/**
 * Construit la déclaration CSS custom properties à injecter sur <html>.
 * Rappel important (Partie 3 du doc) : on reste en zéro-JS pour ça,
 * une simple balise <style> suffit, pas besoin d'hydrater quoi que ce soit.
 */
export function themeToCssVariables(theme: SiteTheme): string {
  return `
    --color-primary: ${theme.primaryColor};
    --color-secondary: ${theme.secondaryColor ?? '#1A1A1A'};
    --color-accent: ${theme.accentColor ?? theme.primaryColor};
    --font-heading: '${theme.fontHeading}';
    --font-body: '${theme.fontBody}';
  `.trim();
}

/**
 * Construit l'URL Google Fonts pour charger uniquement les 2 polices
 * du thème (poids courants seulement, pour rester léger  -  objectif
 * < 500 Ko total mentionné en Partie 3 du document de conception).
 */
export function googleFontsUrl(theme: SiteTheme): string {
  const families = new Set([theme.fontHeading, theme.fontBody]);
  const familyParams = Array.from(families)
    .map((f) => `family=${encodeURIComponent(f)}:wght@400;600;700`)
    .join('&');
  return `https://fonts.googleapis.com/css2?${familyParams}&display=swap`;
}
