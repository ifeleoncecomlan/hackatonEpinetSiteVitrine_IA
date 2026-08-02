'use client';

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Contact,
  Link2,
  Loader2,
  Palette,
  Shapes,
  Sparkles,
  Store,
  Wand2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import {
  CATEGORIES,
  CATEGORY_DEFAULTS,
  CATEGORY_LABELS,
  SECTION_LABELS,
  type Category,
} from '@svia/schema';

import { PalettePicker } from '@/components/brief/palette-picker';
import { TemplateCard } from '@/components/templates/template-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/field';
import { ImageDrop, UploadedPreview } from '@/components/ui/image-drop';
import { PageHeader } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { extractStyleFromUrl, generateSite } from '@/lib/api';
import { makeProjectId } from '@/lib/generate';
import {
  SECTOR_SUGGESTIONS,
  TONES,
  TONE_LABELS,
  emptyBrief,
  validateBriefStep,
  type Brief,
  type BriefErrors,
} from '@/lib/brief';
import { cn } from '@/lib/cn';
import { addProject } from '@/lib/store';
import { defaultTemplateFor, templatesForCategory } from '@/lib/templates';

const STEPS = [
  { title: 'Activité', hint: 'Qui vous êtes, ce que vous faites', icon: Store },
  { title: 'Structure', hint: 'La forme du site', icon: Shapes },
  { title: 'Style', hint: 'Couleurs, ton, inspiration', icon: Palette },
  { title: 'Coordonnées', hint: 'Comment vous joindre', icon: Contact },
];

