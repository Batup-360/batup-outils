/**
 * Événements de conversion des calculateurs (#18), pour le tableau
 * visites → calculs terminés → clics vers l'inscription → inscriptions ERP :
 *  - `calcul_termine` : première saisie du visiteur dans le formulaire d'un calculateur, une fois
 *    le résultat affiché (bloc `[data-resultat]`, posé par GatedReveal : tous les calculateurs y
 *    affichent leur résultat, l'e-mail n'est proposé qu'en dessous). Une fois par page vue.
 *  - `clic_inscription` : clic (gauche ou milieu) sur un lien vers app.batup.fr/signup, avec
 *    l'emplacement du bouton.
 * Paramètre commun `outil` = premier segment du chemin (ex. `calculateur-taux-horaire-btp`).
 *
 * Un seul écouteur délégué sur le document : aucun calculateur n'a de code à ajouter. L'envoi
 * passe par trackEvent (lib/analytics.ts) : rien sans consentement, rien en embed. trackEvent dit
 * si l'événement est parti : « calcul terminé » n'est marqué comme compté qu'après un envoi réel,
 * donc une saisie faite avant « Accepter » sera comptée à la saisie suivante.
 */
import { APP_BASE } from './urls';

/** Renvoie true si l'événement est réellement parti (consentement donné, GA chargé). */
type Send = (name: string, params: Record<string, string>) => boolean;

/** Élément minimal utilisé (le DOM réel en production, un faux objet dans les tests). */
interface El {
  tagName: string;
  closest(selector: string): El | null;
  getAttribute(name: string): string | null;
}
interface Doc {
  addEventListener(type: string, fn: (e: { target: unknown; button?: number }) => void, capture?: boolean): void;
  querySelector(selector: string): unknown;
}

/** Bloc résultat d'un calculateur (GatedReveal). */
export const RESULT_SELECTOR = '[data-resultat]';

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
    // Après le rendu déclenché par cette saisie : le résultat doit être affiché.
    setTimeout(() => {
      const outil = toolFromPath(pathname());
      if (!outil || calculSentFor === outil || !doc.querySelector(RESULT_SELECTOR)) return;
      if (send('calcul_termine', { outil })) calculSentFor = outil;
    }, 0);
  };

  const onClick = (e: { target: unknown; button?: number }) => {
    if (e.button !== undefined && e.button !== 0 && e.button !== 1) return; // clic droit : pas un clic
    const t = e.target as El | null;
    const a = t?.closest?.('a');
    if (!a || !isSignupLink(a)) return;
    send('clic_inscription', { outil: toolFromPath(pathname()) || 'accueil', emplacement: signupEmplacement(a) });
  };

  doc.addEventListener('input', onInput, true);
  doc.addEventListener('change', onInput, true);
  doc.addEventListener('click', onClick, true);
  doc.addEventListener('auxclick', onClick, true); // clic milieu (nouvel onglet)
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
