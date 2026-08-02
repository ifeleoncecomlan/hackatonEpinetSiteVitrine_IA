import {
  BarChart3,
  Briefcase,
  Compass,
  FileText,
  Hammer,
  ImageIcon,
  LayoutGrid,
  Laptop,
  Sparkles,
  Target,
  Users,
  type LucideIcon,
} from 'lucide-react';
import * as React from 'react';

import type { SiteImage } from '@svia/schema';

/**
 * Icônes de services.
 *
 * Le LLM ne choisit que dans cette liste (elle est reprise telle quelle dans
 * le prompt côté Personne 3) : un nom d'icône inventé rendrait un carré vide
 * dans le template Astro.
 */
const ICONS: Record<string, LucideIcon> = {
  hammer: Hammer,
  sparkles: Sparkles,
  layout: LayoutGrid,
  target: Target,
  'bar-chart': BarChart3,
  briefcase: Briefcase,
  users: Users,
  laptop: Laptop,
  'file-text': FileText,
  compass: Compass,
};

export const SERVICE_ICON_NAMES = Object.keys(ICONS);

export function ServiceIcon({ name, className }: { name?: string | null; className?: string }) {
  const Icon = (name && ICONS[name]) || Sparkles;
  return <Icon className={className} aria-hidden />;
}

/**
 * Rendu d'une image du schéma.
 *
 * Trois cas :
 *   · une URL est présente  → on l'affiche ;
 *   · `source: "unsplash"` sans URL → le backend n'a pas encore résolu les
 *     mots-clés : on affiche un cadre qui montre la requête, plutôt qu'une
 *     image cassée. C'est aussi utile en relecture — on voit ce que l'IA a
 *     demandé ;
 *   · rien du tout → cadre neutre.
 */
export function SiteMedia({
  image,
  className,
  ratio = 'aspect-[4/3]',
}: {
  image?: SiteImage | null;
  className?: string;
  ratio?: string;
}) {
  const wrapper = `relative overflow-hidden ${ratio} ${className ?? ''}`;

  if (image?.url) {
    return (
      <div className={wrapper}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.url} alt={image.alt ?? ''} className="h-full w-full object-cover" loading="lazy" />
      </div>
    );
  }

  return (
    <div
      className={wrapper}
      style={{
        background:
          'linear-gradient(135deg, color-mix(in oklab, var(--site-primary) 12%, transparent), color-mix(in oklab, var(--site-accent) 16%, transparent))',
      }}
    >
      <div className="bg-dots absolute inset-0 opacity-40" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-4 text-center">
        <ImageIcon
          className="h-5 w-5 opacity-45"
          style={{ color: 'var(--site-primary)' }}
          aria-hidden
        />
        {image?.query ? (
          <>
            <p
              className="text-[10px] font-medium tracking-[0.12em] uppercase opacity-55"
              style={{ color: 'var(--site-primary)' }}
            >
              Unsplash
            </p>
            <p
              className="max-w-[22ch] text-[11px] leading-snug opacity-70"
              style={{ color: 'var(--site-ink)' }}
            >
              {image.query}
            </p>
          </>
        ) : (
          <p className="text-[11px] opacity-55" style={{ color: 'var(--site-ink)' }}>
            {image?.alt ?? 'Image à définir'}
          </p>
        )}
      </div>
    </div>
  );
}
