'use client';

import { ArrowRight, Info } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';

import { PasswordField } from '@/components/auth/password-field';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import {
  AUTH_IS_MOCKED,
  AuthError,
  EMAIL_PATTERN,
  hydrateSession,
  signIn,
  useSession,
} from '@/lib/auth';

/**
 * `useSearchParams()` force le rendu côté client. Sans frontière Suspense,
 * Next refuse de prérendre la page — et une page de connexion qui n'existe
 * qu'après exécution du JavaScript s'affiche en retard. Le squelette
 * ci-dessous occupe la place le temps que le paramètre `next` soit lu.
 */
export default function SignInPage() {
  return (
    <React.Suspense fallback={<SignInSkeleton />}>
      <SignInForm />
    </React.Suspense>
  );
}

function SignInSkeleton() {
  return (
    <div aria-hidden>
      <div className="skeleton h-8 w-56 rounded-md" />
      <div className="skeleton mt-3 h-4 w-72 rounded-md" />
      <div className="mt-7 flex flex-col gap-4">
        <div className="skeleton h-16 rounded-md" />
        <div className="skeleton h-16 rounded-md" />
        <div className="skeleton h-11 rounded-md" />
      </div>
    </div>
  );
}

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session, ready } = useSession();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [errors, setErrors] = React.useState<{ email?: string; password?: string; form?: string }>({});
  const [pending, setPending] = React.useState(false);

  // `next` permet de revenir là où l'utilisateur voulait aller avant d'être
  // renvoyé ici par le garde de route.
  const next = searchParams.get('next') || '/projets';

  React.useEffect(() => hydrateSession(), []);

  // Déjà connecté : inutile de redemander: on renvoie directement au but.
  React.useEffect(() => {
    if (ready && session) router.replace(next);
  }, [ready, session, next, router]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();

    const found: typeof errors = {};
    if (!EMAIL_PATTERN.test(email.trim())) found.email = 'Adresse e-mail invalide.';
    if (!password) found.password = 'Saisissez votre mot de passe.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setPending(true);
    try {
      await signIn(email, password);
      router.replace(next);
    } catch (error) {
      setErrors({
        form: error instanceof AuthError || error instanceof Error
          ? error.message
          : 'La connexion a échoué.',
      });
      setPending(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-[28px] leading-tight text-ink">Content de vous revoir</h1>
      <p className="mt-2 text-[13.5px] leading-relaxed text-ink-3">
        Connectez-vous pour retrouver vos sites et leurs statistiques.
      </p>

      <form onSubmit={submit} noValidate className="mt-7 flex flex-col gap-4">
        {errors.form && (
          <p
            role="alert"
            className="rounded-md border border-danger/25 bg-danger/8 px-3 py-2.5 text-[12.5px] leading-relaxed text-ink-2"
          >
            {errors.form}
          </p>
        )}

        <Field label="Adresse e-mail" htmlFor="email" error={errors.email}>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="vous@exemple.bj"
            autoFocus
          />
        </Field>

        <PasswordField
          id="password"
          label="Mot de passe"
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoComplete="current-password"
          hint={
            <Link href="/connexion" className="text-accent underline-offset-2 hover:underline">
              Oublié ?
            </Link>
          }
        />

        <Button type="submit" size="lg" loading={pending} className="mt-1 w-full">
          Se connecter
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {AUTH_IS_MOCKED && (
        <div className="mt-5 flex items-start gap-2.5 rounded-md border border-dashed border-line bg-surface-2/50 p-3">
          <Info className="mt-px h-3.5 w-3.5 shrink-0 text-gold" />
          <p className="text-[12px] leading-relaxed text-ink-3">
            <span className="font-medium text-ink-2">Mode maquette.</span> Aucun compte n&apos;est
            vérifié : n&apos;importe quelle adresse valide et un mot de passe ouvrent la session.
            Le contrôle réel arrivera avec Supabase Auth.
          </p>
        </div>
      )}

      <p className="mt-6 text-center text-[13px] text-ink-3">
        Pas encore de compte ?{' '}
        <Link href="/inscription" className="font-medium text-accent underline-offset-2 hover:underline">
          Créer un compte
        </Link>
      </p>
    </div>
  );
}
