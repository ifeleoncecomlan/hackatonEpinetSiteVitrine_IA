/**
 * Types TypeScript du contrat commun — miroir de `site-schema.json`.
 *
 * ⚠️  Ce fichier et `site-schema.json` doivent rester synchronisés.
 *     Toute modification est annoncée aux 4 personnes de l'équipe
 *     (cf. README § « Le contrat JSON »).
 */

export type Category =
  | 'commerce-local'
  | 'corporate'
  | 'freelance-pro'
  | 'evenementiel'
  | 'landing-page'
  | 'portfolio';

export type SectionKey =
  | 'hero'
  | 'about'
  | 'services'
  | 'gallery'
  | 'testimonials'
  | 'team'
  | 'countdown'
  | 'program'
  | 'offer'
  | 'contact'
  | 'footer';

export type DeploymentProvider = 'wayhost' | 'vercel' | 'none';
export type DeploymentStatus = 'idle' | 'building' | 'deploying' | 'live' | 'failed';
export type ImageSource = 'user_upload' | 'unsplash' | 'generated';

export interface SiteImage {
  source: ImageSource;
  /** Mots-clés Unsplash produits par le LLM quand `source === 'unsplash'`. */
  query?: string | null;
  url?: string | null;
  alt?: string | null;
}

export interface SiteMeta {
  businessName: string;
  /** Pilote la STRUCTURE : sections actives, ordre, emphase. */
  category: Category;
  /** Pilote le TON : vocabulaire, style d'écriture, images. */
  sector: string;
  tagline?: string | null;
  tone?: string | null;
  language?: 'fr' | 'en';
  logo?: SiteImage | null;
}

export interface SiteTheme {
  paletteId: string;
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  fontHeading: string;
  fontBody: string;
  style?: string | null;
}

interface BaseSection {
  visible?: boolean;
}

export interface HeroSection extends BaseSection {
  headline?: string;
  subheadline?: string | null;
  ctaText?: string | null;
  ctaLink?: string | null;
  image?: SiteImage | null;
}

export interface StatItem {
  label: string;
  value: string;
}

export interface AboutSection extends BaseSection {
  title?: string;
  content?: string;
  image?: SiteImage | null;
  stats?: StatItem[];
}

export interface ServiceItem {
  id: string;
  name: string;
  description?: string | null;
  /** Nom d'icône lucide, en kebab-case. */
  icon?: string | null;
  price?: string | null;
}

export interface ServicesSection extends BaseSection {
  title?: string;
  items?: ServiceItem[];
}

export interface GallerySection extends BaseSection {
  title?: string;
  layout?: 'grid' | 'masonry' | 'carousel';
  images?: SiteImage[];
}

export interface TestimonialItem {
  author: string;
  role?: string | null;
  content: string;
  rating?: number | null;
}

export interface TestimonialsSection extends BaseSection {
  title?: string;
  items?: TestimonialItem[];
}

export interface TeamMember {
  name: string;
  role?: string | null;
  bio?: string | null;
  image?: SiteImage | null;
}

export interface TeamSection extends BaseSection {
  title?: string;
  members?: TeamMember[];
}

export interface CountdownSection extends BaseSection {
  label?: string;
  targetDate?: string;
}

export interface ProgramItem {
  time: string;
  title: string;
  description?: string | null;
  speaker?: string | null;
}

export interface ProgramDay {
  date: string;
  label?: string | null;
  items: ProgramItem[];
}

export interface ProgramSection extends BaseSection {
  title?: string;
  days?: ProgramDay[];
}

export interface OfferSection extends BaseSection {
  title?: string;
  price?: string | null;
  originalPrice?: string | null;
  description?: string | null;
  features?: string[];
  deadline?: string | null;
  ctaText?: string | null;
  ctaLink?: string | null;
}

export interface ContactSection extends BaseSection {
  title?: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  hours?: string | null;
  whatsapp?: {
    enabled?: boolean;
    number?: string | null;
    prefilledMessage?: string | null;
  };
  socials?: {
    facebook?: string | null;
    instagram?: string | null;
    linkedin?: string | null;
    tiktok?: string | null;
    x?: string | null;
  };
  showMap?: boolean;
  showForm?: boolean;
}

export interface FooterSection extends BaseSection {
  legalMentions?: string | null;
  showSocials?: boolean;
}

/** Map section → contenu. Une section absente est traitée comme `visible: false`. */
export interface SiteSections {
  hero?: HeroSection;
  about?: AboutSection;
  services?: ServicesSection;
  gallery?: GallerySection;
  testimonials?: TestimonialsSection;
  team?: TeamSection;
  countdown?: CountdownSection;
  program?: ProgramSection;
  offer?: OfferSection;
  contact?: ContactSection;
  footer?: FooterSection;
}

/** Type d'une section donnée, dérivé de sa clé. */
export type SectionOf<K extends SectionKey> = NonNullable<SiteSections[K]>;

export interface SiteSeo {
  title?: string;
  description?: string;
  keywords?: string[];
}

export interface SiteDeployment {
  provider?: DeploymentProvider;
  status?: DeploymentStatus;
  url?: string | null;
  deploymentId?: string | null;
  lastDeployedAt?: string | null;
  error?: string | null;
}

export interface LighthouseScores {
  performance?: number;
  accessibility?: number;
  bestPractices?: number;
  seo?: number;
}

export interface CoreWebVitals {
  lcpMs?: number;
  inpMs?: number;
  cls?: number;
}

export interface SitePerformance {
  lastCheckedAt?: string | null;
  lighthouse?: LighthouseScores;
  coreWebVitals?: CoreWebVitals;
  totalPageWeightKb?: number;
}

/** La source de vérité d'un site généré. */
export interface SiteSchema {
  projectId: string;
  version?: number;
  createdAt?: string;
  updatedAt?: string;
  meta: SiteMeta;
  theme: SiteTheme;
  templateId: string;
  /**
   * Ordre de RENDU des sections. `sections[key].visible` fait autorité pour
   * l'affichage : une section peut rester dans l'ordre tout en étant masquée.
   * Cf. `visibleSections()` — l'unique façon correcte de dériver le rendu.
   */
  sectionOrder: SectionKey[];
  sections: SiteSections;
  seo?: SiteSeo;
  deployment?: SiteDeployment;
  performance?: SitePerformance;
}

/** Entrée de `category-defaults.json`. */
export interface CategoryDefault {
  sectionOrder: SectionKey[];
  emphasis: string;
}

/** Entrée de `palettes.json` — palettes pré-approuvées imposées au LLM. */
export interface Palette {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontHeading: string;
  fontBody: string;
  style: string;
  suitedFor: Category[];
}
