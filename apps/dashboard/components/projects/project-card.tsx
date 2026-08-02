'use client';

import { Copy, ExternalLink, MoreHorizontal, Trash2 } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { CATEGORY_LABELS, type SiteSchema } from '@svia/schema';

import { ProjectThumbnail } from '@/components/projects/project-thumbnail';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { ScoreBar } from '@/components/ui/score-gauge';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import { deleteProject, duplicateProject } from '@/lib/store';

const STATUS: Record<string, { label: string; tone: 'neutral' | 'accent' | 'ok' | 'warn' | 'danger' }> = {
  idle: { label: 'Brouillon', tone: 'neutral' },
  building: { label: 'Build en cours', tone: 'warn' },
  deploying: { label: 'Déploiement', tone: 'warn' },
  live: { label: 'En ligne', tone: 'ok' },
  failed: { label: 'Échec', tone: 'danger' },
};

function relativeDate(iso?: string): string {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diff / 6e4);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 31) return `il y a ${days} j`;
  return new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function ProjectCard({ site }: { site: SiteSchema }) {
  const { push } = useToast();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!menuOpen) return;
    const onClick = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  const status = STATUS[site.deployment?.status ?? 'idle'] ?? STATUS.idle;
  const lighthouse = site.performance?.lighthouse;

  return (
    <>
      <Card interactive className="group relative flex flex-col overflow-hidden">
        <Link
          href={`/projets/${site.projectId}`}
          className="block focus-visible:outline-none"
          aria-label={`Ouvrir ${site.meta.businessName}`}
        >
          <div className="relative h-40 border-b border-line">
            <ProjectThumbnail site={site} className="h-full w-full" />
            <div className="absolute inset-0 bg-linear-to-t from-ink/8 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
          </div>
        </Link>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link href={`/projets/${site.projectId}`} className="block">
                <h3 className="truncate text-[14px] leading-tight font-semibold text-ink transition-colors group-hover:text-accent">
                  {site.meta.businessName}
                </h3>
              </Link>
              <p className="mt-1 truncate text-[12px] text-ink-3">
                {CATEGORY_LABELS[site.meta.category]} · {site.meta.sector.replace(/-/g, ' ')}
              </p>
            </div>

            <div className="relative shrink-0" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="Actions du projet"
                aria-expanded={menuOpen}
                className="grid h-7 w-7 place-items-center rounded-sm text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
              >
                <MoreHorizontal className="h-4 w-4" />
              </button>
              {menuOpen && (
                <div className="animate-[var(--animate-fade-in)] absolute top-8 right-0 z-20 w-44 overflow-hidden rounded-md border border-line bg-surface py-1 shadow-float">
                  <button
                    type="button"
                    onClick={() => {
                      const copy = duplicateProject(site.projectId);
                      setMenuOpen(false);
                      if (copy) push({ tone: 'success', title: 'Projet dupliqué', description: copy.meta.businessName });
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Dupliquer
                  </button>
                  {site.deployment?.url && (
                    <a
                      href={site.deployment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Ouvrir le site
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmDelete(true);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-[13px] text-danger transition-colors hover:bg-danger/8"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Supprimer
                  </button>
                </div>
              )}
            </div>
          </div>

          {lighthouse ? (
            <div className="flex gap-3">
              <ScoreBar value={lighthouse.performance} label="Perf" />
              <ScoreBar value={lighthouse.accessibility} label="A11y" />
              <ScoreBar value={lighthouse.seo} label="SEO" />
            </div>
          ) : (
            <p className="text-[12px] text-ink-3">
              Pas encore de score — il apparaît après le premier déploiement.
            </p>
          )}

          <div className="mt-auto flex items-center justify-between gap-2 pt-1">
            <Badge tone={status.tone}>
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  status.tone === 'ok' && 'bg-ok',
                  status.tone === 'warn' && 'animate-[var(--animate-pulse-ring)] bg-warn',
                  status.tone === 'danger' && 'bg-danger',
                  status.tone === 'neutral' && 'bg-ink-3',
                )}
              />
              {status.label}
            </Badge>
            <span className="text-[11px] text-ink-3">{relativeDate(site.updatedAt)}</span>
          </div>
        </div>
      </Card>

      <Dialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Supprimer ce projet ?"
        description={`« ${site.meta.businessName} » et son historique de versions seront retirés du tableau de bord. Le site déjà déployé, lui, reste en ligne.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Annuler
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                deleteProject(site.projectId);
                setConfirmDelete(false);
                push({ tone: 'info', title: 'Projet supprimé' });
              }}
            >
              Supprimer
            </Button>
          </>
        }
      />
    </>
  );
}