function Stepper({ current }: { current: number }) {
  return (
    <ol className="mb-8 flex flex-wrap gap-x-1 gap-y-2">
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        const Icon = step.icon;
        return (
          <li key={step.title} className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className={cn(
                'grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[11px] font-semibold transition-colors duration-200',
                done && 'border-accent bg-accent text-accent-fg',
                active && 'border-accent bg-accent-soft text-accent',
                !done && !active && 'border-line bg-surface text-ink-3',
              )}
            >
              {done ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
            </span>
            <span className="hidden min-w-0 sm:block">
              <span
                className={cn(
                  'block truncate text-[12.5px] leading-tight font-medium',
                  active ? 'text-ink' : 'text-ink-3',
                )}
              >
                {step.title}
              </span>
              <span className="block truncate text-[10.5px] text-ink-3">{step.hint}</span>
            </span>
            {index < STEPS.length - 1 && (
              <span
                className={cn(
                  'ml-1 hidden h-px flex-1 transition-colors duration-200 sm:block',
                  done ? 'bg-accent' : 'bg-line',
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Dossier de destination des images déposées avant que le projet existe.
 *
 * `makeProjectId()` tire au sort : l'appeler pendant le rendu donnerait une
 * valeur au serveur et une autre à l'hydratation. On rend donc une constante
 * jusqu'au montage — aucun téléversement ne peut avoir lieu avant, puisqu'il
 * faut d'abord un clic.
 */
function useDraftProjectId(): string {
  const [id, setId] = React.useState('proj_draft');
  React.useEffect(() => setId(makeProjectId()), []);
  return id;
}

export default function NewSitePage() {
  const router = useRouter();
  const { push } = useToast();
  const draftProjectId = useDraftProjectId();

  const [step, setStep] = React.useState(0);
  const [brief, setBrief] = React.useState<Brief>(emptyBrief);
  const [errors, setErrors] = React.useState<BriefErrors>({});
  const [generating, setGenerating] = React.useState(false);
  const [scraping, setScraping] = React.useState(false);
  const [inspiration, setInspiration] = React.useState<string | null>(null);

  const patch = React.useCallback((changes: Partial<Brief>) => {
    setBrief((current) => ({ ...current, ...changes }));
  }, []);

  const patchContact = React.useCallback((changes: Partial<Brief['contact']>) => {
    setBrief((current) => ({ ...current, contact: { ...current.contact, ...changes } }));
  }, []);

  /** Changer de catégorie réaligne le template : la structure prime sur le style. */
  function selectCategory(category: Category) {
    const template = defaultTemplateFor(category);
    patch({ category, templateId: template.id, paletteId: template.defaultPaletteId });
  }

  function goNext() {
    const found = validateBriefStep(step, brief);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      void handleGenerate();
    }
  }

  function goBack() {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleInspiration() {
    const found = validateBriefStep(2, brief);
    if (found.inspirationUrl) {
      setErrors(found);
      return;
    }
    if (!brief.inspirationUrl.trim()) return;

    setScraping(true);
    try {
      const style = await extractStyleFromUrl(brief.inspirationUrl.trim());
      patch({ paletteId: style.paletteId });
      setInspiration(
        `Palette « ${style.paletteName} » et titrage en ${style.fontHeading} retenus — ambiance ${style.mood}.`,
      );
      push({
        tone: 'success',
        title: 'Style extrait',
        description: 'Les couleurs dominantes ont été traduites en palette, pas copiées.',
      });
    } catch (error) {
      push({
        tone: 'error',
        title: "Analyse impossible",
        description: error instanceof Error ? error.message : 'Le site n’a pas pu être lu.',
      });
    } finally {
      setScraping(false);
    }
  }

  async function handleGenerate() {
    setGenerating(true);
    try {
      const site = await generateSite(brief);
      addProject(site);
      push({
        tone: 'success',
        title: 'Site généré',
        description: `${site.sectionOrder.length} sections construites à partir de votre brief.`,
      });
      router.push(`/projets/${site.projectId}`);
    } catch (error) {
      setGenerating(false);
      push({
        tone: 'error',
        title: 'La génération a échoué',
        description: error instanceof Error ? error.message : 'Erreur inconnue.',
      });
    }
  }

  if (generating) {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <div className="relative mb-6">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent/20" />
          <span className="relative grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-fg shadow-raised">
            <Wand2 className="h-6 w-6" />
          </span>
        </div>
        <h1 className="font-display text-2xl text-ink">Construction de votre site</h1>
        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-3">
          Le brief est transformé en JSON structuré, les sections de la catégorie «{' '}
          {CATEGORY_LABELS[brief.category]} » sont remplies, puis injectées dans le modèle.
        </p>
        <div className="mt-6 flex items-center gap-2 text-[12.5px] text-ink-3">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Quelques secondes…
        </div>
      </div>
    );
  }

  const templates = templatesForCategory(brief.category);

  return (
    <div className="mx-auto max-w-4xl px-5 py-8 sm:px-8 lg:py-10">
      <PageHeader
        eyebrow="Nouveau site"
        title="Parlez-nous de votre activité"
        description="Vous ne codez rien. Quatre écrans suffisent pour produire un site vitrine complet, sa structure, ses textes et ses couleurs."
      />

      <Stepper current={step} />

      <div className="animate-[var(--animate-fade-up)] rounded-lg border border-line bg-surface p-5 shadow-card sm:p-6">
        {/* ── Étape 1 — Activité ─────────────────────────────── */}
        {step === 0 && (
          <div className="flex flex-col gap-5">
            <Field
              label="Nom de l'entreprise"
              htmlFor="businessName"
              error={errors.businessName}
              help="Il devient le titre du site et la base de son adresse."
            >
              <Input
                id="businessName"
                value={brief.businessName}
                onChange={(event) => patch({ businessName: event.target.value })}
                placeholder="Menuiserie Excellence"
                autoFocus
              />
            </Field>

            <Field
              label="Secteur d'activité"
              htmlFor="sector"
              error={errors.sector}
              help="Le métier. Il pilote le vocabulaire, le ton et les mots-clés d'images — pas la structure du site."
            >
              <Input
                id="sector"
                value={brief.sector}
                onChange={(event) => patch({ sector: event.target.value })}
                placeholder="artisan-bois"
                list="sector-suggestions"
              />
              <datalist id="sector-suggestions">
                {SECTOR_SUGGESTIONS[brief.category].map((suggestion) => (
                  <option key={suggestion} value={suggestion} />
                ))}
              </datalist>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {SECTOR_SUGGESTIONS[brief.category].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => patch({ sector: suggestion })}
                    className="rounded-full border border-line px-2 py-0.5 text-[11px] text-ink-3 transition-colors hover:border-accent hover:text-accent"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </Field>

            <Field
              label="Votre activité en quelques phrases"
              htmlFor="description"
              hint={`${brief.description.trim().length} caractères`}
              error={errors.description}
              help="C'est la matière première du texte généré : plus c'est concret, meilleur est le résultat."
            >
              <Textarea
                id="description"
                rows={5}
                value={brief.description}
                onChange={(event) => patch({ description: event.target.value })}
                placeholder="Nous fabriquons des meubles sur mesure à Cotonou depuis 2014, à partir d'essences locales. Nous intervenons aussi en restauration de meubles anciens et en agencement de cuisines."
              />
            </Field>
          </div>
        )}

        {/* ── Étape 2 — Structure ────────────────────────────── */}
        {step === 1 && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="font-display text-lg text-ink">Quel type de site ?</h2>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-3">
                C&apos;est ce choix qui décide des sections présentes et de leur ordre. Un artisan a
                besoin d&apos;une galerie et d&apos;un contact immédiat ; un cabinet de conseil, de
                chiffres clés et d&apos;une équipe.
              </p>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {CATEGORIES.map((category) => {
                  const selected = brief.category === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => selectCategory(category)}
                      aria-pressed={selected}
                      className={cn(
                        'rounded-md border p-3.5 text-left transition-[border-color,box-shadow] duration-150',
                        selected
                          ? 'border-accent bg-accent-soft/40 ring-2 ring-[var(--ring)]'
                          : 'border-line hover:border-line-strong',
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[13.5px] font-medium text-ink">
                          {CATEGORY_LABELS[category]}
                        </span>
                        {selected && <Check className="h-4 w-4 shrink-0 text-accent" />}
                      </span>
                      <span className="mt-1 block text-[11.5px] leading-relaxed text-ink-3">
                        {CATEGORY_DEFAULTS[category].emphasis}
                      </span>
                      <span className="mt-2 flex flex-wrap gap-1">
                        {CATEGORY_DEFAULTS[category].sectionOrder.slice(0, 4).map((key) => (
                          <span
                            key={key}
                            className="rounded-xs bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-ink-3"
                          >
                            {SECTION_LABELS[key]}
                          </span>
                        ))}
                        {CATEGORY_DEFAULTS[category].sectionOrder.length > 4 && (
                          <span className="px-1 text-[10px] text-ink-3">
                            +{CATEGORY_DEFAULTS[category].sectionOrder.length - 4}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display text-lg text-ink">Modèle</h2>
                <Badge tone="accent">{templates.length} proposé{templates.length > 1 ? 's' : ''}</Badge>
              </div>
              <p className="mt-1 text-[13px] text-ink-3">
                Filtrés sur la catégorie choisie. La vignette montre la structure, pas le contenu.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {templates.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    selected={brief.templateId === template.id}
                    paletteId={brief.paletteId}
                    onSelect={(selected) => patch({ templateId: selected.id })}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Étape 3 — Style ────────────────────────────────── */}
        {step === 2 && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="font-display text-lg text-ink">Ton du contenu</h2>
              <p className="mt-1 text-[13px] text-ink-3">
                Il oriente l&apos;écriture des textes générés.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {TONES.map((tone) => (
                  <button
                    key={tone}
                    type="button"
                    onClick={() => patch({ tone })}
                    aria-pressed={brief.tone === tone}
                    className={cn(
                      'rounded-full border px-3 py-1.5 text-[12.5px] transition-colors duration-150',
                      brief.tone === tone
                        ? 'border-accent bg-accent-soft font-medium text-accent'
                        : 'border-line text-ink-3 hover:border-line-strong hover:text-ink',
                    )}
                  >
                    {TONE_LABELS[tone]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-display text-lg text-ink">Palette</h2>
              <p className="mt-1 text-[13px] text-ink-3">
                Choisie dans une liste pré-approuvée — ni le modèle ni l&apos;utilisateur ne peuvent
                produire une combinaison incohérente.
              </p>
              <div className="mt-3">
                <PalettePicker
                  value={brief.paletteId}
                  onChange={(paletteId) => patch({ paletteId })}
                  category={brief.category}
                />
              </div>
            </div>

            <div className="rounded-md border border-dashed border-line bg-surface-2/40 p-4">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-accent" />
                <h2 className="text-[13.5px] font-medium text-ink">
                  Un site dont vous aimez l&apos;allure ?
                </h2>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-3">
                Nous en extrayons les couleurs dominantes et la typographie pour les traduire en
                palette — jamais le code ni la mise en page. Le résultat s&apos;en inspire, il ne le
                copie pas.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <div className="flex-1">
                  <Input
                    value={brief.inspirationUrl}
                    onChange={(event) => patch({ inspirationUrl: event.target.value })}
                    placeholder="https://exemple.com"
                    aria-label="Adresse du site d'inspiration"
                    inputMode="url"
                  />
                  {errors.inspirationUrl && (
                    <p className="mt-1 text-[12px] text-danger">{errors.inspirationUrl}</p>
                  )}
                </div>
                <Button
                  variant="secondary"
                  onClick={handleInspiration}
                  loading={scraping}
                  disabled={!brief.inspirationUrl.trim()}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Analyser
                </Button>
              </div>
              {inspiration && (
                <p className="animate-[var(--animate-fade-in)] mt-2.5 text-[12.5px] text-accent">
                  {inspiration}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ── Étape 4 — Coordonnées ──────────────────────────── */}
        {step === 3 && (
          <div className="flex flex-col gap-5">
            <p className="text-[13px] leading-relaxed text-ink-3">
              Tout est facultatif — mais un site vitrine sans moyen de contact rate sa raison
              d&apos;être. Les champs laissés vides ne créent simplement pas la ligne correspondante.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Téléphone" htmlFor="phone">
                <Input
                  id="phone"
                  value={brief.contact.phone}
                  onChange={(event) => patchContact({ phone: event.target.value })}
                  placeholder="+229 01 97 00 00 00"
                  inputMode="tel"
                />
              </Field>

              <Field
                label="WhatsApp"
                htmlFor="whatsapp"
                help="Affiche un bouton de contact direct — décisif pour le commerce local."
              >
                <Input
                  id="whatsapp"
                  value={brief.contact.whatsapp}
                  onChange={(event) => patchContact({ whatsapp: event.target.value })}
                  placeholder="+2290197000000"
                  inputMode="tel"
                />
              </Field>

              <Field label="E-mail" htmlFor="email" error={errors.email}>
                <Input
                  id="email"
                  type="email"
                  value={brief.contact.email}
                  onChange={(event) => patchContact({ email: event.target.value })}
                  placeholder="contact@exemple.bj"
                />
              </Field>

              <Field label="Adresse" htmlFor="address" help="Active la carte dans la section contact.">
                <Input
                  id="address"
                  value={brief.contact.address}
                  onChange={(event) => patchContact({ address: event.target.value })}
                  placeholder="Quartier Fidjrossè, Cotonou, Bénin"
                />
              </Field>

              <Field label="Facebook" htmlFor="facebook">
                <Input
                  id="facebook"
                  value={brief.contact.facebook}
                  onChange={(event) => patchContact({ facebook: event.target.value })}
                  placeholder="https://facebook.com/…"
                />
              </Field>

              <Field label="Instagram" htmlFor="instagram">
                <Input
                  id="instagram"
                  value={brief.contact.instagram}
                  onChange={(event) => patchContact({ instagram: event.target.value })}
                  placeholder="https://instagram.com/…"
                />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-[minmax(0,14rem)_1fr]">
              <div className="flex flex-col gap-1.5">
                <span className="text-[13px] font-medium text-ink">Logo</span>
                {brief.logoUrl ? (
                  <UploadedPreview
                    url={brief.logoUrl}
                    alt="Logo"
                    onRemove={() => patch({ logoUrl: null })}
                  />
                ) : null}
                <ImageDrop
                  compact
                  projectId={draftProjectId}
                  label={brief.logoUrl ? 'Remplacer' : 'Choisir un logo'}
                  onUploaded={([result]) => result && patch({ logoUrl: result.url })}
                />
                <p className="text-[12px] leading-relaxed text-ink-3">Optionnel.</p>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] font-medium text-ink">Vos photos</span>
                  <span className="text-[11px] text-ink-3">
                    {brief.photos.length > 0
                      ? `${brief.photos.length} photo${brief.photos.length > 1 ? 's' : ''}`
                      : 'facultatif'}
                  </span>
                </div>

                {brief.photos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {brief.photos.map((photo, index) => (
                      <UploadedPreview
                        key={photo.url.slice(-32) + index}
                        url={photo.url}
                        alt={photo.alt}
                        onRemove={() =>
                          patch({ photos: brief.photos.filter((_, i) => i !== index) })
                        }
                      />
                    ))}
                  </div>
                )}

                <ImageDrop
                  multiple
                  projectId={draftProjectId}
                  label="Ajouter mes photos"
                  hint="Plusieurs à la fois. Elles sont réduites avant envoi."
                  onUploaded={(results) =>
                    patch({
                      photos: [
                        ...brief.photos,
                        ...results.map((result) => ({ url: result.url, alt: '' })),
                      ],
                    })
                  }
                />
                <p className="text-[12px] leading-relaxed text-ink-3">
                  La première illustre l&apos;accueil, les suivantes remplissent la galerie. Sans
                  photo, des images de banque sont choisies à partir de votre secteur — vous pourrez
                  les remplacer à tout moment dans l&apos;éditeur.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <Button variant="ghost" onClick={goBack} disabled={step === 0}>
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>

        <div className="flex items-center gap-2">
          <span className="text-[12px] text-ink-3">
            Étape {step + 1} sur {STEPS.length}
          </span>
          <Button onClick={goNext}>
            {step === STEPS.length - 1 ? (
              <>
                <Wand2 className="h-4 w-4" />
                Générer le site
              </>
            ) : (
              <>
                Continuer
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
