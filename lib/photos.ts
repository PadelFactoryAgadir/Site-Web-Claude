/**
 * Retrouve les photos réellement présentes dans le dossier public/.
 *
 * - L'extension est détectée automatiquement (.jpg, .jpeg, .png, .webp).
 * - Une photo absente renvoie null : la page n'affiche alors pas de cadre vide.
 *
 * La liste des fichiers est établie par next.config.mjs à chaque mise en ligne.
 */
const FILES: string[] = JSON.parse(process.env.SITE_PHOTOS ?? '[]');

/** Exemple : findPhoto('photos/agadir-1') → '/photos/agadir-1.jpg' (ou null) */
export function findPhoto(name: string): string | null {
  const target = name.toLowerCase();
  const file = FILES.find((f) => f.replace(/\.[^.]+$/, '').toLowerCase() === target);
  return file ? `/${file}` : null;
}

/** Photos numérotées présentes : findGallery('photos/agadir', 8) */
export function findGallery(prefix: string, max: number): string[] {
  return Array.from({ length: max }, (_, i) => findPhoto(`${prefix}-${i + 1}`)).filter(
    (p): p is string => p !== null
  );
}
