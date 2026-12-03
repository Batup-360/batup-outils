import { describe, expect, it, vi } from 'vitest';
import { installConversionEvents, signupEmplacement, toolFromPath } from './conversion-events';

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

function setup(path = '/calculateur-taux-horaire-btp') {
  const handlers: Record<string, ((e: { target: unknown }) => void)[]> = {};
  const doc = { addEventListener: (t: string, fn: (e: { target: unknown }) => void) => void (handlers[t] ??= []).push(fn) };
  const send = vi.fn();
  let current = path;
  const reset = installConversionEvents(doc, send, () => current);
  const fire = (type: string, target: unknown) => handlers[type]?.forEach((h) => h({ target }));
  return { send, fire, reset, go: (p: string) => void (current = p) };
}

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
