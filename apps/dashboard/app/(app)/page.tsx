'use client';

import { Gauge, LayoutGrid, Plus, Rocket, Search } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { CATEGORY_LABELS, CATEGORIES, type Category } from '@svia/schema';

import { ProjectCard } from '@/components/projects/project-card';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/field';
import { EmptyState, PageHeader } from '@/components/ui/misc';
import { useProjects } from '@/lib/store';

function Stat({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ElementType;
  value: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-line bg-surface px-4 py-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-sm bg-accent-soft text-accent">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="font-display text-lg leading-none text-ink tabular-nums">{value}</p>
        <p className="mt-1 truncate text-[11px] text-ink-3">{label}</p>
      </div>
    </div>
  );
}

export default function ProjectsPage() {
  const projects = useProjects();
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState<Category | 'all'>('all');

  const filtered = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (category !== 'all' && project.meta.category !== category) return false;
      if (!needle) return true;
      return (
        project.meta.businessName.toLowerCase().includes(needle) ||
        project.meta.sector.toLowerCase().includes(needle)
      );
    });
  }, [projects, query, category]);

  const live = projects.filter((project) => project.deployment?.status === 'live');
  const measured = projects.filter((project) => project.performance?.lighthouse?.performance != null);
  const averagePerf = measured.length
    ? Math.round(
        measured.reduce((sum, project) => sum + (project.performance!.lighthouse!.performance ?? 0), 0) /
          measured.length,
      )
    : null;

  return (
    <div className="mx-auto max-w-[80rem] px-5 py-8 sm:px-8 lg:py-10">
      <PageHeader
        eyebrow="Tableau de bord"
        title="Mes sites vitrines"
        description="Chaque site est un projet enregistré : on le rouvre, on le modifie, il se redéploie sur la même adresse."
      />

      <div className="mb-7 grid gap-3 sm:grid-cols-3">
        <Stat icon={LayoutGrid} value={projects.length} label={projects.length > 1 ? 'projets' : 'projet'} />
        <Stat icon={Rocket} value={live.length} label="en ligne" />
        <Stat
          icon={Gauge}
          value={averagePerf === null ? '—' : averagePerf}
          label="performance Lighthouse moyenne"
        />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-3" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher un projet ou un secteur…"
            aria-label="Rechercher un projet"
            className="pl-9"
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            value={category}
            onChange={(event) => setCategory(event.target.value as Category | 'all')}
            aria-label="Filtrer par catégorie"
          >
            <option value="all">Toutes les catégories</option>
            {CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {CATEGORY_LABELS[value]}
              </option>
            ))}
          </Select>
        </div>
        <Link
          href="/nouveau"
          className="inline-flex h-9.5 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg shadow-card transition-colors hover:bg-accent-hover"
        >
          <Plus className="h-4 w-4" />
          Nouveau site
        </Link>
      </div>

      {filtered.length === 0 ? (
        projects.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="Aucun projet pour l'instant"
            description="Décrivez une activité en quelques phrases : le site complet, ses textes et ses images sont générés, puis mis en ligne."
            action={
              <Link
                href="/nouveau"
                className="inline-flex h-9.5 items-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg shadow-card transition-colors hover:bg-accent-hover"
              >
                <Plus className="h-4 w-4" />
                Créer mon premier site
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={Search}
            title="Aucun résultat"
            description="Aucun projet ne correspond à cette recherche."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
              >
                Réinitialiser les filtres
              </Button>
            }
          />
        )
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.projectId} site={project} />
          ))}
        </div>
      )}
    </div>
  );
}
