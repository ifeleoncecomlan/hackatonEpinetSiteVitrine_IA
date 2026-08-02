'use client';

import { LayoutGrid, Menu, Plus, Shapes, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as React from 'react';

import { ThemeToggle } from '@/components/app-shell/theme-toggle';
import { UserMenu } from '@/components/app-shell/user-menu';
import { Badge } from '@/components/ui/badge';
import { IS_MOCKED } from '@/lib/api';
import { cn } from '@/lib/cn';

const NAV = [
  { href: '/projets', label: 'Mes projets', icon: LayoutGrid, exact: true },
  { href: '/modeles', label: 'Modèles', icon: Shapes, exact: false },
];

function Mark() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Vitrine IA — accueil">
      <span className="relative grid h-8 w-8 place-items-center rounded-md bg-accent text-accent-fg shadow-card">
        {/* Trois traits : la coupe d'une page vitrine réduite à son squelette. */}
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
          <rect x="4" y="4" width="16" height="6" rx="1.5" fill="currentColor" opacity="0.95" />
          <rect x="4" y="12.5" width="9" height="2.4" rx="1.2" fill="currentColor" opacity="0.6" />
          <rect x="4" y="17" width="13" height="2.4" rx="1.2" fill="currentColor" opacity="0.35" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[15px] tracking-tight text-ink">Vitrine IA</span>
        <span className="mt-0.5 text-[10px] tracking-[0.12em] text-ink-3 uppercase">Team JITH</span>
      </span>
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-0.5">
      {NAV.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'group relative flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors duration-150',
              active ? 'bg-surface-2 text-ink' : 'text-ink-3 hover:bg-surface-2/60 hover:text-ink',
            )}
          >
            <span
              className={cn(
                'absolute top-1/2 left-0 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent transition-opacity duration-150',
                active ? 'opacity-100' : 'opacity-0',
              )}
            />
            <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-accent' : 'text-ink-3')} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col gap-6 p-4">
      <Mark />

      <Link
        href="/nouveau"
        onClick={onNavigate}
        className="inline-flex h-9.5 items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg shadow-card transition-colors duration-150 hover:bg-accent-hover"
      >
        <Plus className="h-4 w-4" />
        Nouveau site
      </Link>

      <NavLinks onNavigate={onNavigate} />

      <div className="mt-auto flex flex-col gap-3">
        {IS_MOCKED && (
          <div className="rounded-md border border-dashed border-line bg-surface-2/50 p-3">
            <Badge tone="gold">Mode maquette</Badge>
            <p className="mt-2 text-[11px] leading-relaxed text-ink-3">
              Génération, déploiement et scores sont simulés localement. Passez{' '}
              <code className="rounded-xs bg-surface px-1 py-px font-mono text-[10px] text-ink-2">
                NEXT_PUBLIC_USE_MOCKS
              </code>{' '}
              à <span className="font-mono text-[10px]">false</span> quand les Edge Functions
              répondent.
            </p>
          </div>
        )}

        <UserMenu />

        <div className="flex items-center justify-between border-t border-line pt-3">
          <span className="text-[11px] text-ink-3">Hackathon · v0.1</span>
          <ThemeToggle className="grid h-8 w-8 place-items-center rounded-md text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink" />
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      {/* Barre mobile */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-paper/85 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <Mark />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir le menu"
          className="grid h-9 w-9 place-items-center rounded-md text-ink-2 transition-colors hover:bg-surface-2"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-[var(--animate-fade-in)] absolute inset-0 bg-ink/35 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <aside className="animate-[var(--animate-fade-in)] absolute inset-y-0 left-0 w-[17rem] border-r border-line bg-paper shadow-float">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer le menu"
              className="absolute top-3 right-3 grid h-8 w-8 place-items-center rounded-md text-ink-3 hover:bg-surface-2"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      {/* Barre fixe desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[15.5rem] border-r border-line bg-paper-2/60 lg:block">
        <SidebarBody />
      </aside>
    </>
  );
}
