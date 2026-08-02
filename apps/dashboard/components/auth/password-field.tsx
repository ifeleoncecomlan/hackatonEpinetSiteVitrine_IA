'use client';

import { Eye, EyeOff } from 'lucide-react';
import * as React from 'react';

import { Field, Input } from '@/components/ui/field';
import { cn } from '@/lib/cn';
import { checkPassword } from '@/lib/auth';

const BAR_TONES = [
  'bg-danger',
  'bg-danger',
  'bg-warn',
  'bg-ok',
  'bg-ok',
] as const;

const TEXT_TONES = [
  'text-danger',
  'text-danger',
  'text-warn',
  'text-ok',
  'text-ok',
] as const;

/**
 * Champ mot de passe.
 *
 * La bascule « afficher » n'est pas un gadget : sur mobile, taper un mot de
 * passe complexe à l'aveugle est la première cause d'abandon d'inscription.
 * La jauge, elle, ne s'affiche qu'à la saisie et guide au lieu de réprimander
 * — on dit ce qui manque, pas ce qui est interdit.
 */
export function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  showStrength = false,
  autoComplete,
  placeholder,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  error?: string | null;
  showStrength?: boolean;
  autoComplete?: string;
  placeholder?: string;
  hint?: React.ReactNode;
}) {
  const [visible, setVisible] = React.useState(false);
  const strength = React.useMemo(() => checkPassword(value), [value]);
  const showGauge = showStrength && value.length > 0;

  return (
    <div className="flex flex-col gap-1.5">
      <Field label={label} htmlFor={id} hint={hint} error={error}>
        <div className="relative">
          <Input
            id={id}
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            autoComplete={autoComplete}
            placeholder={placeholder}
            className="pr-10"
            aria-describedby={showGauge ? `${id}-strength` : undefined}
          />
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            aria-pressed={visible}
            className="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-sm text-ink-3 transition-colors hover:bg-surface-2 hover:text-ink"
          >
            {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
        </div>
      </Field>

      {showGauge && (
        <div id={`${id}-strength`} className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="flex h-1 flex-1 gap-1" aria-hidden>
              {[0, 1, 2, 3].map((index) => (
                <span
                  key={index}
                  className={cn(
                    'flex-1 rounded-full transition-colors duration-300',
                    index < strength.score ? BAR_TONES[strength.score] : 'bg-line',
                  )}
                />
              ))}
            </div>
            <span className={cn('text-[11px] font-medium', TEXT_TONES[strength.score])}>
              {strength.label}
            </span>
          </div>
          {strength.missing.length > 0 && (
            <p className="text-[11.5px] leading-relaxed text-ink-3">
              Conseillé : {strength.missing.join(', ')}.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
