/**
 * URL helpers for cross-host navigation.
 *
 * In production this site is served from outils.batup.fr (Cloudflare Pages).
 * Auth + signup live on app.batup.fr — those links are always absolute so
 * cookies/sessions land on the right host.
 */

export const APP_BASE = 'https://app.batup.fr';
export const MARKETING_BASE = 'https://www.batup.fr';

/** Source des inscriptions venues du menu et du pied de page hors calculateur (comme `batup-site` sur www). */
export const SIGNUP_SOURCE = 'batup-outils';

/**
 * Lien d'inscription du menu ou du pied de page : ajoute `source` (l'outil de la page s'il est
 * déjà dans le lien, sinon `batup-outils`) et `cta` (emplacement du bouton). Un paramètre déjà
 * présent n'est jamais remplacé.
 */
export function signupUrl(cta: string, href = `${APP_BASE}/signup`): string {
  const url = new URL(href);
  if (!url.searchParams.has('source')) url.searchParams.set('source', SIGNUP_SOURCE);
  if (!url.searchParams.has('cta')) url.searchParams.set('cta', cta);
  return url.toString();
}

export function isProd(): boolean {
  if (typeof window === 'undefined') return true;
  return window.location.hostname === 'outils.batup.fr';
}

export function siteOrigin(): string {
  if (typeof window === 'undefined') return 'https://outils.batup.fr';
  return isProd() ? 'https://outils.batup.fr' : window.location.origin;
}
