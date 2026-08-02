'use client';

import { ChevronDown, ChevronUp, EyeOff } from 'lucide-react';
import * as React from 'react';

import { ALL_SECTION_KEYS, SECTION_LABELS, type SectionKey, type SiteSchema } from '@svia/schema';

import { Switch } from '@/components/ui/field';
import { cn } from '@/lib/cn';

/**
 * Liste des sections du site.
 *
 * Deux leviers, volontairement distincts :
 *   · l'ORDRE (flèches) → `sectionOrder` ;
 *   · la VISIBILITÉ (interrupteur) → `sections[clé].visible`.
 *
 * Une section masquée reste dans la liste : c'est ce qui permet de la
 * réactiver d'un clic, et c'est pour ça qu'elle n'est jamais supprimée du
 * JSON. Les sections absentes de `sectionOrder` (parce que la catégorie ne
 * les prévoit pas) apparaissent en bas, prêtes à être ajoutées.
 */
export function SectionList({
  site,
  selected,
  onSelect,
  onToggleVisible,
  onMove,
  onAdd,
}: {
  site: SiteSchema;
  selected: SectionKey | null;
  onSelect: (key: SectionKey) => void;
  onToggleVisible: (key: SectionKey, visible: boolean) => void;
  onMove: (key: SectionKey, direction: -1 | 1) => void;
  onAdd: (key: SectionKey) => void;
}) {
  const ordered = site.sectionOrder;
  const available = ALL_SECTION_KEYS.filter((key) => !ordered.includes(key));

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-1">
        {ordered.map((key, index) => {
          const visible = site.sections[key]?.visible !== false;
          const active = selected === key;

          return (
            <li key={key}>
              <div
                className={cn(
                  'group flex items-center gap-1 rounded-md border px-1.5 py-1.5 transition-[border-color,background-color] duration-150',
                  active ? 'border-accent bg-accent-soft/40' : 'border-transparent hover:bg-surface-2',
                )}
              >
                <div className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => onMove(key, -1)}
                    disabled={index === 0}
                    aria-label={`Monter ${SECTION_LABELS[key]}`}
                    className="rounded-xs p-0.5 text-ink-3 transition-colors hover:text-ink disabled:pointer-events-none disabled:opacity-25"
                  >
                    <ChevronUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMove(key, 1)}
                    disabled={index === ordered.length - 1}
                    aria-label={`Descendre ${SECTION_LABELS[key]}`}
                    className="rounded-xs p-0.5 text-ink-3 transition-colors hover:text-ink disabled:pointer-events-none disabled:opacity-25"
                  >
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelect(key)}
                  className="flex min-w-0 flex-1 items-center gap-2 py-0.5 text-left"
                >
                  <span
                    className={cn(
                      'truncate text-[13px]',
                      active ? 'font-medium text-ink' : visible ? 'text-ink-2' : 'text-ink-3',
                    )}
                  >
                    {SECTION_LABELS[key]}
                  </span>
                  {!visible && <EyeOff className="h-3 w-3 shrink-0 text-ink-3" aria-label="masquée" />}
                </button>

                <Switch
                  checked={visible}
                  onCheckedChange={(next) => onToggleVisible(key, next)}
                  label={`Afficher la section ${SECTION_LABELS[key]}`}
                />
              </div>
            </li>
          );
        })}
      </ul>

      {available.length > 0 && (
        <div>
          <p className="mb-2 text-[11px] font-medium tracking-[0.1em] text-ink-3 uppercase">
            Sections disponibles
          </p>
          <p className="mb-2 text-[11.5px] leading-relaxed text-ink-3">
            Non prévues par la catégorie « {site.meta.category} », mais activables à la demande.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {available.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onAdd(key)}
                className="rounded-full border border-dashed border-line px-2.5 py-1 text-[12px] text-ink-3 transition-colors hover:border-accent hover:text-accent"
              >
                + {SECTION_LABELS[key]}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
