import type { Metadata, Viewport } from 'next';

import { ToastProvider } from '@/components/ui/toast';

import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Vitrine IA — générateur de sites vitrines',
    template: '%s · Vitrine IA',
  },
  description:
    'Décrivez votre activité, obtenez un site vitrine complet, léger et déjà en ligne. Généré par IA, déployé automatiquement, mesuré par Lighthouse.',
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf8f5' },
    { media: '(prefers-color-scheme: dark)', color: '#121110' },
  ],
};

/**
 * Applique le thème avant le premier rendu.
 * Sans ça, un utilisateur en mode sombre voit un éclair blanc au chargement —
 * détail visible en démo, corrigé en trois lignes.
 */
const THEME_INIT = `
try {
  var stored = localStorage.getItem('svia.theme');
  var dark = stored ? stored === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  if (dark) document.documentElement.classList.add('dark');
} catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      </head>
      <body className="min-h-screen antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
