import {
  PALETTES,
  SECTION_LABELS,
  type SectionKey,
  type SiteDeployment,
  type SitePerformance,
  type SiteSchema,
} from '@svia/schema';

import type { Brief } from './brief';
import { generateSiteFromBrief } from './generate';
import { processImageFile } from './images';

/**
 * Couture entre le dashboard (Personne 1) et le reste de l'équipe.
 *
 * Chaque fonction possède deux chemins :
 *   · le chemin RÉEL  — appel HTTP à une Edge Function Supabase (Personne 2),
 *     qui orchestre le moteur IA (Personne 3) et le déploiement (Personne 4) ;
 *   · le chemin MOCK  — une simulation locale, utilisée tant que le premier
 *     n'existe pas, pour que le dashboard soit démontrable dès H0.
 *
 * Basculer de l'un à l'autre = passer `NEXT_PUBLIC_USE_MOCKS` à "false".
 * Aucun composant de l'application n'a besoin d'être touché.
 */

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false';
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function callFunction<T>(name: string, body: unknown): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Edge Function "${name}" a répondu ${response.status}. ${detail}`.trim());
  }

  return (await response.json()) as T;
}

// ── Génération ───────────────────────────────────────────────────────────

/** Brief → JSON structuré. Contrepartie de `packages/ai-engine` (Personne 3). */
export async function generateSite(brief: Brief): Promise<SiteSchema> {
  if (!USE_MOCKS) return callFunction<SiteSchema>('generate-site', { brief });

  // Latence simulée : Groq répond en ~1 s, autant que la démo y ressemble.
  await wait(1400);
  return generateSiteFromBrief(brief);
}

// ── Images fournies par l'utilisateur ────────────────────────────────────

export interface UploadedImage {
  url: string;
  width: number;
  height: number;
  bytes: number;
  originalBytes: number;
}

/**
 * Téléverse une image choisie par l'utilisateur et renvoie son URL publique.
 *
 * Le redimensionnement se fait toujours côté navigateur — c'est ce qui évite
 * d'envoyer 12 Mo depuis un téléphone. Seule la destination change :
 *
 *   · réel  → Supabase Storage, bucket `projects`, chemin
 *             `<projectId>/<horodatage>-<nom>` (Personne 2) ;
 *   · mock  → une data URL, stockée telle quelle dans le JSON du projet.
 *
 * Dans les deux cas l'appelant reçoit une URL utilisable dans `image.url`,
 * et le reste de l'application n'a pas à savoir laquelle des deux c'est.
 */
export async function uploadImage(file: File, projectId: string): Promise<UploadedImage> {
  const processed = await processImageFile(file, { maxEdge: 1600, quality: 0.78 });

  if (!USE_MOCKS) {
    const path = `${projectId}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, '-')}`;
    const blob = await (await fetch(processed.dataUrl)).blob();

    const response = await fetch(
      `${SUPABASE_URL}/storage/v1/object/projects/${encodeURI(path)}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': processed.mimeType,
          'x-upsert': 'true',
        },
        body: blob,
      },
    );

    if (!response.ok) {
      const detail = await response.text().catch(() => '');
      throw new Error(`Le téléversement a échoué (${response.status}). ${detail}`.trim());
    }

    return {
      url: `${SUPABASE_URL}/storage/v1/object/public/projects/${encodeURI(path)}`,
      width: processed.width,
      height: processed.height,
      bytes: processed.bytes,
      originalBytes: processed.originalBytes,
    };
  }

  await wait(450);
  return {
    url: processed.dataUrl,
    width: processed.width,
    height: processed.height,
    bytes: processed.bytes,
    originalBytes: processed.originalBytes,
  };
}

// ── Édition par prompt ───────────────────────────────────────────────────

export interface PromptEditResult {
  site: SiteSchema;
  /** Ce que le modèle dit avoir changé — affiché dans le fil de l'éditeur. */
  summary: string;
}

const TONE_REWRITES: { match: RegExp; tone: string; label: string }[] = [
  { match: /dynamiq|punch|énerg|energ|percut/i, tone: 'moderne-dynamique', label: 'plus dynamique' },
  { match: /chaleur|convivial|proche|humain/i, tone: 'proche-convivial', label: 'plus chaleureux' },
  { match: /sérieux|serieux|rassur|profession|sobre/i, tone: 'professionnel-rassurant', label: 'plus rassurant' },
  { match: /luxe|luxueux|premium|haut de gamme|raffin/i, tone: 'luxueux-raffine', label: 'plus haut de gamme' },
  { match: /épur|epur|minimal|artistiq/i, tone: 'artistique-epure', label: 'plus épuré' },
];

