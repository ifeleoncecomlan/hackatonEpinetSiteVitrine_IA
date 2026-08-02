'use client';

import * as React from 'react';

import type { SiteSchema } from '@svia/schema';

import { SitePreview } from '@/components/preview/site-preview';
import { cn } from '@/lib/cn';

/**
 * Vignette d'un projet : le vrai site, rendu à taille réduite.
 *
 * Plutôt qu'une capture d'écran (qu'il faudrait générer, stocker et
 * invalider), on rend la preview dans un cadre large puis on la met à
 * l'échelle. C'est toujours à jour, y compris juste après une édition.
 */
export function ProjectThumbnail({
  site,
  className,
  scale = 0.26,
}: {
  site: SiteSchema;
  className?: string;
  scale?: number;
}) {
  return (
    <div
      className={cn('relative overflow-hidden bg-white', className)}
      aria-hidden
      // La preview est décorative ici : le nom du projet et ses scores sont
      // déjà dans la carte, inutile de la faire lire deux fois.
    >
      {/* La largeur est l'inverse de l'échelle : après `scale`, le rendu
          occupe exactement 100 % de la carte, quelle que soit sa taille.
          Le container query interne voit donc une largeur « bureau ». */}
      <div
        className="pointer-events-none origin-top-left select-none"
        style={{ width: `${100 / scale}%`, transform: `scale(${scale})` }}
      >
        <SitePreview site={site} />
      </div>
    </div>
  );
}
