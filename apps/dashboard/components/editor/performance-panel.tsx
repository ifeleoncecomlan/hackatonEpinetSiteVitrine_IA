'use client';

import { AlertTriangle, CheckCircle2, ExternalLink, Gauge, RefreshCw } from 'lucide-react';
import * as React from 'react';

import type { SiteSchema } from '@svia/schema';

import { Button } from '@/components/ui/button';
import { ScoreGauge } from '@/components/ui/score-gauge';
import { cn } from '@/lib/cn';
import { auditForLighthouse } from '@/lib/validate';

/** Seuils Core Web Vitals officiels de Google. */
const VITALS = [
  {
    key: 'lcpMs' as const,
    label: 'LCP',
    title: 'Affichage du plus gros élément',
    good: 2500,
    poor: 4000,
    format: (value: number) => `${(value / 1000).toFixed(1)} s`,
  },
  {
    key: 'inpMs' as const,
    label: 'INP',
    title: 'Réactivité aux interactions',
    good: 200,
    poor: 500,
    format: (value: number) => `${Math.round(value)} ms`,
  },
  {
    key: 'cls' as const,
    label: 'CLS',
    title: 'Stabilité visuelle',
    good: 0.1,
    poor: 0.25,
    format: (value: number) => value.toFixed(2),
  },
];

const WEIGHT_TARGET_KB = 500;

function vitalTone(value: number, good: number, poor: number) {
  if (value <= good) return { className: 'text-ok', label: 'bon' };
  if (value <= poor) return { className: 'text-warn', label: 'à améliorer' };
  return { className: 'text-danger', label: 'insuffisant' };
}

/**
 * Panneau de performance.
 *
 * C'est l'angle différenciant du projet : après chaque déploiement, le
 * pipeline interroge PageSpeed Insights et les scores s'affichent ici, à
 * côté de l'URL live. En démo, c'est le moment où l'argument « optimisé »
 * cesse d'être un mot et devient un chiffre.
 */
export function PerformancePanel({
  site,
  onMeasure,
  measuring,
}: {
  site: SiteSchema;
  onMeasure: () => void;
  measuring: boolean;
}) {
  const performance = site.performance;
  const lighthouse = performance?.lighthouse;
  const vitals = performance?.coreWebVitals;
  const weight = performance?.totalPageWeightKb;
  const audit = React.useMemo(() => auditForLighthouse(site), [site]);

  const deployed = site.deployment?.status === 'live';

  return (
    <div className="flex flex-col gap-5">
      {!deployed && (
        <div className="flex items-start gap-2.5 rounded-md border border-dashed border-line bg-surface-2/40 p-3">
          <Gauge className="mt-px h-4 w-4 shrink-0 text-ink-3" />
          <p className="text-[12.5px] leading-relaxed text-ink-3">
            Les scores sont mesurés sur le site réellement en ligne. Déployez une première fois pour
            les obtenir.
          </p>
        </div>
      )}

      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <p className="text-[11px] font-medium tracking-[0.1em] text-ink-3 uppercase">Lighthouse</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={onMeasure}
            loading={measuring}
            disabled={!deployed || measuring}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Remesurer
          </Button>
        </div>

        <div className="grid grid-cols-4 gap-1">
          <ScoreGauge value={lighthouse?.performance} label="Performance" />
          <ScoreGauge value={lighthouse?.accessibility} label="Accessibilité" />
          <ScoreGauge value={lighthouse?.bestPractices} label="Pratiques" />
          <ScoreGauge value={lighthouse?.seo} label="SEO" />
        </div>

        {performance?.lastCheckedAt && (
          <p className="mt-3 text-center text-[11px] text-ink-3">
            Mesuré le{' '}
            {new Date(performance.lastCheckedAt).toLocaleString('fr-FR', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}{' '}
            via PageSpeed Insights
          </p>
        )}
      </div>

      <div>
        <p className="mb-2.5 text-[11px] font-medium tracking-[0.1em] text-ink-3 uppercase">
          Core Web Vitals
        </p>
        <div className="grid grid-cols-3 gap-2">
          {VITALS.map((vital) => {
            const value = vitals?.[vital.key];
            const tone = value === undefined ? null : vitalTone(value, vital.good, vital.poor);
            return (
              <div
                key={vital.key}
                className="rounded-md border border-line bg-surface-2/40 p-2.5"
                title={vital.title}
              >
                <p className="text-[10px] tracking-wide text-ink-3 uppercase">{vital.label}</p>
                <p
                  className={cn(
                    'mt-1 font-display text-[17px] leading-none tabular-nums',
                    tone?.className ?? 'text-ink-3',
                  )}
                >
                  {value === undefined ? '—' : vital.format(value)}
                </p>
                <p className={cn('mt-1 text-[10px]', tone?.className ?? 'text-ink-3')}>
                  {tone?.label ?? 'en attente'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <p className="text-[11px] font-medium tracking-[0.1em] text-ink-3 uppercase">
            Poids de la page
          </p>
          <p className="text-[12px] text-ink-3">
            cible &lt; {WEIGHT_TARGET_KB} Ko
          </p>
        </div>
        {weight === undefined ? (
          <p className="text-[12.5px] text-ink-3">Non mesuré.</p>
        ) : (
          <>
            <div className="flex items-baseline gap-2">
              <span
                className={cn(
                  'font-display text-2xl leading-none tabular-nums',
                  weight <= WEIGHT_TARGET_KB ? 'text-ok' : 'text-warn',
                )}
              >
                {weight}
              </span>
              <span className="text-[12px] text-ink-3">Ko transférés</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full transition-[width] duration-700"
                style={{
                  width: `${Math.min(100, (weight / (WEIGHT_TARGET_KB * 2)) * 100)}%`,
                  backgroundColor: weight <= WEIGHT_TARGET_KB ? 'var(--ok)' : 'var(--warn)',
                }}
              />
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-ink-3">
              Un site vitrine Wix ou WordPress mal optimisé pèse 2 à 3 Mo. Sur une connexion 3G,
              l&apos;écart se compte en dizaines de secondes.
            </p>
          </>
        )}
      </div>

      <div>
        <p className="mb-2 text-[11px] font-medium tracking-[0.1em] text-ink-3 uppercase">
          Contrôles avant déploiement
        </p>
        {audit.length === 0 ? (
          <div className="flex items-start gap-2 rounded-md border border-ok/20 bg-ok/8 p-2.5">
            <CheckCircle2 className="mt-px h-3.5 w-3.5 shrink-0 text-ok" />
            <p className="text-[12.5px] text-ink-2">
              Textes alternatifs et balises SEO présents — rien ne pénalise le score.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {audit.map((issue) => (
              <li
                key={issue.path}
                className="flex items-start gap-2 rounded-md border border-warn/25 bg-warn/8 p-2.5"
              >
                <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0 text-warn" />
                <div className="min-w-0">
                  <p className="text-[12.5px] leading-snug text-ink-2">{issue.message}</p>
                  <p className="mt-0.5 truncate font-mono text-[10.5px] text-ink-3">{issue.path}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {site.deployment?.url && (
        <a
          href={site.deployment.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-md border border-line py-2 text-[12.5px] text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
        >
          Mesurer sur PageSpeed Insights
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
    </div>
  );
}