const SECTION_ALIASES: Record<string, SectionKey> = {
  accueil: 'hero',
  hero: 'hero',
  propos: 'about',
  presentation: 'about',
  service: 'services',
  services: 'services',
  prestation: 'services',
  galerie: 'gallery',
  photo: 'gallery',
  realisation: 'gallery',
  temoignage: 'testimonials',
  avis: 'testimonials',
  equipe: 'team',
  team: 'team',
  rebours: 'countdown',
  compte: 'countdown',
  programme: 'program',
  offre: 'offer',
  prix: 'offer',
  contact: 'contact',
  pied: 'footer',
  footer: 'footer',
};

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Édition conversationnelle du JSON.
 *
 * Le mock couvre les intentions les plus fréquentes en démo — ton, couleurs,
 * affichage d'une section, longueur des textes. Le vrai prompt d'édition
 * (`packages/ai-engine/prompts/edit-site.md`) reçoit le JSON complet et
 * renvoie le JSON modifié : même signature, même contrat.
 */
export async function editSiteWithPrompt(site: SiteSchema, instruction: string): Promise<PromptEditResult> {
  if (!USE_MOCKS) return callFunction<PromptEditResult>('edit-site', { site, instruction });

  await wait(1100);

  const next = structuredClone(site);
  const text = normalize(instruction);
  const changes: string[] = [];

  // 1. Ton
  const toneRule = TONE_REWRITES.find((rule) => rule.match.test(instruction));
  if (toneRule) {
    next.meta.tone = toneRule.tone;
    changes.push(`ton ajusté (${toneRule.label})`);
  }

  // 2. Palette — on reste dans la liste pré-approuvée, jamais de couleur libre.
  const COLOR_HINTS: { match: RegExp; paletteId: string }[] = [
    { match: /bleu/, paletteId: 'corporate-blue-01' },
    { match: /vert/, paletteId: 'green-nature-07' },
    { match: /rouge|vif/, paletteId: 'vibrant-warm-05' },
    { match: /terre|terracotta|orange|ocre/, paletteId: 'terracotta-sud-06' },
    { match: /noir|blanc|monochrome|sobre/, paletteId: 'minimal-mono-02' },
    { match: /bois|chaud|marron/, paletteId: 'warm-craft-04' },
  ];
  const colorRule = COLOR_HINTS.find((rule) => rule.match.test(text));
  if (colorRule && /couleur|palette|thème|theme|ambiance/.test(text)) {
    const palette = PALETTES.find((p) => p.id === colorRule.paletteId);
    if (palette && palette.id !== next.theme.paletteId) {
      next.theme = {
        paletteId: palette.id,
        primaryColor: palette.primaryColor,
        secondaryColor: palette.secondaryColor,
        accentColor: palette.accentColor,
        fontHeading: palette.fontHeading,
        fontBody: palette.fontBody,
        style: palette.style,
      };
      changes.push(`palette remplacée par « ${palette.name} »`);
    }
  }

  // 3. Affichage d'une section
  const hide = /(masqu|cach|enlev|supprim|retir)/.test(text);
  const show = /(affich|montr|ajout|active|remet)/.test(text);
  if (hide || show) {
    for (const [alias, key] of Object.entries(SECTION_ALIASES)) {
      if (!text.includes(alias)) continue;
      next.sections[key] = { ...(next.sections[key] ?? {}), visible: show && !hide } as never;
      if (show && !hide && !next.sectionOrder.includes(key)) {
        next.sectionOrder = [...next.sectionOrder, key];
      }
      changes.push(`section « ${SECTION_LABELS[key]} » ${hide ? 'masquée' : 'affichée'}`);
      break;
    }
  }

  // 4. Longueur des textes
  if (/(raccourc|plus court|condens|resum)/.test(text)) {
    const about = next.sections.about;
    if (about?.content) {
      about.content = about.content.split(/(?<=\.)\s+/).slice(0, 2).join(' ');
      changes.push('texte « À propos » raccourci');
    }
  }

  if (changes.length === 0) {
    return {
      site,
      summary:
        "Instruction comprise mais aucune modification sûre n'a pu en être déduite. Reformulez en nommant ce qui doit changer (ton, couleurs, une section précise), ou modifiez directement dans le panneau de gauche.",
    };
  }

  next.updatedAt = new Date().toISOString();
  return { site: next, summary: `${changes.join(', ')}.` };
}

// ── Inspiration par URL ──────────────────────────────────────────────────

export interface StyleInspiration {
  paletteId: string;
  paletteName: string;
  dominantColors: string[];
  fontHeading: string;
  mood: string;
}

