import { describe, expect, it } from 'vitest';
import { APP_BASE, signupUrl } from './urls';

describe('signupUrl (menu et pied de page)', () => {
  it('sans source : batup-outils + emplacement', () => {
    expect(signupUrl('navbar')).toBe(`${APP_BASE}/signup?source=batup-outils&cta=navbar`);
  });

  it('garde la source de l’outil et les paramètres existants', () => {
    expect(signupUrl('navbar', `${APP_BASE}/signup?source=calculateur-tva`)).toBe(
      `${APP_BASE}/signup?source=calculateur-tva&cta=navbar`
    );
    expect(signupUrl('footer', `${APP_BASE}/signup?source=x&cta=y`)).toBe(`${APP_BASE}/signup?source=x&cta=y`);
  });
});
