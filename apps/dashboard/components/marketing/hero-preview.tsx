'use client';

import * as React from 'react';

import type { SiteSchema } from '@svia/schema';

import { SitePreview } from '@/components/preview/site-preview';
import { cn } from '@/lib/cn';
import exampleSite from '@/mocks/example-site.json';
import portfolioSite from '@/mocks/portfolio-site.json';

/**
 * Visuel du hero.
 *
 * Ce n'est pas une capture ni une illustration : c'est le composant de
 * prévisualisation du produit, alimenté par les mêmes JSON que le tableau de
 * bord. Ce qui est montré ici est donc, littéralement, ce que la plateforme
 * fabrique — et cela ne pourra jamais dériver du produit réel.
 */

const SHOWCASE = [
  { site: exampleSite as SiteSchema, caption: 'Menuiserie — commerce local' },
  { site: portfolioSite as SiteSchema, caption: 'Photographe — portfolio' },
];

const ROTATION_MS = 6000;

export function HeroPreview() {
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    // Respecte le réglage système : personne n'a demandé un carrousel.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % SHOWCASE.length);
    }, ROTATION_MS);
    return () => window.clearInterval(id);
  }, []);

  const current = SHOWCASE[index];

  return (
    <div className="relative">
      {/* Halo discret derrière le cadre, pour le décoller du fond. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] bg-accent/8 blur-3xl"
      />

      {/* Illustration : le contenu du site de démonstration est décoratif ici.
          Sans ça, ses titres s'inséreraient dans le plan de la page d'accueil
          et un lecteur d'écran annoncerait « Nos services » avant même la
          première section réelle. Les commandes, elles, restent annoncées. */}
      <div
        aria-hidden
        className="overflow-hidden rounded-lg border border-line bg-white shadow-float"
      >
        {/* Chrome de navigateur — rappelle qu'on regarde un site publié. */}
        <div className="flex items-center gap-2 border-b border-line bg-surface-2 px-3 py-2">
          <div className="flex gap-1.5" aria-hidden>
            {['#e05d52', '#e5b04b', '#4fa96a'].map((color) => (
              <span key={color} className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
            ))}
          </div>
          <div className="mx-auto max-w-[70%] truncate rounded-full bg-surface px-3 py-0.5 font-mono text-[10.5px] text-ink-3">
            {current.site.deployment?.url ?? 'votre-activite.wayhost.app'}
          </div>
        </div>

        {/* Fenêtre de hauteur fixe : on montre le haut du site, pas tout. */}
        <div className="relative h-[22rem] overflow-hidden sm:h-[26rem]">
          {SHOWCASE.map((entry, entryIndex) => (
            <div
              key={entry.caption}
              aria-hidden={entryIndex !== index}
              className={cn(
                'absolute inset-0 transition-opacity duration-700',
                entryIndex === index ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
            >
              <div
                className="origin-top-left"
                style={{ width: `${100 / 0.62}%`, transform: 'scale(0.62)' }}
              >
                <SitePreview site={entry.site} />
              </div>
            </div>
          ))}

          {/* Fondu bas : coupe la page sans donner l'impression qu'elle est tronquée. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-white to-transparent"
          />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-center gap-2">
        {SHOWCASE.map((entry, entryIndex) => (
          <button
            key={entry.caption}
            type="button"
            onClick={() => setIndex(entryIndex)}
            aria-label={`Voir : ${entry.caption}`}
            aria-current={entryIndex === index}
            className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              entryIndex === index ? 'w-6 bg-accent' : 'w-1.5 bg-line-strong hover:bg-ink-3',
            )}
          />
        ))}
        <span className="ml-2 text-[11.5px] text-ink-3">{current.caption}</span>
      </div>
    </div>
  );
}
