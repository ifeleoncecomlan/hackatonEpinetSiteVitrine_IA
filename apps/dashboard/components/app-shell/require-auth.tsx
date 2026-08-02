'use client';

import { usePathname, useRouter } from 'next/navigation';
import * as React from 'react';

import { hydrateSession, useSession } from '@/lib/auth';

/**
 * Garde des écrans applicatifs.
 *
 * La session vit dans le localStorage : elle est donc inconnue au rendu
 * serveur. On ne décide rien tant que `ready` est faux, sinon on renverrait
 * vers la connexion un utilisateur parfaitement authentifié, le temps d'un
 * aller-retour — et le HTML serveur ne correspondrait plus au client.
 *
 * Le chemin courant est passé en `next` pour que la connexion ramène là où
 * l'utilisateur voulait aller, et non systématiquement au tableau de bord.
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { session, ready } = useSession();

  React.useEffect(() => hydrateSession(), []);

  React.useEffect(() => {
    if (ready && !session) {
      router.replace(`/connexion?next=${encodeURIComponent(pathname)}`);
    }
  }, [ready, session, pathname, router]);

  if (!ready || !session) {
    return (
      <div className="grid min-h-screen place-items-center px-6">
        <div className="flex flex-col items-center gap-3">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-line border-t-accent" />
          <p className="text-[12.5px] text-ink-3">
            {ready ? 'Redirection vers la connexion…' : 'Chargement de votre espace…'}
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
