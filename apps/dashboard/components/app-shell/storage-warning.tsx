'use client';

import { AlertTriangle, X } from 'lucide-react';
import * as React from 'react';

import { dismissStorageWarning, useStore } from '@/lib/store';

/**
 * Avertit quand le stockage local sature.
 *
 * N'apparaît qu'en mode maquette : une fois Supabase Storage branché, les
 * photos ne transitent plus par localStorage et ce bandeau devient
 * impossible à déclencher.
 */
export function StorageWarning() {
  const { storageWarning } = useStore();
  if (!storageWarning) return null;

  return (
    <div
      role="status"
      className="animate-[var(--animate-fade-in)] flex items-start gap-2.5 border-b border-warn/25 bg-warn/10 px-4 py-2.5"
    >
      <AlertTriangle className="mt-px h-4 w-4 shrink-0 text-warn" />
      <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-ink-2">{storageWarning}</p>
      <button
        type="button"
        onClick={dismissStorageWarning}
        aria-label="Masquer l'avertissement"
        className="-m-1 rounded-xs p-1 text-ink-3 transition-colors hover:text-ink"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
