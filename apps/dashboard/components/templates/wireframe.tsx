import * as React from 'react';

import type { TemplateMeta } from '@/lib/templates';

/**
 * Vignette filaire d'un template.
 *
 * Dessinée en SVG plutôt qu'en capture d'écran : rien à produire, rien à
 * stocker, et la vignette prend automatiquement les couleurs de la palette
 * survolée. C'est aussi plus honnête — elle montre la STRUCTURE, qui est ce
 * que le choix du template détermine réellement.
 */
export function TemplateWireframe({
  layout,
  primary,
  accent,
  className,
}: {
  layout: TemplateMeta['wireframe'];
  primary: string;
  accent: string;
  className?: string;
}) {
  const line = `color-mix(in oklab, ${primary} 22%, #ffffff)`;
  const soft = `color-mix(in oklab, ${primary} 12%, #ffffff)`;

  return (
    <svg
      viewBox="0 0 200 130"
      className={className}
      role="img"
      aria-label={`Aperçu de structure — disposition ${layout}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="200" height="130" fill={`color-mix(in oklab, ${primary} 4%, #ffffff)`} />

      {/* Barre de navigation, commune à toutes les dispositions */}
      <rect x="14" y="12" width="26" height="5" rx="2.5" fill={primary} opacity="0.85" />
      <rect x="146" y="12.5" width="16" height="4" rx="2" fill={line} />
      <rect x="166" y="12.5" width="20" height="4" rx="2" fill={accent} opacity="0.8" />

      {layout === 'split' && (
        <>
          <rect x="14" y="32" width="74" height="9" rx="3" fill={primary} opacity="0.75" />
          <rect x="14" y="45" width="60" height="5" rx="2.5" fill={line} />
          <rect x="14" y="54" width="46" height="5" rx="2.5" fill={line} />
          <rect x="14" y="66" width="30" height="8" rx="3" fill={accent} />
          <rect x="102" y="30" width="84" height="52" rx="4" fill={soft} />
          <rect x="14" y="94" width="54" height="24" rx="3" fill={soft} />
          <rect x="77" y="94" width="54" height="24" rx="3" fill={soft} />
          <rect x="140" y="94" width="46" height="24" rx="3" fill={soft} />
        </>
      )}

      {layout === 'stacked' && (
        <>
          <rect x="14" y="28" width="172" height="34" rx="4" fill={soft} />
          <rect x="30" y="38" width="70" height="7" rx="3" fill={primary} opacity="0.7" />
          <rect x="30" y="49" width="40" height="5" rx="2.5" fill={accent} opacity="0.85" />
          <rect x="14" y="70" width="40" height="18" rx="3" fill={line} />
          <rect x="58" y="70" width="40" height="18" rx="3" fill={line} />
          <rect x="102" y="70" width="40" height="18" rx="3" fill={line} />
          <rect x="146" y="70" width="40" height="18" rx="3" fill={line} />
          <rect x="14" y="96" width="86" height="22" rx="3" fill={soft} />
          <rect x="106" y="96" width="80" height="22" rx="3" fill={accent} opacity="0.25" />
        </>
      )}

      {layout === 'mosaic' && (
        <>
          <rect x="14" y="28" width="172" height="18" rx="3" fill={primary} opacity="0.12" />
          <rect x="52" y="33" width="96" height="8" rx="4" fill={primary} opacity="0.6" />
          <rect x="14" y="52" width="54" height="42" rx="3" fill={soft} />
          <rect x="72" y="52" width="54" height="28" rx="3" fill={line} />
          <rect x="130" y="52" width="56" height="42" rx="3" fill={line} />
          <rect x="72" y="84" width="54" height="10" rx="3" fill={accent} opacity="0.55" />
          <rect x="14" y="100" width="172" height="18" rx="3" fill={soft} />
        </>
      )}

      {layout === 'centered' && (
        <>
          <rect x="46" y="32" width="108" height="9" rx="4" fill={primary} opacity="0.75" />
          <rect x="62" y="46" width="76" height="5" rx="2.5" fill={line} />
          <rect x="80" y="58" width="40" height="9" rx="4" fill={accent} />
          <rect x="40" y="76" width="120" height="30" rx="4" fill={soft} />
          <rect x="66" y="85" width="34" height="6" rx="3" fill={primary} opacity="0.5" />
          <rect x="104" y="85" width="24" height="6" rx="3" fill={accent} opacity="0.6" />
          <rect x="72" y="112" width="56" height="8" rx="4" fill={accent} />
        </>
      )}

      {layout === 'timeline' && (
        <>
          <rect x="14" y="26" width="172" height="26" rx="4" fill={primary} opacity="0.85" />
          <rect x="40" y="34" width="18" height="10" rx="2" fill="#fff" opacity="0.85" />
          <rect x="64" y="34" width="18" height="10" rx="2" fill="#fff" opacity="0.7" />
          <rect x="88" y="34" width="18" height="10" rx="2" fill="#fff" opacity="0.55" />
          <rect x="112" y="34" width="18" height="10" rx="2" fill="#fff" opacity="0.4" />
          <line x1="22" y1="62" x2="22" y2="118" stroke={line} strokeWidth="2" />
          {[64, 82, 100].map((y, index) => (
            <React.Fragment key={y}>
              <circle cx="22" cy={y + 3} r="3" fill={accent} />
              <rect x="32" y={y} width={70 - index * 12} height="6" rx="3" fill={primary} opacity="0.55" />
              <rect x="32" y={y + 9} width={110 - index * 18} height="4" rx="2" fill={line} />
            </React.Fragment>
          ))}
        </>
      )}

      {layout === 'editorial' && (
        <>
          <rect x="14" y="30" width="96" height="9" rx="3" fill={primary} opacity="0.75" />
          <rect x="14" y="44" width="72" height="5" rx="2.5" fill={line} />
          <rect x="124" y="28" width="62" height="62" rx="31" fill={soft} />
          <rect x="14" y="58" width="96" height="4" rx="2" fill={line} />
          <rect x="14" y="66" width="82" height="4" rx="2" fill={line} />
          <rect x="14" y="80" width="34" height="8" rx="3" fill={accent} />
          <rect x="14" y="98" width="84" height="20" rx="3" fill={soft} />
          <rect x="104" y="98" width="82" height="20" rx="3" fill={soft} />
        </>
      )}
    </svg>
  );
}
