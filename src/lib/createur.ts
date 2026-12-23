/**
 * Code créateur (programme créateurs BatUp) sur les outils.
 *
 * Le lien d'un créateur (go.batup.fr/CODE/outils/<outil>) arrive ici avec `?createur=CODE`.
 * Le code est ajouté, au moment du clic, aux liens vers l'inscription (app.batup.fr/signup) et
 * vers www.batup.fr, qui savent déjà le lire.
 *
 * Il est gardé en mémoire le temps de la visite, jamais dans un cookie ni dans le stockage du
 * navigateur : il sert à attribuer l'inscription au créateur, ce qui demanderait un consentement
 * marketing que ce site ne recueille pas (même règle que CreatorCode.astro sur batup.fr).
 */
import { APP_BASE, MARKETING_BASE } from './urls';

let codeVisite: string | null = null;

/** Même règle que l'ERP (shared/createurs.ts, normaliserCodeCreateur). */
export function normaliserCodeCreateur(brut: string | null | undefined): string | null {
  const code = (brut ?? '').replace(/\s+/g, '').toUpperCase();
  return /^[A-Z0-9]{6,10}$/.test(code) ? code : null;
}

/** Code créateur de la visite, ou null. */
export function codeCreateur(): string | null {
  return codeVisite;
}

/** Ajoute le code à un lien d'inscription ERP ou vers www.batup.fr ; tout autre lien est rendu tel quel. */
export function avecCodeCreateur(href: string, code: string | null): string {
  if (!code) return href;
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href; // lien interne ou ancre
  }
  const inscription = url.origin === APP_BASE && url.pathname === '/signup';
  if (!inscription && url.origin !== MARKETING_BASE) return href;
  url.searchParams.set('createur', code);
  return url.toString();
}

function surClic(e: Event): void {
  const a = (e.target as Element | null)?.closest?.('a[href]');
  if (!a) return;
  const href = a.getAttribute('href')!;
  const avecCode = avecCodeCreateur(href, codeVisite);
  if (avecCode !== href) a.setAttribute('href', avecCode);
}

/**
 * Branché une seule fois au démarrage (main.tsx). Un écouteur délégué couvre tous les liens, sans
 * code à ajouter dans les calculateurs : clic, clic milieu, et menu contextuel (« ouvrir dans un
 * nouvel onglet », « copier le lien »).
 */
export function demarrerCodeCreateur(search: string, doc: Pick<Document, 'addEventListener'>): void {
  codeVisite = normaliserCodeCreateur(new URLSearchParams(search).get('createur'));
  if (!codeVisite) return;
  for (const type of ['click', 'auxclick', 'contextmenu']) doc.addEventListener(type, surClic, true);
}
