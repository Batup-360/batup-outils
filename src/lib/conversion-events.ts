/**
 * Événements de conversion des calculateurs (#18), pour le tableau
 * visites → calculs terminés → clics vers l'inscription → inscriptions ERP :
 *  - `calcul_termine` : première saisie du visiteur dans le formulaire d'un calculateur (le
 *    résultat se met à jour en direct : saisir = obtenir un résultat). Une fois par page vue.
 *  - `clic_inscription` : clic sur un lien vers app.batup.fr/signup, avec l'emplacement du bouton.
 * Paramètre commun `outil` = premier segment du chemin (ex. `calculateur-taux-horaire-btp`).
 *
 * Un seul écouteur délégué sur le document : aucun calculateur n'a de code à ajouter. L'envoi
 * passe par trackEvent (lib/analytics.ts) : rien sans consentement, rien en embed.
 */
import { APP_BASE } from './urls';

type Send = (name: string, params: Record<string, string>) => void;

/** Élément minimal utilisé (le DOM réel en production, un faux objet dans les tests). */
interface El {
  tagName: string;
  closest(selector: string): El | null;
  getAttribute(name: string): string | null;
}
interface Doc {
  addEventListener(type: string, fn: (e: { target: unknown }) => void, capture?: boolean): void;
}

/** Outil = premier segment du chemin ; '' sur l'accueil. */
export function toolFromPath(pathname: string): string {
  return pathname.split('/').filter(Boolean)[0] ?? '';
}

/** Emplacement du bouton d'inscription cliqué. */
export function signupEmplacement(a: El): string {
  if (a.getAttribute('data-testid') === 'cta-signup') return 'resultat';
  if (a.closest('.fixed')) return 'barre_mobile';
  if (a.closest('header, nav, dialog')) return 'menu';
  if (a.closest('footer')) return 'pied_de_page';
  return 'bandeau';
}

function isSignupLink(a: El): boolean {
  return (a.getAttribute('href') ?? '').startsWith(`${APP_BASE}/signup`);
}

export function installConversionEvents(doc: Doc, send: Send, pathname: () => string): () => void {
  let calculSentFor: string | null = null;

  const onInput = (e: { target: unknown }) => {
    const t = e.target as El | null;
    if (!t || !/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    if (t.closest('header, nav, footer, dialog')) return; // menu, recherche, e-mail : pas le calcul
    const outil = toolFromPath(pathname());
    if (!outil || calculSentFor === outil) return;
    calculSentFor = outil;
    send('calcul_termine', { outil });
  };

  const onClick = (e: { target: unknown }) => {
    const t = e.target as El | null;
    const a = t?.closest?.('a');
    if (!a || !isSignupLink(a)) return;
    send('clic_inscription', { outil: toolFromPath(pathname()) || 'accueil', emplacement: signupEmplacement(a) });
  };

  doc.addEventListener('input', onInput, true);
  doc.addEventListener('change', onInput, true);
  doc.addEventListener('click', onClick, true);
  // Nouvelle page (navigation SPA) : le calcul pourra être compté de nouveau.
  return () => {
    calculSentFor = null;
  };
}

let resetForNewPage: (() => void) | null = null;

/** Branché une seule fois au démarrage (main.tsx). */
export function startConversionEvents(send: Send): void {
  if (resetForNewPage || typeof document === 'undefined') return;
  resetForNewPage = installConversionEvents(document, send, () => window.location.pathname);
}

/** Changement de page SPA (App.tsx). */
export function conversionNewPage(): void {
  resetForNewPage?.();
}
