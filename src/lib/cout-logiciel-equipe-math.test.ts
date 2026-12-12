import { describe, it, expect } from 'vitest';
import { calculerCout } from './cout-logiciel-equipe-math';

const base = { personnes: 10, mode: 'utilisateur' as const, prix: 30, annexes: 0 };

describe('calculerCout', () => {
  it('prix par utilisateur : coût mensuel et annuel', () => {
    const r = calculerCout(base);
    expect(r.mensuel).toBe(300);
    expect(r.annuel).toBe(3600);
    expect(r.batupMensuel).toBe(99);
    expect(r.economieLogicielAnnuelle).toBe(3600 - 1188);
  });

  it('forfait mensuel : indépendant du nombre de personnes', () => {
    expect(calculerCout({ ...base, mode: 'forfait', prix: 250 }).mensuel).toBe(250);
  });

  it('ajoute les outils annexes', () => {
    const r = calculerCout({ ...base, annexes: 40 });
    expect(r.mensuel).toBe(340);
    expect(r.economieLogicielAnnuelle).toBe(2412);
    expect(r.economieTotaleAnnuelle).toBe(340 * 12 - 1188);
  });

  it('13 personnes : offre pleine ; sous 13 : 99 € quand même', () => {
    expect(calculerCout({ ...base, personnes: 13 }).sousOffre).toBe(false);
    const r = calculerCout({ ...base, personnes: 5 });
    expect(r.sousOffre).toBe(true);
    expect(r.batupMensuel).toBe(99);
  });

  it('au-delà de 13 : nous consulter, aucune économie inventée', () => {
    const r = calculerCout({ ...base, personnes: 14 });
    expect(r.batupMensuel).toBeNull();
    expect(r.batupAnnuel).toBeNull();
    expect(r.economieLogicielAnnuelle).toBeNull();
    expect(r.economieTotaleAnnuelle).toBeNull();
  });

  it('pas d’économie quand le coût actuel est inférieur ou égal à 99 €', () => {
    expect(calculerCout({ ...base, prix: 9.9 }).economieLogicielAnnuelle).toBeNull();
    expect(calculerCout({ ...base, prix: 5 }).economieLogicielAnnuelle).toBeNull();
  });

  it('entrées invalides ramenées à des bornes sûres', () => {
    const r = calculerCout({ personnes: NaN, mode: 'utilisateur', prix: -5, annexes: NaN });
    expect(r.personnes).toBe(1);
    expect(r.mensuel).toBe(0);
  });
});