/** Scraping léger d'un site que l'utilisateur aime (Cheerio + node-vibrant, Personne 3). */
export async function extractStyleFromUrl(url: string): Promise<StyleInspiration> {
  if (!USE_MOCKS) return callFunction<StyleInspiration>('extract-style', { url });

  await wait(1600);

  // Choix déterministe à partir du domaine : la même URL donne toujours la
  // même proposition, ce qui rend la démo reproductible.
  let hash = 0;
  for (const char of url) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const palette = PALETTES[hash % PALETTES.length];

  return {
    paletteId: palette.id,
    paletteName: palette.name,
    dominantColors: [palette.primaryColor, palette.accentColor, palette.secondaryColor],
    fontHeading: palette.fontHeading,
    mood: palette.style,
  };
}

// ── Déploiement ──────────────────────────────────────────────────────────

export type DeployStage = 'queued' | 'building' | 'deploying' | 'measuring' | 'done';

export const DEPLOY_STAGE_LABELS: Record<DeployStage, string> = {
  queued: 'Validation du JSON',
  building: 'Build Astro du site',
  deploying: 'Envoi vers Wayhost',
  measuring: 'Mesure PageSpeed Insights',
  done: 'En ligne',
};

/**
 * Pipeline de déploiement.
 *
 * Côté réel, une seule Edge Function orchestre tout (injection du JSON dans
 * le template → build → API Wayhost → PageSpeed) ; le dashboard n'affiche
 * que l'avancement. Le mock reproduit les mêmes étapes pour que l'UI soit
 * développée et réglée avant que le pipeline existe.
 */
export async function deploySite(
  site: SiteSchema,
  onStage?: (stage: DeployStage) => void,
): Promise<{ deployment: SiteDeployment; performance: SitePerformance }> {
  if (!USE_MOCKS) {
    onStage?.('queued');
    return callFunction<{ deployment: SiteDeployment; performance: SitePerformance }>('deploy-site', {
      projectId: site.projectId,
    });
  }

  const stages: DeployStage[] = ['queued', 'building', 'deploying', 'measuring'];
  for (const stage of stages) {
    onStage?.(stage);
    await wait(stage === 'building' ? 1800 : 1100);
  }
  onStage?.('done');

  const slug =
    site.meta.businessName
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || site.projectId;

  const now = new Date().toISOString();

  return {
    deployment: {
      provider: site.deployment?.provider ?? 'wayhost',
      status: 'live',
      url: `https://${slug}.wayhost.app`,
      deploymentId: `dpl_${Math.random().toString(36).slice(2, 8)}`,
      lastDeployedAt: now,
      error: null,
    },
    performance: simulatePerformance(site, now),
  };
}

// ── Performance ──────────────────────────────────────────────────────────

/** Appel PageSpeed Insights après déploiement (Personne 4). */
export async function measurePerformance(site: SiteSchema): Promise<SitePerformance> {
  if (!USE_MOCKS) return callFunction<SitePerformance>('measure-performance', { projectId: site.projectId });
  await wait(1500);
  return simulatePerformance(site, new Date().toISOString());
}

/**
 * Scores simulés — mais pas au hasard.
 *
 * Ils varient selon ce que contient réellement le site : plus d'images pèsent
 * sur la performance, un `alt` manquant coûte de l'accessibilité, un SEO
 * incomplet coûte du SEO. L'UI est donc réglée sur des variations plausibles,
 * et non sur quatre 100 constants qui masqueraient les cas dégradés.
 */
function simulatePerformance(site: SiteSchema, at: string): SitePerformance {
  const images = [
    site.sections.hero?.image,
    site.sections.about?.image,
    ...(site.sections.gallery?.images ?? []),
    ...(site.sections.team?.members ?? []).map((member) => member.image),
  ].filter(Boolean);

  const imageCount = images.length;
  const missingAlt = images.filter((image) => !image?.alt).length;

  const weightKb = Math.round(120 + imageCount * 42);
  const performance = Math.max(60, Math.min(100, 100 - Math.max(0, imageCount - 4) * 2));
  const accessibility = Math.max(55, 98 - missingAlt * 7);
  const seo = Math.max(60, 100 - (site.seo?.title ? 0 : 12) - (site.seo?.description ? 0 : 10));

  return {
    lastCheckedAt: at,
    lighthouse: {
      performance,
      accessibility,
      bestPractices: 100,
      seo,
    },
    coreWebVitals: {
      lcpMs: Math.round(1200 + imageCount * 90),
      inpMs: Math.round(80 + imageCount * 4),
      cls: Number((0.01 + imageCount * 0.002).toFixed(3)),
    },
    totalPageWeightKb: weightKb,
  };
}

export const IS_MOCKED = USE_MOCKS;
