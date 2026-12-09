import { describe, it, expect } from 'vitest';
import { coutsLogiciels, equipe } from './cout-logiciel-math';
import { SUR_DEVIS, TARIFS, dateFr, type Tarif } from './logiciels-tarifs';

const par = (effectif: number, bureau?: number) =>
  Object.fromEntries(coutsLogiciels(equipe(effectif, bureau)).map((c) => [c.id, c]));
const mensuels = (effectif: number) =>
  Object.fromEntries(coutsLogiciels(equipe(effectif)).map((c) => [c.id, c.mensuel]));

describe('equipe', () => {
  it('répartition par défaut : 3 au bureau au plus, le reste sur chantier', () => {
    expect(equipe(1)).toEqual({ bureau: 1, terrain: 0 });
    expect(equipe(8)).toEqual({ bureau: 3, terrain: 5 });
  });

  it('borne l’effectif à 1..30 et le bureau à 1..effectif', () => {
    expect(equipe(0)).toEqual({ bureau: 1, terrain: 0 });
    expect(equipe(99)).toEqual({ bureau: 3, terrain: 27 });
    expect(equipe(5, 12)).toEqual({ bureau: 5, terrain: 0 });
    expect(equipe(5, 0)).toEqual({ bureau: 1, terrain: 4 });
  });
});

describe('coutsLogiciels', () => {
  it('1 personne : formule d’entrée de chaque éditeur', () => {
    expect(mensuels(1)).toEqual({ batappli: 39, batup: 49, costructor: 15, extrabat: 49, obat: 49, tolteck: 25 });
    expect(par(1).batup.annuel).toBe(468);
  });

  // Les mêmes totaux que le tableau publié sur batup.fr/tarifs-logiciel-btp.
  it('3 et 13 personnes', () => {
    expect(mensuels(3)).toMatchObject({ obat: 119, batappli: 117, extrabat: 207, batup: 99 });
    expect(mensuels(13)).toMatchObject({ obat: 319, batappli: 307, extrabat: 1287, batup: 99 });
  });

  it('8 personnes, paiement annuel', () => {
    const c = par(8);
    expect(c.obat.annuel).toBe(2228);
    expect(c.batappli.annuel).toBe(2332);
    expect(c.batup.annuel).toBe(948);
    expect(c.extrabat.annuel).toBe(6624);
    expect(c.extrabat.annuelSurDouzeMois).toBe(true);
    expect(c.obat.annuelSurDouzeMois).toBe(false);
    expect(c.tolteck.annuel).toBe(228);
  });

  it('Batup au-delà des sièges inclus : 2 Bureau et 2 Terrain en plus', () => {
    const c = par(17, 5);
    expect(c.batup.mensuel).toBe(141);
    expect(c.batup.annuel).toBe(1351.2);
  });

  it('Extrabat passe en Premium au-delà de 8 utilisateurs', () => {
    expect(mensuels(8).extrabat).toBe(552);
    expect(mensuels(9).extrabat).toBe(891);
  });

  it('Costructor : Business+ pour une petite équipe, Premium quand les accès Salarié s’accumulent', () => {
    expect(par(4).costructor.mensuel).toBe(50);
    expect(par(4).costructor.lignes[0].tarif).toBe(TARIFS.costructor.businessPlus);
    expect(par(13).costructor.mensuel).toBe(80);
    expect(par(13).costructor.lignes[0].tarif).toBe(TARIFS.costructor.premium);
  });
});

describe('sources des tarifs', () => {
  const prix = Object.values(TARIFS)
    .flatMap((editeur): Tarif[] => Object.values(editeur))
    .flatMap((t) => [t.parMois, ...(t.parAn ? [t.parAn] : [])]);

  it('chaque prix a un montant, une page source et une date de relevé', () => {
    for (const p of [...prix, ...SUR_DEVIS.map((s) => ({ ...s, montant: 1 }))]) {
      expect(p.montant).toBeGreaterThan(0);
      expect(p.source).toMatch(/^https:\/\//);
      expect(p.releve).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('date au format français', () => {
    expect(dateFr('2026-12-09')).toBe('09/12/2026');
  });
});
