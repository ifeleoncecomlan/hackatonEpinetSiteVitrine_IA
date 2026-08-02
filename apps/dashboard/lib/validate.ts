import type { SiteSchema } from '@svia/schema';

export interface ValidationIssue {
  path: string;
  message: string;
}

/**
 * Valide un site contre `packages/schema/site-schema.json`.
 *
 * Ajv et le schéma sont chargés dynamiquement : ils ne pèsent sur le bundle
 * que si l'utilisateur ouvre réellement le contrôle du contrat. Le dashboard
 * valide avant d'envoyer au déploiement — mieux vaut un message clair ici
 * qu'un build Astro qui casse chez la Personne 4.
 */
export async function validateSite(site: unknown): Promise<ValidationIssue[]> {
  const [{ default: Ajv }, { default: addFormats }, { default: schema }] = await Promise.all([
    import('ajv'),
    import('ajv-formats'),
    import('@svia/schema/site-schema.json'),
  ]);

  const ajv = new Ajv({ allErrors: true, strict: false });
  addFormats(ajv);
  const validate = ajv.compile(schema);

  if (validate(site)) return [];

  return (validate.errors ?? []).map((error) => ({
    path: error.instancePath || '/',
    message: error.message ?? 'valeur invalide',
  }));
}

/** Contrôles de qualité qui ne relèvent pas du schéma mais du score Lighthouse. */
export function auditForLighthouse(site: SiteSchema): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!site.seo?.title) {
    issues.push({ path: '/seo/title', message: 'Titre SEO absent — pénalise le score SEO.' });
  }
  if (!site.seo?.description) {
    issues.push({ path: '/seo/description', message: 'Méta-description absente — pénalise le score SEO.' });
  }

  const hero = site.sections.hero;
  if (hero?.visible !== false && hero?.image && !hero.image.alt) {
    issues.push({
      path: '/sections/hero/image/alt',
      message: "Texte alternatif manquant — pénalise le score d'accessibilité.",
    });
  }

  site.sections.gallery?.images?.forEach((image, index) => {
    if (!image?.alt) {
      issues.push({
        path: `/sections/gallery/images/${index}/alt`,
        message: "Texte alternatif manquant sur une image de la galerie.",
      });
    }
  });

  site.sections.team?.members?.forEach((member, index) => {
    if (member.image && !member.image.alt) {
      issues.push({
        path: `/sections/team/members/${index}/image/alt`,
        message: 'Texte alternatif manquant sur une photo de membre.',
      });
    }
  });

  return issues;
}
