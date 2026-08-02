'use client';

import { ArrowRight, Menu, X } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { ThemeToggle } from '@/components/app-shell/theme-toggle';
import { cn } from '@/lib/cn';
import { hydrateSession, useSession } from '@/lib/auth';

const LINKS = [
  { href: '#fonctionnement', label: 'Fonctionnement' },
  { href: '#categories', label: 'Catégories' },
  { href: '#performance', label: 'Performance' },
];

export function MarketingHeader() {
  const { session, ready } = useSession();
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => hydrateSession(), []);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-colors duration-200',
        scrolled ? 'border-line bg-paper/85 backdrop-blur-md' : 'border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3 sm:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Vitrine IA">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-accent text-accent-fg shadow-card">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
              <rect x="4" y="4" width="16" height="6" rx="1.5" fill="currentColor" opacity="0.95" />
              <rect x="4" y="12.5" width="9" height="2.4" rx="1.2" fill="currentColor" opacity="0.6" />
              <rect x="4" y="17" width="13" height="2.4" rx="1.2" fill="currentColor" opacity="0.35" />
            </svg>
          </span>
          <span className="font-display text-[15px] tracking-tight text-ink">Vitrine IA</span>
        </Link>

        <nav className="hidden flex-1 items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-1.5 text-[13px] font-medium text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <ThemeToggle className="grid h-8 w-8 place-items-center rounded-md text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink" />

          {ready && session ? (
            <Link
              href="/projets"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-3.5 text-[13px] font-medium text-accent-fg shadow-card transition-colors hover:bg-accent-hover"
            >
              Mes projets
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/connexion"
                className="hidden h-9 items-center rounded-md px-3 text-[13px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink sm:inline-flex"
              >
                Connexion
              </Link>
              <Link
                href="/inscription"
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-3.5 text-[13px] font-medium text-accent-fg shadow-card transition-colors hover:bg-accent-hover"
              >
                Commencer
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={open}
            className="grid h-9 w-9 place-items-center rounded-md text-ink-2 transition-colors hover:bg-surface-2 md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="animate-[var(--animate-fade-in)] border-t border-line bg-paper px-5 py-2 md:hidden">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-md px-2 py-2 text-[13.5px] font-medium text-ink-2 transition-colors hover:bg-surface-2"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
