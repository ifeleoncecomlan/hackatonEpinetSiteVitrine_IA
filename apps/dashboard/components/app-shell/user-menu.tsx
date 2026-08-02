'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import { signOut, useSession } from '@/lib/auth';

/** Initiales du nom — évite d'avoir à gérer un avatar avant Supabase Storage. */
function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

export function UserMenu() {
  const router = useRouter();
  const { session } = useSession();

  if (!session) return null;

  return (
    <div className="flex items-center gap-2.5 border-t border-line pt-3">
      <span
        aria-hidden
        className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent"
      >
        {initials(session.fullName)}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[12.5px] font-medium text-ink capitalize">{session.fullName}</p>
        <p className="truncate text-[11px] text-ink-3">{session.email}</p>
      </div>

      <button
        type="button"
        onClick={() => {
          signOut();
          router.replace('/connexion');
        }}
        aria-label="Se déconnecter"
        title="Se déconnecter"
        className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-3 transition-colors hover:bg-surface-2 hover:text-danger"
      >
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
