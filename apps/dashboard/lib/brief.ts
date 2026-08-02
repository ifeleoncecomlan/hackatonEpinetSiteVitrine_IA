import type { Category } from '@svia/schema';

/**
 * Le brief capturé par le formulaire guidé.
 *
 * C'est l'unique entrée de la génération : le dashboard le POST au backend
 * (Personne 2) qui le passe au moteur IA (Personne 3), lequel renvoie un
 * `SiteSchema` complet. Tant que ce chemin n'existe pas, `lib/generate.ts`
 * en produit une version locale déterministe.
 */
export interface Brief {
  businessName: string;
  /** Structure du site — quelles sections, dans quel ordre. */
  category: Category;
  /** Métier — pilote le vocabulaire, le ton, les images. */
  sector: string;
  description: string;
  tone: string;
  templateId: string;
  paletteId: string;
  contact: {
    phone: string;
    email: string;
    address: string;
    whatsapp: string;
    facebook: string;
    instagram: string;
    linkedin: string;
  };
  logoUrl: string | null;
  /**
   * Photos fournies par l'utilisateur.
   *
   * La première alimente l'accueil, les suivantes la galerie. C'est l'entrée
   * décisive pour un artisan ou un commerce : ses réalisations valent mieux
   * que n'importe quelle image de banque. Vide, on retombe sur Unsplash.
   */
  photos: { url: string; alt: string }[];
  /** Optionnel — scraping léger de palette/typo par la Personne 3. */
  inspirationUrl: string;
}

export const TONES = [
  'chaleureux-professionnel',
  'professionnel-rassurant',
  'moderne-dynamique',
  'artistique-epure',
  'luxueux-raffine',
  'proche-convivial',
] as const;

export const TONE_LABELS: Record<string, string> = {
  'chaleureux-professionnel': 'Chaleureux et professionnel',
  'professionnel-rassurant': 'Professionnel et rassurant',
  'moderne-dynamique': 'Moderne et dynamique',
  'artistique-epure': 'Artistique et épuré',
  'luxueux-raffine': 'Luxueux et raffiné',
  'proche-convivial': 'Proche et convivial',
};

/** Suggestions de secteur, regroupées pour aider la saisie sans l'enfermer. */
export const SECTOR_SUGGESTIONS: Record<Category, string[]> = {
  'commerce-local': ['artisan-bois', 'restaurant', 'salon-coiffure', 'boulangerie', 'boutique-mode'],
  corporate: ['conseil-entreprise', 'bureau-etudes', 'finance', 'logistique', 'btp'],
  'freelance-pro': ['droit-avocat', 'consultant', 'sante', 'developpeur', 'architecte'],
  evenementiel: ['tech-evenement', 'mariage', 'festival', 'salon-professionnel'],
  'landing-page': ['photographie', 'formation', 'coaching', 'produit-digital'],
  portfolio: ['photographie', 'design-graphique', 'architecture', 'illustration'],
};

export function emptyBrief(): Brief {
  return {
    businessName: '',
    category: 'commerce-local',
    sector: '',
    description: '',
    tone: 'chaleureux-professionnel',
    templateId: 'template-artisan-01',
    paletteId: 'warm-craft-04',
    contact: {
      phone: '',
      email: '',
      address: '',
      whatsapp: '',
      facebook: '',
      instagram: '',
      linkedin: '',
    },
    logoUrl: null,
    photos: [],
    inspirationUrl: '',
  };
}

export type BriefErrors = Partial<Record<'businessName' | 'sector' | 'description' | 'inspirationUrl' | 'email', string>>;

/** Validation par étape — le wizard ne bloque que sur ce qui manque vraiment. */
export function validateBriefStep(step: number, brief: Brief): BriefErrors {
  const errors: BriefErrors = {};

  if (step === 0) {
    if (!brief.businessName.trim()) {
      errors.businessName = "Le nom de l'entreprise est nécessaire — il sert de titre au site.";
    } else if (brief.businessName.trim().length > 80) {
      errors.businessName = '80 caractères maximum.';
    }
    if (!brief.sector.trim()) {
      errors.sector = 'Indiquez le métier : il pilote le vocabulaire et les images.';
    }
    if (brief.description.trim().length < 20) {
      errors.description = 'Quelques phrases suffisent, mais il en faut au moins une vingtaine de caractères.';
    }
  }

  if (step === 2 && brief.inspirationUrl.trim()) {
    try {
      const url = new URL(brief.inspirationUrl.trim());
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('protocole');
    } catch {
      errors.inspirationUrl = 'Adresse invalide — attendu quelque chose comme https://exemple.com';
    }
  }

  if (step === 3 && brief.contact.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(brief.contact.email.trim())) {
    errors.email = 'Adresse e-mail invalide.';
  }

  return errors;
}
