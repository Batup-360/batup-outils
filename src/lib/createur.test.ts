import { beforeEach, describe, expect, it } from 'vitest';
import { avecCodeCreateur, codeCreateur, demarrerCodeCreateur, normaliserCodeCreateur } from './createur';
import { APP_BASE, MARKETING_BASE } from './urls';

/** Document simulé : retient les écouteurs et simule un clic sur un lien. */
function fauxDoc() {
  const ecouteurs = new Map<string, (e: Event) => void>();
  return {
    ecouteurs,
    addEventListener: (type: string, fn: unknown) => void ecouteurs.set(type, fn as (e: Event) => void),
    evenement(type: string, href: string): string {
      let actuel = href;
      const a = { getAttribute: () => actuel, setAttribute: (_: string, v: string) => void (actuel = v) };
      ecouteurs.get(type)?.({ target: { closest: () => a } } as unknown as Event);
      return actuel;
    },
  };
}

const demarrer = (search: string) => {
  const doc = fauxDoc();
  demarrerCodeCreateur(search, doc as unknown as Document);
  return doc;
};

const CTA = `${APP_BASE}/signup?source=calculateur-beton&cta=navbar`;

describe('code créateur', () => {
  beforeEach(() => void demarrer(''));

  it('normalise comme l’ERP et refuse le reste', () => {
    expect(normaliserCodeCreateur(' max btp1 ')).toBe('MAXBTP1');
    for (const brut of [null, '', 'ABC', 'BATUP-AAAA2345', 'ABCDEFGHIJK', '<script>'])
      expect(normaliserCodeCreateur(brut), String(brut)).toBeNull();
  });

  it('ajouté aux liens d’inscription et vers www.batup.fr, sans toucher aux autres paramètres', () => {
    expect(avecCodeCreateur(CTA, 'MAXBTP1')).toBe(`${CTA}&createur=MAXBTP1`);
    expect(avecCodeCreateur(`${MARKETING_BASE}/tarifs`, 'MAXBTP1')).toBe(`${MARKETING_BASE}/tarifs?createur=MAXBTP1`);
  });

  it('ne touche pas les autres liens', () => {
    for (const href of [
      `${APP_BASE}/login`,
      `${APP_BASE}/signup-autre`,
      'https://app.batup.fr.exemple.com/signup',
      'https://app.coover.fr/assurance-decennale',
      '/calculateur-beton',
      '#faq',
    ])
      expect(avecCodeCreateur(href, 'MAXBTP1')).toBe(href);
  });

  it('arrivée avec un code : posé au clic, au clic milieu et au menu contextuel', () => {
    const doc = demarrer('?createur=maxbtp1&utm_source=tiktok');
    expect(codeCreateur()).toBe('MAXBTP1');
    for (const type of ['click', 'auxclick', 'contextmenu'])
      expect(doc.evenement(type, CTA), type).toBe(`${CTA}&createur=MAXBTP1`);
  });

  it('sans code ou code invalide : aucun écouteur', () => {
    for (const search of ['', '?createur=ABC']) {
      expect(demarrer(search).ecouteurs.size).toBe(0);
      expect(codeCreateur()).toBeNull();
    }
  });
});
