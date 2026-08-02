'use client';

/**
 * Préparation des images fournies par l'utilisateur, côté navigateur.
 *
 * Une photo prise au téléphone pèse 3 à 12 Mo et fait 4000 px de large. La
 * téléverser telle quelle, sur une connexion mobile béninoise, prendrait des
 * dizaines de secondes — et le projet vend précisément la légèreté. On la
 * réduit donc AVANT l'envoi.
 *
 * À ne pas confondre avec le travail de la Personne 4 : Sharp produira les
 * variantes WebP/AVIF finales du site livré, au build. Ici il s'agit
 * seulement de ne pas faire transiter 12 Mo pour afficher une vignette.
 */

export interface ProcessedImage {
  /** Data URL prête à afficher et à téléverser. */
  dataUrl: string;
  width: number;
  height: number;
  bytes: number;
  /** Taille d'origine, pour montrer le gain à l'utilisateur. */
  originalBytes: number;
  mimeType: string;
  fileName: string;
}

export interface ProcessOptions {
  /** Côté le plus long après réduction. */
  maxEdge?: number;
  quality?: number;
}

/** Au-delà, on refuse avant même de décoder — le navigateur ne suivrait pas. */
const MAX_INPUT_BYTES = 25 * 1024 * 1024;

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];

export const ACCEPT_ATTRIBUTE = 'image/jpeg,image/png,image/webp,image/avif,image/gif';

export class ImageError extends Error {}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

/** Poids réel d'une data URL base64 (≈ 4/3 des octets encodés). */
export function dataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(',');
  if (comma < 0) return 0;
  const body = dataUrl.slice(comma + 1);
  const padding = body.endsWith('==') ? 2 : body.endsWith('=') ? 1 : 0;
  return Math.max(0, Math.floor((body.length * 3) / 4) - padding);
}

/** Le navigateur sait-il encoder en WebP ? (Safari < 14 : non.) */
let webpSupport: boolean | null = null;
function supportsWebp(): boolean {
  if (webpSupport !== null) return webpSupport;
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  webpSupport = canvas.toDataURL('image/webp').startsWith('data:image/webp');
  return webpSupport;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new ImageError("Le fichier n'a pas pu être lu."));
    reader.readAsDataURL(blob);
  });
}

async function decode(file: File): Promise<ImageBitmap | HTMLImageElement> {
  // `imageOrientation: 'from-image'` applique la rotation EXIF : sans ça, les
  // photos prises en portrait sur iPhone ressortent couchées.
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      // Certains navigateurs refusent l'option : on retombe sur <img>.
    }
  }

  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new ImageError('Format non reconnu.'));
      image.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Valide, redimensionne et ré-encode une image choisie par l'utilisateur.
 *
 * @throws {ImageError} message déjà rédigé pour être affiché tel quel.
 */
export async function processImageFile(
  file: File,
  { maxEdge = 1600, quality = 0.78 }: ProcessOptions = {},
): Promise<ProcessedImage> {
  // Les iPhone livrent du HEIC, qu'aucun navigateur ne décode dans un canvas.
  // Mieux vaut un message clair qu'un cadre vide inexplicable.
  if (/\.(heic|heif)$/i.test(file.name) || /heic|heif/i.test(file.type)) {
    throw new ImageError(
      'Les photos HEIC (iPhone) ne sont pas lisibles par le navigateur. Dans Réglages › Appareil photo › Formats, choisissez « Plus compatible », ou exportez la photo en JPEG.',
    );
  }

  if (file.type && !ACCEPTED.includes(file.type)) {
    throw new ImageError(`Format non pris en charge (${file.type}). Attendu : JPEG, PNG, WebP ou AVIF.`);
  }

  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageError(
      `Fichier trop lourd (${formatBytes(file.size)}). La limite est de ${formatBytes(MAX_INPUT_BYTES)}.`,
    );
  }

  const source = await decode(file);
  const sourceWidth = source.width;
  const sourceHeight = source.height;

  if (!sourceWidth || !sourceHeight) {
    throw new ImageError("L'image semble vide ou corrompue.");
  }

  const ratio = Math.min(1, maxEdge / Math.max(sourceWidth, sourceHeight));
  const width = Math.max(1, Math.round(sourceWidth * ratio));
  const height = Math.max(1, Math.round(sourceHeight * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) throw new ImageError("Le navigateur n'a pas pu préparer l'image.");

  context.drawImage(source as CanvasImageSource, 0, 0, width, height);
  if ('close' in source) source.close();

  const mimeType = supportsWebp() ? 'image/webp' : 'image/jpeg';
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mimeType, quality),
  );
  if (!blob) throw new ImageError("L'image n'a pas pu être ré-encodée.");

  return {
    dataUrl: await blobToDataUrl(blob),
    width,
    height,
    bytes: blob.size,
    originalBytes: file.size,
    mimeType,
    fileName: file.name,
  };
}
