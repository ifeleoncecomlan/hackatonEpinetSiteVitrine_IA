'use client';

import { ImageUp, Loader2, Trash2, UploadCloud } from 'lucide-react';
import * as React from 'react';

import { useToast } from '@/components/ui/toast';
import { uploadImage } from '@/lib/api';
import { cn } from '@/lib/cn';
import { ACCEPT_ATTRIBUTE, ImageError, formatBytes } from '@/lib/images';

/**
 * Dépôt d'images.
 *
 * Trois façons de fournir une photo, parce qu'aucune ne convient à tout le
 * monde : le clic (attendu partout), le glisser-déposer (naturel au bureau),
 * et le collage — un artisan qui vient de recevoir une photo par WhatsApp Web
 * la colle directement, sans passer par l'explorateur de fichiers.
 */

interface UploadResult {
  url: string;
  bytes: number;
  originalBytes: number;
  fileName: string;
}

function useUploader(projectId: string) {
  const { push } = useToast();
  const [busy, setBusy] = React.useState(false);

  const run = React.useCallback(
    async (files: File[], onDone: (results: UploadResult[]) => void) => {
      const images = files.filter((file) => file.type.startsWith('image/') || /\.(hei[cf])$/i.test(file.name));
      if (images.length === 0) return;

      setBusy(true);
      const results: UploadResult[] = [];

      for (const file of images) {
        try {
          const uploaded = await uploadImage(file, projectId);
          results.push({
            url: uploaded.url,
            bytes: uploaded.bytes,
            originalBytes: uploaded.originalBytes,
            fileName: file.name,
          });
        } catch (error) {
          push({
            tone: 'error',
            title: `« ${file.name} » n'a pas pu être ajoutée`,
            description:
              error instanceof ImageError || error instanceof Error
                ? error.message
                : 'Erreur inconnue.',
          });
        }
      }

      setBusy(false);

      if (results.length > 0) {
        const from = results.reduce((sum, r) => sum + r.originalBytes, 0);
        const to = results.reduce((sum, r) => sum + r.bytes, 0);
        onDone(results);
        push({
          tone: 'success',
          title: results.length > 1 ? `${results.length} photos ajoutées` : 'Photo ajoutée',
          description: `Réduites de ${formatBytes(from)} à ${formatBytes(to)} avant envoi.`,
        });
      }
    },
    [projectId, push],
  );

  return { busy, run };
}

/** Zone de dépôt réutilisable. `multiple` sert la galerie. */
export function ImageDrop({
  projectId,
  onUploaded,
  multiple = false,
  label,
  hint,
  className,
  compact = false,
}: {
  projectId: string;
  onUploaded: (results: UploadResult[]) => void;
  multiple?: boolean;
  label?: string;
  hint?: string;
  className?: string;
  compact?: boolean;
}) {
  const { busy, run } = useUploader(projectId);
  const [dragging, setDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const zoneRef = React.useRef<HTMLDivElement>(null);

  // Le collage n'est écouté que si la zone (ou un de ses enfants) a le focus,
  // pour ne pas capturer un Ctrl+V destiné à un champ texte voisin.
  React.useEffect(() => {
    const zone = zoneRef.current;
    if (!zone) return;

    const onPaste = (event: ClipboardEvent) => {
      if (!zone.contains(document.activeElement)) return;
      const files = [...(event.clipboardData?.files ?? [])];
      if (files.length === 0) return;
      event.preventDefault();
      void run(multiple ? files : files.slice(0, 1), onUploaded);
    };

    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [multiple, onUploaded, run]);

  function handleFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const files = [...list];
    void run(multiple ? files : files.slice(0, 1), onUploaded);
  }

  return (
    <div
      ref={zoneRef}
      className={cn('relative', className)}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!zoneRef.current?.contains(event.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        handleFiles(event.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        multiple={multiple}
        onChange={(event) => {
          handleFiles(event.target.files);
          // Remis à zéro pour que re-choisir le même fichier redéclenche l'événement.
          event.target.value = '';
        }}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        className={cn(
          'flex w-full flex-col items-center justify-center gap-1.5 rounded-md border border-dashed text-center transition-colors duration-150',
          compact ? 'px-3 py-3' : 'px-4 py-6',
          dragging
            ? 'border-accent bg-accent-soft/50'
            : 'border-line hover:border-accent hover:bg-surface-2/60',
          busy && 'pointer-events-none opacity-70',
        )}
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
        ) : dragging ? (
          <ImageUp className="h-4 w-4 text-accent" />
        ) : (
          <UploadCloud className="h-4 w-4 text-ink-3" />
        )}

        <span className={cn('text-[12.5px] font-medium', dragging ? 'text-accent' : 'text-ink-2')}>
          {busy
            ? 'Préparation…'
            : dragging
              ? 'Déposez ici'
              : (label ?? (multiple ? 'Ajouter mes photos' : 'Choisir une photo'))}
        </span>

        {!compact && !busy && (
          <span className="text-[11px] leading-relaxed text-ink-3">
            {hint ?? 'Cliquez, glissez un fichier, ou collez une image (Ctrl+V)'}
          </span>
        )}
      </button>
    </div>
  );
}

/** Vignette d'une image déjà fournie, avec son poids et un bouton de retrait. */
export function UploadedPreview({
  url,
  alt,
  onRemove,
  className,
}: {
  url: string;
  alt?: string | null;
  onRemove?: () => void;
  className?: string;
}) {
  return (
    <div className={cn('group relative overflow-hidden rounded-md border border-line', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={alt ?? ''} className="h-24 w-full bg-surface-2 object-cover" />
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Retirer cette photo"
          className="absolute top-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-sm bg-surface/90 text-ink-3 opacity-0 shadow-card transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100 hover:text-danger"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
