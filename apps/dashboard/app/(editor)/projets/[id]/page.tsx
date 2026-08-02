'use client';

import {
  ArrowLeft,
  Braces,
  Check,
  ExternalLink,
  Gauge,
  Loader2,
  Monitor,
  Palette,
  PanelsTopLeft,
  Rocket,
  Smartphone,
  Sparkles,
  Tablet,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import * as React from 'react';

import {
  CATEGORY_LABELS,
  PALETTES,
  SECTION_LABELS,
  type SectionKey,
  type SiteSchema,
  type SiteSections,
} from '@svia/schema';

import { PalettePicker } from '@/components/brief/palette-picker';
import { PerformancePanel } from '@/components/editor/performance-panel';
import { PromptPanel } from '@/components/editor/prompt-panel';
import { SectionEditor } from '@/components/editor/section-editor';
import { SectionList } from '@/components/editor/section-list';
import { SitePreview } from '@/components/preview/site-preview';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field, Input, Textarea } from '@/components/ui/field';
import { EmptyState, Segmented } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { DEPLOY_STAGE_LABELS, deploySite, measurePerformance, type DeployStage } from '@/lib/api';
import { cn } from '@/lib/cn';
import { updateProject, useProject } from '@/lib/store';
import { getTemplate } from '@/lib/templates';
import { validateSite, type ValidationIssue } from '@/lib/validate';

type Tab = 'content' | 'design' | 'assistant' | 'metrics';
type Device = 'mobile' | 'tablet' | 'desktop';

const TABS: { value: Tab; label: string; icon: React.ElementType }[] = [
  { value: 'content', label: 'Contenu', icon: PanelsTopLeft },
  { value: 'design', label: 'Design', icon: Palette },
  { value: 'assistant', label: 'Assistant', icon: Sparkles },
  { value: 'metrics', label: 'Mesures', icon: Gauge },
];

const DEVICE_WIDTH: Record<Device, string> = {
  mobile: '390px',
  tablet: '820px',
  desktop: '100%',
};

const STAGES: DeployStage[] = ['queued', 'building', 'deploying', 'measuring', 'done'];

