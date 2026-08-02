/**
 * Point d'entrée du contrat commun.
 *
 *   import { CATEGORY_DEFAULTS, PALETTES, type SiteSchema } from '@svia/schema';
 *
 * Le paquet n'expose que des données statiques et des types : aucune
 * dépendance runtime, donc consommable indistinctement par le dashboard
 * (P1), les Edge Functions (P2), le moteur IA (P3) et les templates (P4).
 */

import categoryDefaultsJson from './category-defaults.json';
import palettesJson from './palettes.json';

import type {
  Category,
  CategoryDefault,
  Palette,
  SectionKey,
  SiteSchema,
} from './site-schema.types';

export * from './site-schema.types';

export const CATEGORY_DEFAULTS = categoryDefaultsJson as Record<Category, CategoryDefault>;

export const PALETTES = palettesJson as Palette[];

export const CATEGORIES = Object.keys(CATEGORY_DEFAULTS) as Category[];

export const ALL_SECTION_KEYS: SectionKey[] = [
  'hero',
  'about',
  'services',
  'gallery',
  'testimonials',
  'team',
  'countdown',
  'program',
  'offer',
  'contact',
  'footer',
];

/** Libellés français des catégories, pour l'UI. */
export const CATEGORY_LABELS: Record<Category, string> = {
  'commerce-local': 'Commerce local / artisan',
  corporate: "Vitrine d'entreprise",
  'freelance-pro': 'Professionnel / freelance',
  evenementiel: 'Événementiel',
  'landing-page': 'Landing page',
  portfolio: 'Portfolio',
};

/** Libellés français des sections, pour l'UI. */
export const SECTION_LABELS: Record<SectionKey, string> = {
  hero: 'Accueil',
  about: 'À propos',
  services: 'Services',
  gallery: 'Galerie',
  testimonials: 'Témoignages',
  team: 'Équipe',
  countdown: 'Compte à rebours',
  program: 'Programme',
  offer: 'Offre',
  contact: 'Contact',
  footer: 'Pied de page',
};

/**
 * Ordre de sections par défaut d'une catégorie.
 * Consulté par le backend pour préremplir `sectionOrder` dès que
 * l'utilisateur choisit sa catégorie — le LLM n'a alors plus qu'à
 * remplir le contenu, pas à décider de la structure.
 */
export function defaultSectionOrder(category: Category): SectionKey[] {
  return [...(CATEGORY_DEFAULTS[category]?.sectionOrder ?? CATEGORY_DEFAULTS['commerce-local'].sectionOrder)];
}

/** Sections que la catégorie n'active pas — rendues avec `visible: false`. */
export function inactiveSections(category: Category): SectionKey[] {
  const active = new Set(defaultSectionOrder(category));
  return ALL_SECTION_KEYS.filter((key) => !active.has(key));
}

/**
 * Sections réellement rendues, dans l'ordre.
 *
 * `sectionOrder` donne l'ORDRE, `visible` donne l'ÉTAT — une section peut
 * rester listée tout en étant masquée (c'est ce qui permet de la réactiver
 * d'un clic). Les exemples `evenementiel` et `freelance-pro` du contrat sont
 * exactement dans ce cas. Toutes les briques doivent dériver leur rendu
 * d'ici, sinon dashboard et template Astro divergeront.
 */
export function visibleSections(site: Pick<SiteSchema, 'sectionOrder' | 'sections'>): SectionKey[] {
  return site.sectionOrder.filter((key) => site.sections?.[key]?.visible !== false);
}
