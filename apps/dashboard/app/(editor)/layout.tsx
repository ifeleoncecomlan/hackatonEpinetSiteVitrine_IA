import * as React from 'react';

import { RequireAuth } from '@/components/app-shell/require-auth';
import { StorageWarning } from '@/components/app-shell/storage-warning';
import { StoreHydrator } from '@/components/app-shell/store-hydrator';

/**
 * Coquille de l'éditeur — délibérément sans la navigation latérale.
 *
 * L'éditeur est un plan de travail : il a déjà son propre panneau à gauche
 * et son propre retour en haut. Garder la navigation générale en plus
 * volerait 250 px à la prévisualisation, qui est ce qu'on vient regarder.
 */
export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth>
      <StoreHydrator />
      <StorageWarning />
      {children}
    </RequireAuth>
  );
}