export default function ProjectEditorPage() {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const site = useProject(projectId);
  const { push } = useToast();

  const [tab, setTab] = React.useState<Tab>('content');
  const [device, setDevice] = React.useState<Device>('desktop');
  const [selected, setSelected] = React.useState<SectionKey | null>(null);
  const [deployStage, setDeployStage] = React.useState<DeployStage | null>(null);
  const [measuring, setMeasuring] = React.useState(false);
  const [jsonOpen, setJsonOpen] = React.useState(false);
  const [issues, setIssues] = React.useState<ValidationIssue[] | null>(null);

  /**
   * Applique une modification aux sections.
   * Les éditions inline ne prennent pas d'instantané : sinon chaque frappe
   * créerait une version et l'historique deviendrait illisible.
   */
  const patchSections = React.useCallback(
    (recipe: (sections: SiteSections) => void) => {
      updateProject(projectId, (current) => {
        const next = structuredClone(current);
        recipe(next.sections);
        return next;
      });
    },
    [projectId],
  );

  const patchSite = React.useCallback(
    (recipe: (draft: SiteSchema) => void) => {
      updateProject(projectId, (current) => {
        const next = structuredClone(current);
        recipe(next);
        return next;
      });
    },
    [projectId],
  );

  if (!site) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-20">
        <EmptyState
          icon={PanelsTopLeft}
          title="Projet introuvable"
          description="Ce projet n'existe plus, ou il a été créé dans un autre navigateur — les projets sont stockés localement tant que Supabase n'est pas branché."
          action={
            <Link
              href="/projets"
              className="inline-flex h-9.5 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg shadow-card transition-colors hover:bg-accent-hover"
            >
              <ArrowLeft className="h-4 w-4" />
              Retour aux projets
            </Link>
          }
        />
      </div>
    );
  }

  const template = getTemplate(site.templateId);
  const deployed = site.deployment?.status === 'live';
  const deploying = deployStage !== null && deployStage !== 'done';

  async function handleDeploy() {
    // On ne déploie jamais un JSON qui ne respecte pas le contrat : ça
    // casserait le build Astro côté Personne 4 avec un message illisible.
    const found = await validateSite(site);
    if (found.length > 0) {
      setIssues(found);
      setJsonOpen(true);
      push({
        tone: 'error',
        title: 'Le JSON ne respecte pas le contrat',
        description: `${found.length} problème(s) à corriger avant déploiement.`,
      });
      return;
    }

    setDeployStage('queued');
    patchSite((draft) => void (draft.deployment = { ...draft.deployment, status: 'building' }));

    try {
      const result = await deploySite(site!, setDeployStage);
      patchSite((draft) => {
        draft.deployment = result.deployment;
        draft.performance = result.performance;
      });
      push({
        tone: 'success',
        title: 'Site en ligne',
        description: result.deployment.url ?? undefined,
      });
      setTab('metrics');
    } catch (error) {
      patchSite(
        (draft) =>
          void (draft.deployment = {
            ...draft.deployment,
            status: 'failed',
            error: error instanceof Error ? error.message : 'Erreur inconnue',
          }),
      );
      push({
        tone: 'error',
        title: 'Le déploiement a échoué',
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      window.setTimeout(() => setDeployStage(null), 900);
    }
  }

  async function handleMeasure() {
    setMeasuring(true);
    try {
      const performance = await measurePerformance(site!);
      patchSite((draft) => void (draft.performance = performance));
      push({ tone: 'success', title: 'Scores mis à jour' });
    } catch (error) {
      push({
        tone: 'error',
        title: 'La mesure a échoué',
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      setMeasuring(false);
    }
  }

  function moveSection(key: SectionKey, direction: -1 | 1) {
    patchSite((draft) => {
      const index = draft.sectionOrder.indexOf(key);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= draft.sectionOrder.length) return;
      [draft.sectionOrder[index], draft.sectionOrder[target]] = [
        draft.sectionOrder[target],
        draft.sectionOrder[index],
      ];
    });
  }

  return (
    // Sur grand écran l'éditeur occupe exactement la fenêtre : ce sont les
    // deux colonnes qui défilent, jamais la page. Sous `lg`, tout s'empile et
    // le défilement redevient normal.
    <div className="flex min-h-screen flex-col lg:h-screen lg:overflow-hidden">
      {/* ── Barre supérieure ───────────────────────────────── */}
      <header className="z-30 flex shrink-0 flex-wrap items-center gap-3 border-b border-line bg-paper/85 px-4 py-2.5 backdrop-blur-md">
        <Link
          href="/projets"
          aria-label="Retour aux projets"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-[14px] leading-tight font-semibold text-ink">
              {site.meta.businessName}
            </h1>
            <Badge>v{site.version ?? 1}</Badge>
          </div>
          <p className="truncate text-[11.5px] text-ink-3">
            {CATEGORY_LABELS[site.meta.category]}
            {template && ` · modèle ${template.name}`}
          </p>
        </div>

        <Segmented
          ariaLabel="Largeur de la prévisualisation"
          value={device}
          onChange={setDevice}
          className="hidden sm:inline-flex"
          options={[
            { value: 'mobile', label: <Smartphone className="h-3.5 w-3.5" />, title: 'Mobile — 390 px' },
            { value: 'tablet', label: <Tablet className="h-3.5 w-3.5" />, title: 'Tablette — 820 px' },
            { value: 'desktop', label: <Monitor className="h-3.5 w-3.5" />, title: 'Écran large' },
          ]}
        />

        <Button variant="secondary" size="sm" onClick={() => setJsonOpen(true)}>
          <Braces className="h-3.5 w-3.5" />
          <span className="hidden md:inline">JSON</span>
        </Button>

        {deployed && site.deployment?.url && (
          <a
            href={site.deployment.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-line px-2.5 text-[13px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">Voir en ligne</span>
          </a>
        )}

        <Button size="sm" onClick={handleDeploy} loading={deploying}>
          <Rocket className="h-3.5 w-3.5" />
          {deployed ? 'Redéployer' : 'Déployer'}
        </Button>
      </header>

      {/* ── Progression du déploiement ─────────────────────── */}
      {deployStage && (
        <div className="animate-[var(--animate-fade-in)] border-b border-line bg-accent-soft/40 px-4 py-2.5">
          <ol className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-3 gap-y-1.5">
            {STAGES.map((stage) => {
              const index = STAGES.indexOf(stage);
              const currentIndex = STAGES.indexOf(deployStage);
              const done = index < currentIndex;
              const active = index === currentIndex;
              return (
                <li
                  key={stage}
                  className={cn(
                    'flex items-center gap-1.5 text-[12px]',
                    done && 'text-accent',
                    active && 'font-medium text-ink',
                    !done && !active && 'text-ink-3',
                  )}
                >
                  {done ? (
                    <Check className="h-3 w-3" />
                  ) : active ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-40" />
                  )}
                  {DEPLOY_STAGE_LABELS[stage]}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* ── Corps : panneau + preview ──────────────────────── */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className="flex w-full shrink-0 flex-col border-b border-line bg-surface lg:min-h-0 lg:w-[23rem] lg:border-r lg:border-b-0">
          <div className="flex shrink-0 border-b border-line">
            {TABS.map((entry) => {
              const active = tab === entry.value;
              const Icon = entry.icon;
              return (
                <button
                  key={entry.value}
                  type="button"
                  onClick={() => setTab(entry.value)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex flex-1 items-center justify-center gap-1.5 py-2.5 text-[12.5px] font-medium transition-colors duration-150',
                    active ? 'text-ink' : 'text-ink-3 hover:text-ink-2',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline lg:inline">{entry.label}</span>
                  {active && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-t-full bg-accent" />}
                </button>
              );
            })}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {tab === 'content' && (
              <div className="flex flex-col gap-5">
                <SectionList
                  site={site}
                  selected={selected}
                  onSelect={(key) => setSelected(selected === key ? null : key)}
                  onToggleVisible={(key, visible) =>
                    patchSections((sections) => {
                      sections[key] = { ...(sections[key] ?? {}), visible } as never;
                    })
                  }
                  onMove={moveSection}
                  onAdd={(key) =>
                    patchSite((draft) => {
                      if (!draft.sectionOrder.includes(key)) draft.sectionOrder.push(key);
                      draft.sections[key] = { ...(draft.sections[key] ?? {}), visible: true } as never;
                    })
                  }
                />

                {selected ? (
                  <div className="animate-[var(--animate-fade-up)] border-t border-line pt-5">
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <h2 className="font-display text-[15px] text-ink">{SECTION_LABELS[selected]}</h2>
                      <button
                        type="button"
                        onClick={() => setSelected(null)}
                        className="text-[12px] text-ink-3 transition-colors hover:text-ink"
                      >
                        Fermer
                      </button>
                    </div>
                    <SectionEditor sectionKey={selected} site={site} patch={patchSections} />
                  </div>
                ) : (
                  <p className="border-t border-line pt-5 text-[12.5px] leading-relaxed text-ink-3">
                    Cliquez sur une section — ici ou directement dans la prévisualisation — pour en
                    modifier le contenu.
                  </p>
                )}
              </div>
            )}

            {tab === 'design' && (
              <div className="flex flex-col gap-6">
                <div>
                  <h2 className="mb-1 font-display text-[15px] text-ink">Palette</h2>
                  <p className="mb-3 text-[12.5px] leading-relaxed text-ink-3">
                    Les couleurs et les polices changent partout instantanément — c&apos;est le même
                    thème que le template Astro consommera au build.
                  </p>
                  <PalettePicker
                    value={site.theme.paletteId}
                    category={site.meta.category}
                    onChange={(paletteId) =>
                      patchSite((draft) => {
                        const palette = PALETTES.find((entry) => entry.id === paletteId);
                        if (!palette) return;
                        draft.theme = {
                          paletteId: palette.id,
                          primaryColor: palette.primaryColor,
                          secondaryColor: palette.secondaryColor,
                          accentColor: palette.accentColor,
                          fontHeading: palette.fontHeading,
                          fontBody: palette.fontBody,
                          style: palette.style,
                        };
                      })
                    }
                  />
                </div>

                <div className="flex flex-col gap-3.5 border-t border-line pt-5">
                  <h2 className="font-display text-[15px] text-ink">Référencement</h2>
                  <Field
                    label="Titre de la page"
                    htmlFor="seo-title"
                    hint={`${(site.seo?.title ?? '').length}/70`}
                    help="Ce qui s'affiche dans l'onglet du navigateur et dans les résultats Google."
                  >
                    <Input
                      id="seo-title"
                      maxLength={70}
                      value={site.seo?.title ?? ''}
                      onChange={(event) =>
                        patchSite((draft) => void ((draft.seo ??= {}).title = event.target.value))
                      }
                    />
                  </Field>
                  <Field
                    label="Description"
                    htmlFor="seo-description"
                    hint={`${(site.seo?.description ?? '').length}/170`}
                  >
                    <Textarea
                      id="seo-description"
                      rows={3}
                      maxLength={170}
                      value={site.seo?.description ?? ''}
                      onChange={(event) =>
                        patchSite((draft) => void ((draft.seo ??= {}).description = event.target.value))
                      }
                    />
                  </Field>
                  <Field label="Nom de l'entreprise" htmlFor="meta-name">
                    <Input
                      id="meta-name"
                      value={site.meta.businessName}
                      onChange={(event) =>
                        patchSite((draft) => void (draft.meta.businessName = event.target.value))
                      }
                    />
                  </Field>
                  <Field label="Accroche" htmlFor="meta-tagline">
                    <Input
                      id="meta-tagline"
                      value={site.meta.tagline ?? ''}
                      onChange={(event) =>
                        patchSite((draft) => void (draft.meta.tagline = event.target.value || null))
                      }
                    />
                  </Field>
                </div>
              </div>
            )}

            {tab === 'assistant' && <PromptPanel site={site} />}

            {tab === 'metrics' && (
              <PerformancePanel site={site} onMeasure={handleMeasure} measuring={measuring} />
            )}
          </div>
        </aside>

        {/* ── Prévisualisation ───────────────────────────── */}
        <div className="bg-grid min-h-[60vh] flex-1 overflow-y-auto bg-paper-2/40 p-4 sm:p-6 lg:min-h-0">
          <div
            className="mx-auto overflow-hidden rounded-lg border border-line bg-white shadow-float transition-[max-width] duration-300"
            style={{ maxWidth: DEVICE_WIDTH[device] }}
          >
            {/* Faux chrome de navigateur : rappelle qu'on regarde un site, pas l'éditeur. */}
            <div className="flex items-center gap-2 border-b border-line bg-surface-2 px-3 py-2">
              <div className="flex gap-1.5" aria-hidden>
                {['#e05d52', '#e5b04b', '#4fa96a'].map((color) => (
                  <span key={color} className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
                ))}
              </div>
              <div className="mx-auto max-w-[70%] truncate rounded-full bg-surface px-3 py-0.5 font-mono text-[10.5px] text-ink-3">
                {site.deployment?.url ?? 'aperçu — non déployé'}
              </div>
            </div>

            <SitePreview
              site={site}
              selectedSection={selected}
              onSelectSection={(key) => {
                setSelected(key);
                setTab('content');
              }}
            />
          </div>
        </div>
      </div>

      {/* ── JSON du projet ─────────────────────────────────── */}
      <Dialog
        open={jsonOpen}
        onClose={() => {
          setJsonOpen(false);
          setIssues(null);
        }}
        title="JSON du projet"
        description="La source de vérité. C'est exactement ce que reçoivent le template Astro et le pipeline de déploiement."
        className="max-w-3xl"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={async () => {
                const found = await validateSite(site);
                setIssues(found);
                push(
                  found.length === 0
                    ? { tone: 'success', title: 'JSON conforme au contrat' }
                    : { tone: 'warn', title: `${found.length} problème(s) détecté(s)` },
                );
              }}
            >
              Vérifier le contrat
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                void navigator.clipboard.writeText(JSON.stringify(site, null, 2));
                push({ tone: 'success', title: 'JSON copié' });
              }}
            >
              Copier
            </Button>
            <Button onClick={() => setJsonOpen(false)}>Fermer</Button>
          </>
        }
      >
        {issues && (
          <div className="mb-3">
            {issues.length === 0 ? (
              <p className="rounded-md border border-ok/20 bg-ok/8 p-2.5 text-[12.5px] text-ink-2">
                Aucun écart avec <code className="font-mono text-[11px]">site-schema.json</code>.
              </p>
            ) : (
              <ul className="flex flex-col gap-1">
                {issues.map((issue, index) => (
                  <li
                    key={`${issue.path}-${index}`}
                    className="rounded-md border border-danger/25 bg-danger/8 p-2 text-[12px] text-ink-2"
                  >
                    <code className="font-mono text-[11px] text-danger">{issue.path}</code>{' '}
                    {issue.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <pre className="overflow-x-auto rounded-md border border-line bg-surface-2 p-3 font-mono text-[11.5px] leading-relaxed text-ink-2">
          {JSON.stringify(site, null, 2)}
        </pre>
      </Dialog>
    </div>
  );
}
