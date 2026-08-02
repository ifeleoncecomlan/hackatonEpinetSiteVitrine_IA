'use client';

import { Check } from 'lucide-react';
import * as React from 'react';

import { PALETTES, type Category } from '@svia/schema';

import { cn } from '@/lib/cn';

/**
 * Sélecteur de palette.
 *
 * On ne propose jamais un sélecteur de couleur libre : les palettes sont
 * pré-approuvées (`packages/schema/palettes.json`) et le LLM est contraint
 * à la même liste. C'est ce qui garantit qu'aucun site généré ne sort
 * visuellement incohérent, quel que soit le brief.
 */
export function PalettePicker({
  value,
  onChange,
  category,
}: {
  value: string;
  onChange: (paletteId: string) => void;
  category?: Category;
}) {
  const ordered = React.useMemo(() => {
    if (!category) return PALETTES;
    return [...PALETTES].sort((a, b) => {
      const aFit = a.suitedFor.includes(category) ? 0 : 1;
      const bFit = b.suitedFor.includes(category) ? 0 : 1;
      return aFit - bFit;
    });
  }, [category]);

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {ordered.map((palette) => {
        const selected = palette.id === value;
        const recommended = category ? palette.suitedFor.includes(category) : false;

        return (
          <button
            key={palette.id}
            type="button"
            onClick={() => onChange(palette.id)}
            aria-pressed={selected}
            className={cn(
              'group relative flex items-center gap-3 rounded-md border p-2.5 text-left transition-[border-color,box-shadow] duration-150',
              selected
                ? 'border-accent ring-2 ring-[var(--ring)]'
                : 'border-line hover:border-line-strong',
            )}
          >
            <span className="flex shrink-0 overflow-hidden rounded-sm border border-line">
              {[palette.primaryColor, palette.secondaryColor, palette.accentColor].map((color) => (
                <span key={color} className="h-9 w-4" style={{ background: color }} />
              ))}
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-[13px] font-medium text-ink">{palette.name}</span>
                {recommended && (
                  <span className="shrink-0 rounded-xs bg-accent-soft px-1 py-px text-[9.5px] font-medium tracking-wide text-accent uppercase">
                    adapté
                  </span>
                )}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-ink-3">
                {palette.fontHeading} · {palette.fontBody}
              </span>
            </span>

            {selected && (
              <Check className="h-4 w-4 shrink-0 text-accent" />
            )}
          </button>
        );
      })}
    </div>
  );
}
