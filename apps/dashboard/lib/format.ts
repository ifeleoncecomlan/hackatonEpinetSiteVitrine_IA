'use client';

import * as React from 'react';

/**
 * Formatage des dates et heures — côté client uniquement.
 *
 * Tout ce qui dépend de « maintenant » ou du fuseau du navigateur est un
 * piège en rendu serveur : le HTML produit sur le serveur et celui produit à
 * l'hydratation sont calculés à deux instants différents, dans deux fuseaux
 * potentiellement différents. React compare les deux et signale une
 * divergence — visible uniquement quand la seconde change au mauvais moment,
 * donc pénible à reproduire.
 *
 * D'où la règle appliquée ici : rien de temporel n'est rendu avant le
 * montage. `useMounted()` donne le drapeau, les composants affichent un
 * substitut stable en attendant.
 */

/** `false` au rendu serveur et au premier rendu client, `true` ensuite. */
export function useMounted(): boolean {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  return mounted;
}

/**
 * Date « nue » (`2026-09-12`) formatée en toutes lettres.
 *
 * Forcée en UTC : une date sans heure est interprétée à minuit UTC, et la
 * rendre dans le fuseau local décalerait l'affichage d'un jour à l'ouest de
 * Greenwich. Le Bénin est à UTC+1, donc invisible en local — mais un
 * utilisateur au Brésil verrait la veille.
 */
export function formatDayDate(value: string): string {
  const date = new Date(value.length <= 10 ? `${value}T00:00:00Z` : value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
}

/** Date complète, pour une échéance. */
export function formatLongDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Date et heure courtes, pour un horodatage de mesure. */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Date courte absolue — le substitut affiché tant que « maintenant » est inconnu. */
export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

/** « il y a 3 min ». Ne doit être appelée qu'après montage. */
export function formatRelative(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';

  const minutes = Math.round((Date.now() - date.getTime()) / 6e4);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `il y a ${minutes} min`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;

  const days = Math.round(hours / 24);
  if (days < 31) return `il y a ${days} j`;

  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}
