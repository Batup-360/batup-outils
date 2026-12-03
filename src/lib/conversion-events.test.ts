import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RESULT_SELECTOR, installConversionEvents, signupEmplacement, toolFromPath } from './conversion-events';

/** Faux élément : `ancestors` = sélecteurs CSS qui matchent un parent (ou lui-même). */
interface FakeEl {
  tagName: string;
  getAttribute(n: string): string | null;
  closest(sel: string): FakeEl | null;
}
function el(tagName: string, attrs: Record<string, string> = {}, ancestors: string[] = []): FakeEl {
  const self: FakeEl = {
    tagName,
    getAttribute: (n: string) => attrs[n] ?? null,
    closest: (sel: string) => {
      if (sel === 'a') return tagName === 'A' ? self : null;
      return sel.split(',').some((s) => ancestors.includes(s.trim())) ? self : null;
    },
  };
  return self;
}

type Ev = { target: unknown; button?: number };

/** `consent` : ce que trackEvent renverrait (false = pas encore « Accepter »). */
function setup(path = '/calculateur-taux-horaire-btp', opts: { result?: boolean } = {}) {
  const handlers: Record<string, ((e: Ev) => void)[]> = {};
  const state = { result: opts.result ?? true, consent: true };
  const doc = {
    addEventListener: (t: string, fn: (e: Ev) => void) => void (handlers[t] ??= []).push(fn),
    querySelector: (sel: string) => (sel === RESULT_SELECTOR && state.result ? {} : null),
  };
  const send = vi.fn((_name: string, _params: Record<string, string>) => state.consent);
  let current = path;
  const reset = installConversionEvents(doc, send, () => current);
  const fire = (type: string, target: unknown, button?: number) => {
    handlers[type]?.forEach((h) => h({ target, button }));
    vi.runAllTimers();
  };
  return { send, fire, reset, state, go: (p: string) => void (current = p) };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const SIGNUP = 'https://app.batup.fr/signup?source=calculateur-taux-horaire';

describe('événements de conversion des calculateurs (#18)', () => {
  it('outil = premier segment du chemin', () => {
    expect(toolFromPath('/calculateur-tva')).toBe('calculateur-tva');
    expect(toolFromPath('/salaires-metiers-btp/macon')).toBe('salaires-metiers-btp');
    expect(toolFromPath('/')).toBe('');
  });

  it('calcul_termine à la première saisie, une seule fois par page', () => {
    const { send, fire } = setup();
    fire('input', el('INPUT'));
    fire('input', el('INPUT'));
    fire('change', el('SELECT'));
    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenCalledWith('calcul_termine', { outil: 'calculateur-taux-horaire-btp' });
  });

  it('saisie avant « Accepter » : non marquée, comptée à la saisie suivante après accord', () => {
    const { send, fire, state } = setup();
    state.consent = false;
    fire('input', el('INPUT'));
    state.consent = true;
    fire('input', el('INPUT'));
    fire('input', el('INPUT'));
    expect(send).toHaveBeenCalledTimes(2); // 1 tentative refusée + 1 envoi réel, puis plus rien
    expect(send.mock.results.map((r) => r.value)).toEqual([false, true]);
  });

  it('aucun résultat affiché : pas de calcul_termine, envoyé dès que le résultat apparaît', () => {
    const { send, fire, state } = setup('/calculateur-taux-horaire-btp', { result: false });
    fire('input', el('INPUT'));
    expect(send).not.toHaveBeenCalled();
    state.result = true;
    fire('input', el('INPUT'));
    expect(send).toHaveBeenCalledWith('calcul_termine', { outil: 'calculateur-taux-horaire-btp' });
  });

  it('nouvelle page : le calcul est de nouveau compté', () => {
    const { send, fire, reset, go } = setup();
    fire('input', el('INPUT'));
    go('/calculateur-tva');
    reset();
    fire('input', el('INPUT'));
    expect(send.mock.calls.map((c) => c[1].outil)).toEqual(['calculateur-taux-horaire-btp', 'calculateur-tva']);
  });

  it('pas de calcul compté pour le menu, le pied de page, la fenêtre e-mail ni l’accueil', () => {
    const { send, fire } = setup();
    fire('input', el('INPUT', {}, ['nav']));
    fire('input', el('INPUT', {}, ['dialog']));
    fire('input', el('INPUT', {}, ['footer']));
    fire('click', el('BUTTON'));
    expect(send).not.toHaveBeenCalled();
    const home = setup('/');
    home.fire('input', el('INPUT'));
    expect(home.send).not.toHaveBeenCalled();
  });

  it('clic_inscription avec l’emplacement du bouton', () => {
    const { send, fire } = setup();
    fire('click', el('A', { href: SIGNUP, 'data-testid': 'cta-signup' }));
    fire('click', el('A', { href: SIGNUP }, ['.fixed']));
    fire('click', el('A', { href: SIGNUP }, ['nav']));
    fire('click', el('A', { href: SIGNUP }, ['footer']));
    fire('click', el('A', { href: SIGNUP }));
    expect(send.mock.calls).toEqual([
      ['clic_inscription', { outil: 'calculateur-taux-horaire-btp', emplacement: 'resultat' }],
      ['clic_inscription', { outil: 'calculateur-taux-horaire-btp', emplacement: 'barre_mobile' }],
      ['clic_inscription', { outil: 'calculateur-taux-horaire-btp', emplacement: 'menu' }],
      ['clic_inscription', { outil: 'calculateur-taux-horaire-btp', emplacement: 'pied_de_page' }],
      ['clic_inscription', { outil: 'calculateur-taux-horaire-btp', emplacement: 'bandeau' }],
    ]);
  });

  it('clic milieu (auxclick) compté, clic droit ignoré', () => {
    const { send, fire } = setup();
    fire('auxclick', el('A', { href: SIGNUP }), 1);
    fire('auxclick', el('A', { href: SIGNUP }), 2);
    expect(send.mock.calls).toEqual([
      ['clic_inscription', { outil: 'calculateur-taux-horaire-btp', emplacement: 'bandeau' }],
    ]);
  });

  it('GatedReveal porte le repère du résultat', () => {
    const src = readFileSync(new URL('../components/GatedReveal.tsx', import.meta.url), 'utf8');
    expect(src).toMatch(/<div[^>]*data-resultat/);
  });

  it('les autres liens ne comptent pas', () => {
    const { send, fire } = setup();
    fire('click', el('A', { href: 'https://www.batup.fr/demander-une-demo' }));
    fire('click', el('A', { href: 'https://app.batup.fr/login' }));
    expect(send).not.toHaveBeenCalled();
  });

  it('emplacement : le bouton du résultat prime sur la position', () => {
    expect(signupEmplacement(el('A', { 'data-testid': 'cta-signup' }, ['.fixed']))).toBe('resultat');
  });
});
