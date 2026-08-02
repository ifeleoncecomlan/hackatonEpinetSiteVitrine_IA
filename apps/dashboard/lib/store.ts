'use client';

import * as React from 'react';

import type { SiteSchema } from '@svia/schema';

import exampleSite from '@/mocks/example-site.json';
import portfolioSite from '@/mocks/portfolio-site.json';

/**
 * Store client des projets.
 *
 * Tient lieu de base de données tant que Supabase (Personne 2) n'est pas
 * branché : même forme de données, même opérations. Le jour du branchement,
 * seules les fonctions de `lib/api.ts` changent — les composants lisent
 * toujours d'ici.
 *
 * Persisté dans localStorage pour qu'un rafraîchissement en pleine démo ne
 * fasse pas perdre le projet en cours.
 */

const STORAGE_KEY = 'svia.projects.v1';

interface State {
  projects: SiteSchema[];
  /** Historique de versions par projet, du plus récent au plus ancien. */
  history: Record<string, SiteSchema[]>;
  hydrated: boolean;
  /**
   * Renseigné quand l'écriture dans localStorage échoue — en pratique le
   * quota (~5 Mo) dépassé par les photos stockées en data URL tant que
   * Supabase Storage n'est pas branché. Échouer en silence ferait perdre
   * son travail à l'utilisateur sans qu'il comprenne pourquoi.
   */
  storageWarning: string | null;
}

const SEED: SiteSchema[] = [exampleSite as SiteSchema, portfolioSite as SiteSchema];

let state: State = { projects: SEED, history: {}, hydrated: false, storageWarning: null };

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function persist() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ projects: state.projects, history: state.history }),
    );
    if (state.storageWarning) {
      state.storageWarning = null;
      emit();
    }
  } catch {
    // L'application continue de fonctionner en mémoire, mais le
    // rafraîchissement fera tout perdre : il faut le dire.
    const message =
      "Espace de stockage local saturé — vos dernières photos ne survivront pas à un rafraîchissement. Elles seront envoyées normalement une fois Supabase Storage branché ; en attendant, allégez la galerie ou supprimez un projet.";
    if (state.storageWarning !== message) {
      state.storageWarning = message;
      emit();
    }
  }
}

export function dismissStorageWarning() {
  if (!state.storageWarning) return;
  state.storageWarning = null;
  emit();
}

function setState(next: Partial<State>) {
  state = { ...state, ...next };
  emit();
  if (state.hydrated) persist();
}

/** Relit le localStorage. Appelé une fois, au montage du provider. */
export function hydrateStore() {
  if (state.hydrated || typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Pick<State, 'projects' | 'history'>;
      if (Array.isArray(parsed.projects)) {
        state = {
          projects: parsed.projects,
          history: parsed.history ?? {},
          hydrated: true,
          storageWarning: null,
        };
        emit();
        return;
      }
    }
  } catch {
    // Données corrompues : on repart des projets de démonstration.
  }
  state = { ...state, hydrated: true };
  emit();
  persist();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => state;
const getServerSnapshot = () => state;

export function useStore(): State {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useProjects(): SiteSchema[] {
  return useStore().projects;
}

export function useProject(projectId: string): SiteSchema | undefined {
  return useStore().projects.find((project) => project.projectId === projectId);
}

export function useProjectHistory(projectId: string): SiteSchema[] {
  return useStore().history[projectId] ?? [];
}

// ── Mutations ────────────────────────────────────────────────────────────

export function addProject(site: SiteSchema) {
  setState({ projects: [site, ...state.projects.filter((p) => p.projectId !== site.projectId)] });
}

/**
 * Remplace un projet.
 *
 * `snapshot` archive la version précédente : c'est ce qui alimente
 * l'historique de versions, et ce qui permet d'annuler une édition par
 * prompt qui aurait mal tourné. Les modifications inline au fil de la
 * frappe ne prennent pas de snapshot (sinon l'historique serait illisible).
 */
export function updateProject(
  projectId: string,
  updater: (site: SiteSchema) => SiteSchema,
  options: { snapshot?: boolean; bumpVersion?: boolean } = {},
) {
  const current = state.projects.find((project) => project.projectId === projectId);
  if (!current) return;

  const updated = updater(current);
  updated.updatedAt = new Date().toISOString();
  if (options.bumpVersion) updated.version = (current.version ?? 1) + 1;

  const history = options.snapshot
    ? {
        ...state.history,
        [projectId]: [current, ...(state.history[projectId] ?? [])].slice(0, 20),
      }
    : state.history;

  setState({
    projects: state.projects.map((project) => (project.projectId === projectId ? updated : project)),
    history,
  });
}

export function restoreVersion(projectId: string, index: number) {
  const versions = state.history[projectId] ?? [];
  const target = versions[index];
  if (!target) return;
  updateProject(projectId, () => structuredClone(target), { snapshot: true, bumpVersion: true });
}

export function deleteProject(projectId: string) {
  const { [projectId]: _removed, ...history } = state.history;
  setState({
    projects: state.projects.filter((project) => project.projectId !== projectId),
    history,
  });
}

export function duplicateProject(projectId: string): SiteSchema | undefined {
  const source = state.projects.find((project) => project.projectId === projectId);
  if (!source) return undefined;

  const copy = structuredClone(source);
  copy.projectId = `proj_${Math.random().toString(36).slice(2, 10)}`;
  copy.meta.businessName = `${source.meta.businessName} (copie)`;
  copy.version = 1;
  copy.createdAt = new Date().toISOString();
  copy.updatedAt = copy.createdAt;
  copy.deployment = { provider: source.deployment?.provider ?? 'wayhost', status: 'idle', url: null };
  delete copy.performance;

  addProject(copy);
  return copy;
}
