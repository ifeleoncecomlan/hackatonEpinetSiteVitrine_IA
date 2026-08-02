import * as React from 'react';

import { cn } from '@/lib/cn';

type Tone = 'neutral' | 'accent' | 'gold' | 'ok' | 'warn' | 'danger';

const TONES: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-ink-2 border-line',
  accent: 'bg-accent-soft text-accent border-accent/20',
  gold: 'bg-gold-soft text-gold border-gold/25',
  ok: 'bg-ok/10 text-ok border-ok/20',
  warn: 'bg-warn/10 text-warn border-warn/25',
  danger: 'bg-danger/10 text-danger border-danger/25',
};

export function Badge({
  className,
  tone = 'neutral',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-xs border px-1.5 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap',
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
