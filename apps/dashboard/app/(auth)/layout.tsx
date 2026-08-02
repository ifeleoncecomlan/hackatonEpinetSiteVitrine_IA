import { Gauge, Rocket, Wand2 } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { ThemeToggle } from '@/components/app-shell/theme-toggle';
import { TemplateWireframe } from '@/components/templates/wireframe';

const ARGUMENTS = [
  {
    icon: Wand2,
    title: 'Un brief, pas un cahier des charges',
    text: "Décrivez votre activité en quelques phrases. La structure, les textes et les couleurs en découlent.",
  },
  {
    icon: Rocket,
    title: 'En ligne sans toucher un terminal',
    text: 'Le site est construit, déployé et joignable à une adresse réelle. Chaque modification se republie seule.',
  },
  {
    icon: Gauge,
    title: 'Moins de 500 Ko, mesurés',
    text: "Le score Lighthouse s'affiche après la mise en ligne. Pas une promesse — un chiffre.",
  },
];

/**
 * Coquille des écrans d'authentification.
 *
 * Deux colonnes sur grand écran : le formulaire à gauche, l'argumentaire à
 * droite. Sur mobile, l'argumentaire disparaît entièrement — quelqu'un qui
 * arrive sur la page de connexion veut se connecter, pas relire le pitch.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Colonne formulaire */}
      <div className="flex w-full flex-col px-5 py-6 sm:px-10 lg:w-[52%] lg:px-16">
        <header className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Vitrine IA — accueil">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-accent text-accent-fg shadow-card">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
                <rect x="4" y="4" width="16" height="6" rx="1.5" fill="currentColor" opacity="0.95" />
                <rect x="4" y="12.5" width="9" height="2.4" rx="1.2" fill="currentColor" opacity="0.6" />
                <rect x="4" y="17" width="13" height="2.4" rx="1.2" fill="currentColor" opacity="0.35" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[15px] tracking-tight text-ink">Vitrine IA</span>
              <span className="mt-0.5 text-[10px] tracking-[0.12em] text-ink-3 uppercase">
                Team JITH
              </span>
            </span>
          </Link>

          <ThemeToggle className="grid h-8 w-8 place-items-center rounded-md text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink" />
        </header>

        <div className="flex flex-1 items-center py-10">
          <div className="mx-auto w-full max-w-sm">{children}</div>
        </div>

        <footer className="text-[11.5px] text-ink-3">
          Projet hackathon — Team JITH · {new Date().getFullYear()}
        </footer>
      </div>

      {/* Colonne argumentaire */}
      <aside className="relative hidden overflow-hidden border-l border-line bg-paper-2/60 lg:flex lg:w-[48%] lg:flex-col lg:justify-center lg:px-14">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden />

        <div className="relative">
          <p className="mb-2 text-[11px] font-medium tracking-[0.14em] text-accent uppercase">
            Sites vitrines
          </p>
          <h2 className="font-display text-[30px] leading-tight text-balance text-ink">
            Le site que vous auriez fait faire, sans le devis ni les trois semaines.
          </h2>

          <ul className="mt-9 flex flex-col gap-6">
            {ARGUMENTS.map((argument) => {
              const Icon = argument.icon;
              return (
                <li key={argument.title} className="flex gap-3.5">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line bg-surface text-accent shadow-card">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-medium text-ink">{argument.title}</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-ink-3">{argument.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Trois structures réelles du catalogue, en filigrane. */}
          <div className="mt-11 grid grid-cols-3 gap-3 opacity-90">
            {(
              [
                { layout: 'mosaic', primary: '#8B5A2B', accent: '#D4A574', name: 'Atelier' },
                { layout: 'split', primary: '#1F4E79', accent: '#C9A227', name: 'Méridien' },
                { layout: 'centered', primary: '#C1121F', accent: '#FFD166', name: 'Signal' },
              ] as const
            ).map((entry) => (
              <figure key={entry.name} className="overflow-hidden rounded-md border border-line bg-surface shadow-card">
                <TemplateWireframe
                  layout={entry.layout}
                  primary={entry.primary}
                  accent={entry.accent}
                  className="aspect-[200/130] w-full"
                />
                <figcaption className="border-t border-line px-2 py-1.5 text-[10.5px] text-ink-3">
                  {entry.name}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
