'use client';

import * as React from 'react';

import { hydrateStore } from '@/lib/store';

/**
 * Relit le localStorage une seule fois, après le premier rendu client.
 *
 * La relecture doit se faire APRÈS l'hydratation, sinon le HTML rendu par le
 * serveur (qui ne voit que les projets de démonstration) et celui du client
 * divergent, et React refait tout l'arbre en signalant une erreur.
 */
export function StoreHydrator() {
  React.useEffect(() => hydrateStore(), []);
  return null;
}
