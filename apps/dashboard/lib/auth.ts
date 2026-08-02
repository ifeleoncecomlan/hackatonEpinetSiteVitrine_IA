'use client';

import * as React from 'react';

/**
 * Session utilisateur.
 *
 * Les ÉCRANS d'authentification sont du ressort de la Personne 1 ; le
 * service qui les alimente est du ressort de la Personne 2 (Supabase Auth).
 * Ce module tient la couture entre les deux, exactement comme `lib/api.ts`
 * le fait pour la génération et le déploiement.
 *
 * ⚠️  En mode maquette, AUCUNE vérification réelle n'a lieu : n'importe quel
 *     couple bien formé ouvre une session locale. C'est un décor de démo,
 *     pas un contrôle d'accès. Rien de sensible ne doit transiter ici tant
 *     que Supabase Auth n'est pas branché.
 */

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== 'false';
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

const STORAGE_KEY = 'svia.session.v1';

export interface Session {
  userId: string;
  email: string;
  fullName: string;
  /** Jeton Supabase. Nul en mode maquette — rien à signer. */
  accessToken: string | null;
  createdAt: string;
}

interface AuthState {
  session: Session | null;
  /** `false` tant que le localStorage n'a pas été relu côté client. */
  ready: boolean;
}

let state: AuthState = { session: null, ready: false };
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function setState(next: AuthState) {
  state = next;
  emit();
}

function persist(session: Session | null) {
  if (typeof window === 'undefined') return;
  try {
    if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Navigation privée : la session ne survivra pas au rechargement.
  }
}

/** Relit la session stockée. Appelé une fois, après le premier rendu client. */
export function hydrateSession() {
  if (state.ready || typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    setState({ session: raw ? (JSON.parse(raw) as Session) : null, ready: true });
  } catch {
    setState({ session: null, ready: true });
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = () => state;

export function useSession(): AuthState {
  return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

// ── Validation ───────────────────────────────────────────────────────────

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface PasswordCheck {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  /** Ce qui manque encore — affiché tel quel sous le champ. */
  missing: string[];
  acceptable: boolean;
}

/**
 * Force du mot de passe.
 *
 * On mesure ce qui compte vraiment (la longueur d'abord, la variété
 * ensuite) et on l'affiche pendant la frappe, plutôt que de refuser après
 * coup avec une liste de règles. Le minimum retenu est 8 caractères, comme
 * Supabase Auth par défaut — refuser plus strictement ici créerait des
 * comptes impossibles à recréer côté backend.
 */
export function checkPassword(value: string): PasswordCheck {
  const missing: string[] = [];
  if (value.length < 8) missing.push('au moins 8 caractères');
  if (!/[a-z]/.test(value) || !/[A-Z]/.test(value)) missing.push('des minuscules et des majuscules');
  if (!/\d/.test(value)) missing.push('un chiffre');

  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value) && /[^\w\s]/.test(value)) score += 1;

  const labels = ['Très faible', 'Faible', 'Correct', 'Bon', 'Excellent'] as const;
  const bounded = Math.min(4, score) as 0 | 1 | 2 | 3 | 4;

  return {
    score: bounded,
    label: labels[bounded],
    missing,
    acceptable: value.length >= 8,
  };
}

// ── Opérations ───────────────────────────────────────────────────────────

export class AuthError extends Error {}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function callAuth(path: string, body: unknown): Promise<Record<string, unknown>> {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY },
    body: JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;

  if (!response.ok) {
    // Supabase renvoie des messages en anglais ; on traduit les plus courants
    // pour ne pas exposer « Invalid login credentials » à un utilisateur
    // francophone.
    const raw = String(payload.error_description ?? payload.msg ?? payload.error ?? '');
    if (/invalid login credentials/i.test(raw)) {
      throw new AuthError('Adresse e-mail ou mot de passe incorrect.');
    }
    if (/already registered|already exists/i.test(raw)) {
      throw new AuthError('Un compte existe déjà avec cette adresse.');
    }
    throw new AuthError(raw || `La requête a échoué (${response.status}).`);
  }

  return payload;
}

function sessionFrom(email: string, fullName: string, payload?: Record<string, unknown>): Session {
  const user = (payload?.user ?? {}) as Record<string, unknown>;
  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  return {
    userId: String(user.id ?? `usr_${email.length}${email.charCodeAt(0)}`),
    email,
    fullName: String(metadata.full_name ?? fullName ?? email.split('@')[0]),
    accessToken: payload?.access_token ? String(payload.access_token) : null,
    createdAt: new Date().toISOString(),
  };
}

export async function signIn(email: string, password: string): Promise<Session> {
  const address = email.trim().toLowerCase();

  if (!EMAIL_PATTERN.test(address)) throw new AuthError('Adresse e-mail invalide.');
  if (!password) throw new AuthError('Saisissez votre mot de passe.');

  if (!USE_MOCKS) {
    const payload = await callAuth('token?grant_type=password', { email: address, password });
    const session = sessionFrom(address, '', payload);
    persist(session);
    setState({ session, ready: true });
    return session;
  }

  await wait(700);
  const session = sessionFrom(address, address.split('@')[0].replace(/[._-]+/g, ' '));
  persist(session);
  setState({ session, ready: true });
  return session;
}

export async function signUp(fullName: string, email: string, password: string): Promise<Session> {
  const address = email.trim().toLowerCase();
  const name = fullName.trim();

  if (name.length < 2) throw new AuthError('Indiquez votre nom.');
  if (!EMAIL_PATTERN.test(address)) throw new AuthError('Adresse e-mail invalide.');
  if (!checkPassword(password).acceptable) {
    throw new AuthError('Le mot de passe doit faire au moins 8 caractères.');
  }

  if (!USE_MOCKS) {
    const payload = await callAuth('signup', {
      email: address,
      password,
      data: { full_name: name },
    });
    const session = sessionFrom(address, name, payload);
    persist(session);
    setState({ session, ready: true });
    return session;
  }

  await wait(900);
  const session = sessionFrom(address, name);
  persist(session);
  setState({ session, ready: true });
  return session;
}

export function signOut() {
  persist(null);
  setState({ session: null, ready: true });
}

export const AUTH_IS_MOCKED = USE_MOCKS;
