'use client';

import { Check } from 'lucide-react';
import * as React from 'react';

import { PALETTES, SECTION_LABELS } from '@svia/schema';

import { TemplateWireframe } from '@/components/templates/wireframe';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';
import type { TemplateMeta } from '@/lib/templates';

export function TemplateCard({
  template,
  selected,
  onSelect,
  paletteId,
}: {
  template: TemplateMeta;
  selected?: boolean;
  onSelect?: (template: TemplateMeta) => void;
  /** Palette à appliquer à la vignette — sinon celle du template. */
  paletteId?: string;
}) {
  const palette =
    PALETTES.find((entry) => entry.id === (paletteId ?? template.defaultPaletteId)) ?? PALETTES[0];

  const interactive = Boolean(onSelect);
  const Wrapper = interactive ? 'button' : 'div';

  return (
    <Wrapper
      {...(interactive
        ? {
            type: 'button' as const,
            onClick: () => onSelect!(template),
            'aria-pressed': selected,
          }
        : {})}
      className={cn(
        'group relative flex w-full flex-col overflow-hidden rounded-lg border bg-surface text-left shadow-card transition-[border-color,box-shadow,transform] duration-200',
        interactive && 'hover:-translate-y-0.5 hover:shadow-raised',
        selected ? 'border-accent ring-2 ring-[var(--ring)]' : 'border-line hover:border-line-strong',
      )}
    >
      <div className="relative aspect-[200/130] overflow-hidden border-b border-line">
        <TemplateWireframe
          layout={template.wireframe}
          primary={palette.primaryColor}
          accent={palette.accentColor}
          className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {selected && (
          <span className="absolute top-2 right-2 grid h-6 w-6 place-items-center rounded-full bg-accent text-accent-fg shadow-card">
            <Check className="h-3.5 w-3.5" />
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-[16px] leading-none text-ink">{template.name}</h3>
          <span className="font-mono text-[10px] text-ink-3">{template.id.replace('template-', '')}</span>
        </div>

        <p className="text-[12px] font-medium text-accent">{template.tagline}</p>
        <p className="text-[12.5px] leading-relaxed text-ink-3">{template.description}</p>

        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
          {template.emphasis.map((key) => (
            <Badge key={key} tone="accent">
              {SECTION_LABELS[key]}
            </Badge>
          ))}
          {template.moods.slice(0, 2).map((mood) => (
            <Badge key={mood}>{mood}</Badge>
          ))}
        </div>
      </div>
    </Wrapper>
  );
}
