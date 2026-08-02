import {
  CATEGORY_DEFAULTS,
  PALETTES,
  ALL_SECTION_KEYS,
  type Category,
  type SectionKey,
  type SiteSchema,
  type SiteSections,
} from '@svia/schema';

import type { Brief } from './brief';

/**
 * Générateur LOCAL de `SiteSchema` à partir d'un brief.
 *
 * ⚠️  C'est un bouchon, pas le produit. Il tient exactement le rôle que le
 *     moteur IA de la Personne 3 tiendra : brief → JSON structuré valide.
 *     Il existe pour que le dashboard soit testable en isolation dès H0,
 *     comme prévu dans le document (« teste avec un JSON factice »).
 *
 *     Quand l'endpoint réel répond, `lib/api.ts` cesse d'appeler cette
 *     fonction — rien d'autre ne change dans l'application.
 */

/** Hash stable : deux générations du même brief donnent le même site. */
function seedFrom(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function pick<T>(items: readonly T[], seed: number, offset = 0): T {
  return items[(seed + offset) % items.length];
}

export function makeProjectId(seed = Date.now()): string {
  const base = seed.toString(36) + Math.random().toString(36).slice(2, 6);
  return `proj_${base.replace(/[^a-z0-9]/g, '').slice(0, 12).padEnd(6, '0')}`;
}

const DIACRITICS = /[\u0300-\u036f]/g;

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

const HEADLINES: Record<Category, string[]> = {
  'commerce-local': [
    'Un savoir-faire local, au service de vos projets',
    'La qualité artisanale, tout près de chez vous',
    'Fait main, pensé pour durer',
  ],
  corporate: [
    "Accompagner les entreprises vers l'excellence",
    'Votre partenaire de croissance durable',
    'Des décisions éclairées, des résultats mesurables',
  ],
  'freelance-pro': [
    'Une expertise engagée à vos côtés',
    'Un accompagnement rigoureux, de bout en bout',
    'La compétence au service de vos intérêts',
  ],
  evenementiel: [
    'Un rendez-vous à ne pas manquer',
    'Trois jours pour tout changer',
    "L'événement qui rassemble",
  ],
  'landing-page': [
    "Profitez de l'offre avant qu'elle ne disparaisse",
    'Une offre pensée pour vous, pour un temps limité',
    'Passez à l’action dès aujourd’hui',
  ],
  portfolio: ['Un regard, une signature', 'Sélection de travaux récents', 'Le détail avant tout'],
};

const CTA: Record<Category, string> = {
  'commerce-local': 'Demander un devis',
  corporate: 'Prendre rendez-vous',
  'freelance-pro': 'Prendre rendez-vous',
  evenementiel: "S'inscrire",
  'landing-page': 'Je réserve maintenant',
  portfolio: 'Me contacter',
};

const SERVICE_ICONS = ['hammer', 'sparkles', 'layout', 'target', 'bar-chart', 'briefcase', 'users', 'compass'];

function serviceItems(brief: Brief, seed: number) {
  const sector = brief.sector.replace(/-/g, ' ');
  const base = [
    { name: 'Prestation sur mesure', description: `Une réponse conçue pour votre besoin en ${sector}.` },
    { name: 'Accompagnement', description: 'Un suivi du premier échange jusqu’à la livraison.' },
    { name: 'Conseil et diagnostic', description: 'Un état des lieux clair avant tout engagement.' },
  ];
  return base.map((item, index) => ({
    id: `srv_${String(index + 1).padStart(2, '0')}`,
    name: item.name,
    description: item.description,
    icon: pick(SERVICE_ICONS, seed, index * 3),
  }));
}

function unsplashImage(query: string, alt: string) {
  // Le LLM produit des mots-clés ; l'URL est résolue côté backend (Personne 2)
  // via l'API Unsplash. Tant qu'elle est nulle, la preview affiche un cadre
  // explicite plutôt qu'une image cassée.
  return { source: 'unsplash' as const, query, url: null, alt };
}

function userImage(photo: { url: string; alt: string }, fallbackAlt: string) {
  return { source: 'user_upload' as const, query: null, url: photo.url, alt: photo.alt || fallbackAlt };
}

/** Construit un site complet et valide à partir du brief. */
export function generateSiteFromBrief(brief: Brief): SiteSchema {
  const seed = seedFrom(`${brief.businessName}|${brief.category}|${brief.sector}`);
  const category = brief.category;
  const palette = PALETTES.find((p) => p.id === brief.paletteId) ?? PALETTES[0];
  const sectionOrder = [...CATEGORY_DEFAULTS[category].sectionOrder] as SectionKey[];
  const sectorWords = brief.sector.replace(/-/g, ' ');
  const city = brief.contact.address.split(',').slice(-2, -1)[0]?.trim() || 'Cotonou';

  // Les photos de l'utilisateur priment sur la banque d'images : la première
  // porte l'accueil, le reste alimente la galerie. Unsplash ne comble que ce
  // qui manque.
  const photos = brief.photos ?? [];
  const heroPhoto = photos[0];
  const galleryPhotos = photos.slice(1).length > 0 ? photos.slice(1) : photos;
  const galleryCount = category === 'portfolio' ? 6 : 4;

  const sections: SiteSections = {
    hero: {
      visible: true,
      headline: pick(HEADLINES[category], seed),
      subheadline: brief.description.split(/(?<=\.)\s+/)[0]?.slice(0, 155) || null,
      ctaText: CTA[category],
      ctaLink: '#contact',
      image: heroPhoto
        ? userImage(heroPhoto, `${brief.businessName} — ${sectorWords}`)
        : unsplashImage(`${sectorWords} professional`, `Illustration — ${sectorWords}`),
    },

    about: {
      visible: true,
      title: category === 'corporate' ? 'Notre mission' : 'À propos',
      content: brief.description.trim(),
      image: unsplashImage(`${sectorWords} team at work`, `${brief.businessName} au travail`),
      ...(category === 'corporate'
        ? {
            stats: [
              { label: 'Clients accompagnés', value: `${40 + (seed % 160)}+` },
              { label: "Années d'expérience", value: `${3 + (seed % 15)}` },
              { label: "Pays d'intervention", value: `${1 + (seed % 5)}` },
            ],
          }
        : {}),
    },

    services: {
      visible: true,
      title: category === 'freelance-pro' ? "Domaines d'intervention" : 'Nos services',
      items: serviceItems(brief, seed),
    },

    gallery: {
      visible: true,
      title: category === 'portfolio' ? 'Sélection de travaux' : 'Nos réalisations',
      layout: category === 'portfolio' ? 'masonry' : 'grid',
      images:
        galleryPhotos.length > 0
          ? galleryPhotos.map((photo, index) => userImage(photo, `Réalisation ${index + 1}`))
          : Array.from({ length: galleryCount }, (_, index) =>
              unsplashImage(`${sectorWords} work ${index + 1}`, `Réalisation ${index + 1}`),
            ),
    },

    testimonials: {
      visible: true,
      title: 'Ils nous font confiance',
      items: [
        {
          author: 'Client particulier',
          role: null,
          content: 'Un travail soigné, livré dans les délais annoncés. Je recommande sans hésiter.',
          rating: 5,
        },
        {
          author: 'Cliente professionnelle',
          role: 'Responsable achats',
          content: 'Des échanges clairs du début à la fin, et un résultat parfaitement conforme.',
          rating: 5,
        },
      ],
    },

    team: {
      visible: true,
      title: 'Notre équipe',
      members: [
        {
          name: brief.businessName.split(' ').slice(0, 2).join(' '),
          role: 'Direction',
          bio: null,
          image: unsplashImage('professional portrait office', 'Portrait de la direction'),
        },
      ],
    },

    countdown: {
      visible: true,
      label: "L'événement commence dans",
      targetDate: new Date(Date.now() + 45 * 864e5).toISOString(),
    },

    program: {
      visible: true,
      title: 'Programme',
      days: [
        {
          date: new Date(Date.now() + 45 * 864e5).toISOString().slice(0, 10),
          label: 'Jour 1',
          items: [
            { time: '09:00', title: 'Ouverture', description: "Accueil et discours d'ouverture.", speaker: null },
            { time: '11:00', title: 'Table ronde', description: 'Échanges avec les intervenants.', speaker: null },
            { time: '15:00', title: 'Ateliers', description: 'Sessions pratiques en petits groupes.', speaker: null },
          ],
        },
      ],
    },

    offer: {
      visible: true,
      title: "L'offre du moment",
      price: '25 000 FCFA',
      originalPrice: '40 000 FCFA',
      description: brief.description.trim().slice(0, 180),
      features: ['Prise en charge complète', 'Livraison sous 48 h', 'Satisfait ou repris'],
      deadline: new Date(Date.now() + 14 * 864e5).toISOString(),
      ctaText: CTA[category],
      ctaLink: '#contact',
    },

    contact: {
      visible: true,
      title: 'Contact',
      phone: brief.contact.phone || null,
      email: brief.contact.email || null,
      address: brief.contact.address || null,
      hours: category === 'commerce-local' ? 'Lundi – Samedi, 8h – 18h' : null,
      whatsapp: {
        enabled: Boolean(brief.contact.whatsapp),
        number: brief.contact.whatsapp || null,
        prefilledMessage: `Bonjour ${brief.businessName}, je vous contacte depuis votre site.`,
      },
      socials: {
        facebook: brief.contact.facebook || null,
        instagram: brief.contact.instagram || null,
        linkedin: brief.contact.linkedin || null,
        tiktok: null,
        x: null,
      },
      showMap: Boolean(brief.contact.address),
      showForm: category !== 'landing-page',
    },

    footer: {
      visible: true,
      legalMentions: `${brief.businessName} © ${new Date().getFullYear()}. Tous droits réservés.`,
      showSocials: true,
    },
  };

  // Les sections hors de la catégorie ne sont pas supprimées : elles sont
  // masquées, pour que l'utilisateur puisse les réactiver d'un clic sans
  // que le schéma change de forme d'une catégorie à l'autre.
  const active = new Set(sectionOrder);
  for (const key of ALL_SECTION_KEYS) {
    if (!active.has(key) && sections[key]) {
      (sections[key] as { visible?: boolean }).visible = false;
    }
  }

  const now = new Date().toISOString();

  return {
    projectId: makeProjectId(),
    version: 1,
    createdAt: now,
    updatedAt: now,
    meta: {
      businessName: brief.businessName.trim(),
      category,
      sector: brief.sector.trim(),
      tagline: brief.description.trim().split(/(?<=\.)\s+/)[0]?.slice(0, 138) || null,
      tone: brief.tone,
      language: 'fr',
      logo: brief.logoUrl ? { source: 'user_upload', url: brief.logoUrl, alt: brief.businessName, query: null } : null,
    },
    theme: {
      paletteId: palette.id,
      primaryColor: palette.primaryColor,
      secondaryColor: palette.secondaryColor,
      accentColor: palette.accentColor,
      fontHeading: palette.fontHeading,
      fontBody: palette.fontBody,
      style: palette.style,
    },
    templateId: brief.templateId,
    sectionOrder,
    sections,
    seo: {
      title: `${brief.businessName} — ${sectorWords} à ${city}`.slice(0, 70),
      description: brief.description.trim().slice(0, 168),
      keywords: [sectorWords, brief.businessName.toLowerCase(), city.toLowerCase(), slugify(category)].filter(Boolean),
    },
    deployment: {
      provider: 'wayhost',
      status: 'idle',
      url: null,
      deploymentId: null,
      lastDeployedAt: null,
      error: null,
    },
  };
}

/** Sous-domaine proposé au déploiement. */
export function suggestSubdomain(site: SiteSchema): string {
  return slugify(site.meta.businessName) || site.projectId;
}
