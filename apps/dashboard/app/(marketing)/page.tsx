import {
  ArrowRight,
  Feather,
  Gauge,
  MessageSquareText,
  MousePointerClick,
  Rocket,
  Signal,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import * as React from 'react';

import { CATEGORIES, CATEGORY_DEFAULTS, CATEGORY_LABELS, SECTION_LABELS } from '@svia/schema';

import { HeroPreview } from '@/components/marketing/hero-preview';
import { TemplateWireframe } from '@/components/templates/wireframe';
import { ScoreGauge } from '@/components/ui/score-gauge';

export const metadata: Metadata = {
  // `absolute` court-circuite le gabarit « %s · Vitrine IA » du layout racine,
  // qui répéterait la marque deux fois dans l'onglet.
  title: { absolute: 'Vitrine IA — votre site vitrine en ligne, sans coder' },
  description:
    "Décrivez votre activité : le site est écrit, mis en page, déployé et mesuré. Moins de 500 Ko, conçu pour les connexions mobiles d'Afrique de l'Ouest.",
};

const STEPS = [
  {
    icon: MessageSquareText,
    title: 'Vous décrivez',
    text: "Le nom, le métier, le type de site, quelques phrases sur ce que vous faites. Pas de cahier des charges, pas de vocabulaire technique.",
  },
  {
    icon: Wand2,
    title: 'Le site s’écrit',
    text: "Structure, textes, palette et images sont produits d'un coup — la catégorie décide des sections, le secteur décide du ton.",
  },
  {
    icon: MousePointerClick,
    title: 'Vous ajustez',
    text: "Cliquez sur un élément pour le corriger, ou demandez le changement en français. Vos propres photos remplacent les images de banque.",
  },
  {
    icon: Rocket,
    title: 'C’est en ligne',
    text: "Publication automatique sur une adresse réelle. Chaque modification republie le site au même endroit, sans rien réinstaller.",
  },
];

const TEMPLATE_SHOWCASE = [
  { layout: 'mosaic', primary: '#8B5A2B', accent: '#D4A574', name: 'Atelier', for: 'Commerce local' },
  { layout: 'split', primary: '#1F4E79', accent: '#C9A227', name: 'Méridien', for: 'Entreprise' },
  { layout: 'editorial', primary: '#2B2D42', accent: '#B08968', name: 'Cabinet', for: 'Freelance' },
  { layout: 'timeline', primary: '#1F4E79', accent: '#F2A900', name: 'Affiche', for: 'Événement' },
  { layout: 'centered', primary: '#C1121F', accent: '#FFD166', name: 'Signal', for: 'Landing page' },
  { layout: 'mosaic', primary: '#111111', accent: '#E63946', name: 'Galerie', for: 'Portfolio' },
] as const;

function Section({
  id,
  children,
  className = '',
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`px-5 py-16 sm:px-8 sm:py-20 ${className}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2.5 text-[11px] font-medium tracking-[0.16em] text-accent uppercase">
      {children}
    </p>
  );
}

export default function LandingPage() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden px-5 pt-12 pb-16 sm:px-8 sm:pt-20 sm:pb-24">
        <div
          className="bg-grid pointer-events-none absolute inset-0 -z-10 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
          aria-hidden
        />

        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-[11.5px] font-medium text-ink-2 shadow-card">
              <Sparkles className="h-3 w-3 text-accent" />
              Générateur de sites vitrines par IA
            </span>

            <h1 className="mt-5 font-display text-[clamp(2.1rem,5.6vw,3.6rem)] leading-[1.04] text-balance text-ink">
              Votre site vitrine, écrit et mis en ligne pendant que vous le décrivez.
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink-2">
              Dites qui vous êtes et ce que vous faites. La structure, les textes, les couleurs et
              la mise en ligne suivent. Vous ne touchez ni au code, ni à un hébergeur, ni à un
              nom de domaine.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/inscription"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 text-[15px] font-medium text-accent-fg shadow-raised transition-colors hover:bg-accent-hover"
              >
                Créer mon site
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/connexion"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-line-strong px-5 text-[15px] font-medium text-ink transition-colors hover:bg-surface-2"
              >
                J&apos;ai déjà un compte
              </Link>
            </div>

            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {[
                { value: '< 500 Ko', label: 'poids visé de la page' },
                { value: '90+', label: 'objectif Lighthouse' },
                { value: '6', label: 'structures de site' },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="font-display text-2xl leading-none text-ink tabular-nums">
                    {stat.value}
                  </dd>
                  <p className="mt-1.5 text-[12px] text-ink-3">{stat.label}</p>
                </div>
              ))}
            </dl>
          </div>

          <HeroPreview />
        </div>
      </section>

      {/* ── Fonctionnement ───────────────────────────────────── */}
      <Section id="fonctionnement" className="border-t border-line bg-paper-2/40">
        <Eyebrow>Comment ça marche</Eyebrow>
        <h2 className="max-w-2xl font-display text-[clamp(1.5rem,3.4vw,2.15rem)] leading-tight text-balance text-ink">
          Quatre étapes, aucune ligne de code
        </h2>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="relative rounded-lg border border-line bg-surface p-5 shadow-card"
              >
                <span className="absolute top-5 right-5 font-display text-[13px] text-ink-3/60 tabular-nums">
                  0{index + 1}
                </span>
                <span className="mb-4 grid h-9 w-9 place-items-center rounded-md bg-accent-soft text-accent">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="text-[14.5px] font-semibold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-3">{step.text}</p>
              </li>
            );
          })}
        </ol>
      </Section>

      {/* ── Catégories ───────────────────────────────────────── */}
      <Section id="categories" className="border-t border-line">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="lg:sticky lg:top-24">
            <Eyebrow>Six structures</Eyebrow>
            <h2 className="font-display text-[clamp(1.5rem,3.4vw,2.15rem)] leading-tight text-balance text-ink">
              Un restaurant et un cabinet d&apos;avocats n&apos;ont pas le même site
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-ink-2">
              L&apos;un a besoin d&apos;une grande galerie et d&apos;un contact WhatsApp visible ;
              l&apos;autre, de mettre en avant son expertise et ses témoignages. Vous choisissez la
              catégorie, elle décide des sections présentes et de leur ordre.
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-3">
              Votre métier, lui, ne touche pas à la structure : il oriente le vocabulaire, le ton
              et les images.
            </p>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {CATEGORIES.map((category) => (
              <li
                key={category}
                className="rounded-lg border border-line bg-surface p-4 shadow-card transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-line-strong"
              >
                <h3 className="text-[13.5px] font-semibold text-ink">
                  {CATEGORY_LABELS[category]}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-3">
                  {CATEGORY_DEFAULTS[category].emphasis}
                </p>
                <div className="mt-3 flex flex-wrap gap-1">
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
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* ── Modèles ──────────────────────────────────────────── */}
      <Section className="border-t border-line bg-paper-2/40">
        <Eyebrow>Modèles</Eyebrow>
        <h2 className="max-w-2xl font-display text-[clamp(1.5rem,3.4vw,2.15rem)] leading-tight text-balance text-ink">
          Des mises en page dessinées à l&apos;avance, pas improvisées
        </h2>
        <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-ink-2">
          Chaque modèle est conçu pour une catégorie précise, puis coloré selon votre secteur. C&apos;est
          ce qui évite les résultats bancals qu&apos;on obtient en laissant un modèle inventer une mise
          en page de zéro.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TEMPLATE_SHOWCASE.map((template) => (
            <figure
              key={template.name}
              className="group overflow-hidden rounded-lg border border-line bg-surface shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-raised"
            >
              <TemplateWireframe
                layout={template.layout}
                primary={template.primary}
                accent={template.accent}
                className="aspect-[200/130] w-full transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <figcaption className="flex items-baseline justify-between gap-2 border-t border-line px-4 py-3">
                <span className="font-display text-[15px] text-ink">{template.name}</span>
                <span className="text-[11.5px] text-ink-3">{template.for}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      {/* ── Performance ──────────────────────────────────────── */}
      <Section id="performance" className="border-t border-line">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <Eyebrow>Ce qui nous distingue</Eyebrow>
            <h2 className="font-display text-[clamp(1.5rem,3.4vw,2.15rem)] leading-tight text-balance text-ink">
              La plupart des générateurs s&apos;arrêtent à « le site existe »
            </h2>
            <p className="mt-4 text-[14px] leading-relaxed text-ink-2">
              Un site vitrine classique fait 2 à 3 Mo. Sur une connexion 3G, cela se compte en
              dizaines de secondes d&apos;attente — et en données payées par le visiteur. C&apos;est
              une raison suffisante pour qu&apos;il reparte.
            </p>

            <ul className="mt-7 flex flex-col gap-5">
              {[
                {
                  icon: Feather,
                  title: 'Presque aucun JavaScript',
                  text: 'Les sites livrés sont générés en HTML et CSS. Seuls les éléments réellement interactifs sont animés.',
                },
                {
                  icon: Signal,
                  title: 'Pensé pour les connexions mobiles',
                  text: "Images compressées, chargement différé, réseau de diffusion réparti. Sous 500 Ko au total, c'est l'objectif tenu.",
                },
                {
                  icon: Gauge,
                  title: 'Mesuré, pas promis',
                  text: 'Après chaque publication, les scores Google sont relevés automatiquement et affichés dans votre tableau de bord.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex gap-3.5">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line bg-surface text-accent shadow-card">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-[13.5px] font-medium text-ink">{item.title}</p>
                      <p className="mt-1 text-[12.5px] leading-relaxed text-ink-3">{item.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Le vrai composant du tableau de bord, avec des valeurs cibles. */}
          <div className="rounded-lg border border-line bg-surface p-6 shadow-raised">
            <div className="mb-5 flex items-baseline justify-between gap-3">
              <p className="text-[11px] font-medium tracking-[0.1em] text-ink-3 uppercase">
                Lighthouse
              </p>
              <p className="text-[11.5px] text-ink-3">objectif du projet</p>
            </div>

            <div className="grid grid-cols-4 gap-1">
              <ScoreGauge value={96} label="Performance" />
              <ScoreGauge value={94} label="Accessibilité" />
              <ScoreGauge value={100} label="Pratiques" />
              <ScoreGauge value={98} label="SEO" />
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-line pt-5">
              {[
                { label: 'LCP', value: '1,8 s', target: '< 2,5 s' },
                { label: 'INP', value: '120 ms', target: '< 200 ms' },
                { label: 'CLS', value: '0,02', target: '< 0,1' },
              ].map((vital) => (
                <div key={vital.label} className="rounded-md border border-line bg-surface-2/40 p-2.5">
                  <p className="text-[10px] tracking-wide text-ink-3 uppercase">{vital.label}</p>
                  <p className="mt-1 font-display text-[17px] leading-none text-ok tabular-nums">
                    {vital.value}
                  </p>
                  <p className="mt-1 text-[10px] text-ink-3">{vital.target}</p>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-line pt-5">
              <div className="flex items-baseline justify-between">
                <p className="text-[11px] font-medium tracking-[0.1em] text-ink-3 uppercase">
                  Poids de la page
                </p>
                <p className="text-[11.5px] text-ink-3">cible &lt; 500 Ko</p>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-display text-2xl leading-none text-ok tabular-nums">380</span>
                <span className="text-[12px] text-ink-3">Ko — contre 2 à 3 Mo ailleurs</span>
              </div>
              <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-line">
                <div className="h-full w-[38%] rounded-full bg-ok" />
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ── Appel final ──────────────────────────────────────── */}
      <Section className="border-t border-line bg-paper-2/40">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-[clamp(1.6rem,4vw,2.4rem)] leading-tight text-balance text-ink">
            Décrivez votre activité. Le reste suit.
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-ink-2">
            Aucune compétence technique requise, aucun logiciel à installer.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/inscription"
              className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-6 text-[15px] font-medium text-accent-fg shadow-raised transition-colors hover:bg-accent-hover"
            >
              Créer mon site
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Section>

      <footer className="border-t border-line px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-ink-3">
            Vitrine IA — projet hackathon Team JITH © {new Date().getFullYear()}
          </p>
          <div className="flex items-center gap-4 text-[12px]">
            <Link href="/connexion" className="text-ink-3 transition-colors hover:text-ink">
              Connexion
            </Link>
            <Link href="/inscription" className="text-ink-3 transition-colors hover:text-ink">
              Créer un compte
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
