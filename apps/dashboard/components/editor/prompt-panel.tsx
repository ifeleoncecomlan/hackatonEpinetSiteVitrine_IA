'use client';

import { CornerDownLeft, Sparkles, Undo2 } from 'lucide-react';
import * as React from 'react';

import type { SiteSchema } from '@svia/schema';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/field';
import { useToast } from '@/components/ui/toast';
import { editSiteWithPrompt } from '@/lib/api';
import { cn } from '@/lib/cn';
import { restoreVersion, updateProject, useProjectHistory } from '@/lib/store';

interface Entry {
  id: number;
  instruction: string;
  summary: string;
  applied: boolean;
}

const SUGGESTIONS = [
  'Rends le ton plus dynamique',
  'Passe la palette en bleu',
  'Masque la galerie',
  'Raccourcis le texte à propos',
];

/**
 * Édition par prompt.
 *
 * Complémentaire de l'édition directe, pas concurrente : elle sert aux
 * changements globaux ou flous (« rends le ton plus dynamique ») que
 * personne n'a envie de traduire en dix champs. Les deux modes écrivent
 * dans le même JSON.
 *
 * Chaque instruction appliquée prend un instantané : en démo, pouvoir
 * annuler d'un clic vaut mieux que d'espérer que le modèle ait raison.
 */
export function PromptPanel({ site }: { site: SiteSchema }) {
  const { push } = useToast();
  const history = useProjectHistory(site.projectId);
  const [instruction, setInstruction] = React.useState('');
  const [entries, setEntries] = React.useState<Entry[]>([]);
  const [pending, setPending] = React.useState(false);
  const nextId = React.useRef(0);
  const threadRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: 'smooth' });
  }, [entries]);

  async function submit() {
    const text = instruction.trim();
    if (!text || pending) return;

    setPending(true);
    setInstruction('');

    try {
      const result = await editSiteWithPrompt(site, text);
      const applied = result.site !== site;

      if (applied) {
        updateProject(site.projectId, () => result.site, { snapshot: true, bumpVersion: true });
      }

      setEntries((current) => [
        ...current,
        { id: nextId.current++, instruction: text, summary: result.summary, applied },
      ]);

      if (!applied) {
        push({ tone: 'warn', title: 'Aucune modification appliquée', description: result.summary });
      }
    } catch (error) {
      push({
        tone: 'error',
        title: "L'édition a échoué",
        description: error instanceof Error ? error.message : 'Erreur inconnue.',
      });
      setInstruction(text);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div ref={threadRef} className="min-h-0 flex-1 overflow-y-auto">
        {entries.length === 0 ? (
          <div className="rounded-md border border-dashed border-line bg-surface-2/40 p-4">
            <Sparkles className="mb-2 h-4 w-4 text-accent" />
            <p className="text-[13px] leading-relaxed text-ink-2">
              Décrivez le changement en français. Utile pour ce qui est global ou vague — le ton, une
              ambiance, une section entière à faire disparaître.
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-ink-3">
              Pour un mot ou une couleur précise, le panneau « Contenu » va plus vite et ne se
              trompe jamais.
            </p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {entries.map((entry) => (
              <li key={entry.id} className="animate-[var(--animate-fade-up)] flex flex-col gap-1.5">
                <p className="self-end rounded-lg rounded-br-xs bg-accent px-3 py-1.5 text-[12.5px] leading-snug text-accent-fg">
                  {entry.instruction}
                </p>
                <div
                  className={cn(
                    'self-start rounded-lg rounded-bl-xs border px-3 py-1.5 text-[12.5px] leading-snug',
                    entry.applied
                      ? 'border-line bg-surface-2 text-ink-2'
                      : 'border-warn/25 bg-warn/8 text-ink-2',
                  )}
                >
                  {entry.summary}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {history.length > 0 && (
        <Button variant="ghost" size="sm" onClick={() => restoreVersion(site.projectId, 0)}>
          <Undo2 className="h-3.5 w-3.5" />
          Revenir à la version précédente (v{(site.version ?? 1) - 1})
        </Button>
      )}

      <div className="flex flex-wrap gap-1.5">
        {SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => setInstruction(suggestion)}
            className="rounded-full border border-line px-2.5 py-1 text-[11.5px] text-ink-3 transition-colors hover:border-accent hover:text-accent"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <div className="relative">
        <Textarea
          rows={3}
          value={instruction}
          onChange={(event) => setInstruction(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void submit();
            }
          }}
          placeholder="Rends le ton plus chaleureux et remonte les témoignages…"
          aria-label="Instruction de modification"
          className="pr-12"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!instruction.trim() || pending}
          aria-label="Appliquer l'instruction"
          className="absolute right-2 bottom-2 grid h-7 w-7 place-items-center rounded-sm bg-accent text-accent-fg transition-opacity hover:bg-accent-hover disabled:opacity-40"
        >
          {pending ? (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          ) : (
            <CornerDownLeft className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
      <p className="text-[11px] text-ink-3">Ctrl + Entrée pour envoyer.</p>
    </div>
  );
}
