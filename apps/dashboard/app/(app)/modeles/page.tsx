'use client';

import { ArrowRight, Info } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { CATEGORIES, CATEGORY_DEFAULTS, CATEGORY_LABELS, SECTION_LABELS, type Category } from '@svia/schema';

import { TemplateCard } from '@/components/templates/template-card';
import { PageHeader } from '@/components/ui/misc';
import { cn } from '@/lib/cn';
import { TEMPLATES, templatesForCategory } from '@/lib/templates';

export default function TemplatesPage() {
  const [category, setCategory] = React.useState<Category | 'all'>('all');
  const shown = category === 'all' ? TEMPLATES : templatesForCategory(category);

  return (
    <div className="mx-auto max-w-[80rem] px-5 py-8 sm:px-8 lg:py-10">
      <PageHeader
        eyebrow="Galerie"
        title="Modèles de sites"
        description="La catégorie décide de la structure — quelles sections, dans quel ordre. Le secteur, lui, n'agit que sur le style et le vocabulaire à l'intérieur de cette structure."
      />

      <div className="mb-6 flex flex-wrap gap-1.5">
        {(['all', ...CATEGORIES] as const).map((value) => {
          const active = category === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setCategory(value)}
              aria-pressed={active}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-colors duration-150',
                active
                  ? 'border-accent bg-accent-soft text-accent'
                  : 'border-line text-ink-3 hover:border-line-strong hover:text-ink',
              )}
            >
              {value === 'all' ? 'Toutes' : CATEGORY_LABELS[value]}
            </button>
          );
        })}
      </div>

      {category !== 'all' && (
        <div className="mb-6 flex items-start gap-2.5 rounded-md border border-line bg-surface-2/60 p-3.5">
          <Info className="mt-px h-4 w-4 shrink-0 text-accent" />
          <div className="min-w-0 text-[12.5px] leading-relaxed text-ink-2">
            <p>
              <span className="font-medium text-ink">Structure par défaut</span> —{' '}
              {CATEGORY_DEFAULTS[category].emphasis}.
            </p>
            <p className="mt-1.5 flex flex-wrap items-center gap-1 text-ink-3">
              {CATEGORY_DEFAULTS[category].sectionOrder.map((key, index) => (
                <React.Fragment key={key}>
                  {index > 0 && <ArrowRight className="h-3 w-3 opacity-50" aria-hidden />}
                  <span className="rounded-xs bg-surface px-1.5 py-0.5 font-mono text-[10.5px] text-ink-2">
                    {SECTION_LABELS[key]}
                  </span>
                </React.Fragment>
              ))}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((template) => (
          <TemplateCard key={template.id} template={template} />
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-line bg-surface-2/40 px-5 py-4">
        <div>
          <p className="text-[13.5px] font-medium text-ink">Un modèle vous convient ?</p>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            Le brief guidé le présélectionne automatiquement selon la catégorie choisie.
          </p>
        </div>
        <Link
          href="/nouveau"
          className="inline-flex h-9.5 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg shadow-card transition-colors hover:bg-accent-hover"
        >
          Démarrer un site
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
