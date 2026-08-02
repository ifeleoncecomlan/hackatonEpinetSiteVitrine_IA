import * as React from 'react';

import { Sidebar } from '@/components/app-shell/sidebar';
import { StorageWarning } from '@/components/app-shell/storage-warning';
import { StoreHydrator } from '@/components/app-shell/store-hydrator';

/** Coquille de navigation — tableau de bord, galerie, brief. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <StoreHydrator />
      <Sidebar />
      <main className="lg:pl-[15.5rem]">
        <StorageWarning />
        {children}
      </main>
    </div>
  );
}
