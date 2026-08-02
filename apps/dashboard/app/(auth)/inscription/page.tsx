'use client';

import { ArrowRight, Check } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import { PasswordField } from '@/components/auth/password-field';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import {
  AuthError,
  EMAIL_PATTERN,
  checkPassword,
  hydrateSession,
  signUp,
  useSession,
} from '@/lib/auth';

const PROMISES = [
  'Un site complet généré à partir de votre description',
  'Mise en ligne automatique, adresse réelle incluse',
  'Score de performance mesuré après chaque publication',
];

export default function SignUpPage() {
  const router = useRouter();
  const { session, ready } = useSession();

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [accepted, setAccepted] = React.useState(false);
  const [errors, setErrors] = React.useState<{
    fullName?: string;
    email?: string;
    password?: string;
    accepted?: string;
    form?: string;
  }>({});
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => hydrateSession(), []);

  React.useEffect(() => {
    if (ready && session) router.replace('/projets');
  }, [ready, session, router]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();

    const found: typeof errors = {};
    if (fullName.trim().length < 2) found.fullName = 'Indiquez votre nom.';
    if (!EMAIL_PATTERN.test(email.trim())) found.email = 'Adresse e-mail invalide.';
    if (!checkPassword(password).acceptable) found.password = 'Au moins 8 caractères.';
    if (!accepted) found.accepted = "Vous devez accepter les conditions pour continuer.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setPending(true);
    try {
      await signUp(fullName, email, password);
      router.replace('/nouveau');
    } catch (error) {
      setErrors({
        form:
          error instanceof AuthError || error instanceof Error
            ? error.message
            : "La création du compte a échoué.",
      });
      setPending(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-[28px] leading-tight text-ink">Créer votre compte</h1>
      <p className="mt-2 text-[13.5px] leading-relaxed text-ink-3">
        Le premier site est en ligne en quelques minutes.
      </p>

      <ul className="mt-5 flex flex-col gap-1.5">
        {PROMISES.map((promise) => (
          <li key={promise} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-ink-2">
            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
            {promise}
          </li>
        ))}
      </ul>

      <form onSubmit={submit} noValidate className="mt-7 flex flex-col gap-4">
        {errors.form && (
          <p
            role="alert"
            className="rounded-md border border-danger/25 bg-danger/8 px-3 py-2.5 text-[12.5px] leading-relaxed text-ink-2"
          >
            {errors.form}
          </p>
        )}

        <Field label="Nom complet" htmlFor="fullName" error={errors.fullName}>
          <Input
            id="fullName"
            autoComplete="name"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            placeholder="Awa Sossou"
            autoFocus
          />
        </Field>

        <Field label="Adresse e-mail" htmlFor="email" error={errors.email}>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="vous@exemple.bj"
          />
        </Field>

        <PasswordField
          id="password"
          label="Mot de passe"
          value={password}
          onChange={setPassword}
          error={errors.password}
          showStrength
          autoComplete="new-password"
          hint="8 caractères minimum"
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-relaxed text-ink-2">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
            />
            <span>
              J&apos;accepte les conditions d&apos;utilisation et la politique de confidentialité.
            </span>
          </label>
          {errors.accepted && <p className="mt-1 text-[12px] text-danger">{errors.accepted}</p>}
        </div>

        <Button type="submit" size="lg" loading={pending} className="mt-1 w-full">
          Créer mon compte
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] text-ink-3">
        Déjà inscrit ?{' '}
        <Link href="/connexion" className="font-medium text-accent underline-offset-2 hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
