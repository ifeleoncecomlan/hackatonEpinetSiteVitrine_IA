import type { Category, SectionKey } from '@svia/schema';

/**
 * Catalogue des templates Astro (Personne 4).
 *
 * La sélection se fait en deux temps, comme décrit dans le document :
 * la CATÉGORIE détermine la structure (quelles sections, dans quel ordre),
 * puis le SECTEUR affine le style visuel à l'intérieur de cette structure.
 * D'où `category` (filtre dur) + `moods` (indices de style, filtre doux).
 */
export interface TemplateMeta {
  id: string;
  name: string;
  /** Catégories pour lesquelles ce template est proposé. */
  categories: Category[];
  tagline: string;
  description: string;
  /** Palette par défaut appliquée si l'utilisateur ne choisit pas. */
  defaultPaletteId: string;
  /** Secteurs / ambiances où ce template marche particulièrement bien. */
  moods: string[];
  /** Sections mises en avant par le design — sert à dessiner la vignette. */
  emphasis: SectionKey[];
  /** Disposition de la vignette filaire. */
  wireframe: 'split' | 'stacked' | 'mosaic' | 'centered' | 'timeline' | 'editorial';
  status: 'ready' | 'wip';
}

export const TEMPLATES: TemplateMeta[] = [
  {
    id: 'template-artisan-01',
    name: 'Atelier',
    categories: ['commerce-local'],
    tagline: 'Galerie généreuse, contact à portée de pouce',
    description:
      "Pensé pour l'artisan et le commerce de proximité : de grandes photos de réalisations, un bouton WhatsApp flottant, les horaires et la localisation toujours visibles.",
    defaultPaletteId: 'warm-craft-04',
    moods: ['artisan', 'restaurant', 'boutique', 'savoir-faire'],
    emphasis: ['gallery', 'contact'],
    wireframe: 'mosaic',
    status: 'ready',
  },
  {
    id: 'template-artisan-02',
    name: 'Comptoir',
    categories: ['commerce-local'],
    tagline: 'Menu, horaires et itinéraire en tête de page',
    description:
      "Variante commerce local orientée établissement recevant du public : bloc horaires, carte, et une grille de produits ou de plats plutôt qu'une galerie libre.",
    defaultPaletteId: 'terracotta-sud-06',
    moods: ['restaurant', 'salon', 'boulangerie', 'accueil'],
    emphasis: ['services', 'contact'],
    wireframe: 'stacked',
    status: 'ready',
  },
  {
    id: 'template-corporate-01',
    name: 'Méridien',
    categories: ['corporate'],
    tagline: 'Chiffres clés, équipe et preuve sociale',
    description:
      "Structure rassurante pour une société : mission détaillée, bandeau de chiffres clés, présentation de l'équipe dirigeante et témoignages clients.",
    defaultPaletteId: 'corporate-blue-01',
    moods: ['conseil', 'bureau d’études', 'finance', 'institutionnel'],
    emphasis: ['about', 'team'],
    wireframe: 'split',
    status: 'ready',
  },
  {
    id: 'template-freelance-01',
    name: 'Cabinet',
    categories: ['freelance-pro'],
    tagline: "L'expertise d'abord, la preuve juste après",
    description:
      "Pour le consultant, l'avocat, le médecin ou le développeur indépendant : parcours, domaines d'intervention, témoignages, prise de rendez-vous directe.",
    defaultPaletteId: 'professional-slate-03',
    moods: ['avocat', 'consultant', 'santé', 'expertise'],
    emphasis: ['services', 'testimonials'],
    wireframe: 'editorial',
    status: 'ready',
  },
  {
    id: 'template-evenementiel-01',
    name: 'Affiche',
    categories: ['evenementiel'],
    tagline: 'Compte à rebours et programme par journée',
    description:
      "Site d'événement ponctuel : date en évidence, compte à rebours animé, programme heure par heure et inscription en un clic.",
    defaultPaletteId: 'tech-vibrant-02',
    moods: ['conférence', 'festival', 'mariage', 'salon'],
    emphasis: ['countdown', 'program'],
    wireframe: 'timeline',
    status: 'ready',
  },
  {
    id: 'template-landing-01',
    name: 'Signal',
    categories: ['landing-page'],
    tagline: 'Une offre, un prix, un seul bouton',
    description:
      "Page unique de conversion : promesse, offre chiffrée avec prix barré et échéance, réassurance par les témoignages, puis un CTA répété.",
    defaultPaletteId: 'vibrant-warm-05',
    moods: ['promotion', 'lancement', 'inscription', 'offre limitée'],
    emphasis: ['offer', 'contact'],
    wireframe: 'centered',
    status: 'ready',
  },
  {
    id: 'template-portfolio-01',
    name: 'Galerie',
    categories: ['portfolio'],
    tagline: 'Les images parlent, le texte se tait',
    description:
      "Pour le photographe, le designer ou l'architecte : mosaïque plein écran juste après le titre, typographie fine, texte réduit au strict nécessaire.",
    defaultPaletteId: 'minimal-mono-02',
    moods: ['photographie', 'design', 'architecture', 'création'],
    emphasis: ['gallery'],
    wireframe: 'mosaic',
    status: 'ready',
  },
];

export function templatesForCategory(category: Category): TemplateMeta[] {
  return TEMPLATES.filter((template) => template.categories.includes(category));
}

export function getTemplate(id: string): TemplateMeta | undefined {
  return TEMPLATES.find((template) => template.id === id);
}

/** Template proposé par défaut pour une catégorie. */
export function defaultTemplateFor(category: Category): TemplateMeta {
  return templatesForCategory(category)[0] ?? TEMPLATES[0];
}
