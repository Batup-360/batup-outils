import { describe, expect, it } from 'vitest';
import {
  joursDeRetard,
  montantPenalites,
  tauxDuSemestre,
  tauxPro,
  semestreConnu,
} from './penalites-retard-math';

describe('pénalités de retard', () => {
  it('compte les jours après l’échéance', () => {
    expect(joursDeRetard('2026-10-31', '2026-11-30')).toBe(30);
    expect(joursDeRetard('2026-10-31', '2026-10-31')).toBe(0);
    expect(joursDeRetard('2026-10-31', '2026-10-01')).toBe(0);
  });

  it('calcule montant × taux × jours / 365', () => {
    // 10 000 € à 8,25 % pendant 30 jours = 67,81 €
    expect(montantPenalites(10000, 8.25, 30)).toBe(67.81);
    expect(montantPenalites(0, 8.25, 30)).toBe(0);
  });

  it('prend le taux du semestre de l’échéance', () => {
    expect(tauxDuSemestre('2026-09-15').legalPro).toBe(2.75);
    expect(tauxDuSemestre('2026-03-01').legalPro).toBe(2.62);
    expect(tauxPro('minimum', '2026-09-15', 0)).toBe(8.25);
    expect(tauxPro('bce', '2026-09-15', 0)).toBe(12.4);
    expect(tauxPro('cgv', '2026-09-15', 10)).toBe(10);
  });

  it('signale un semestre absent de la table', () => {
    expect(semestreConnu('2026-12-31')).toBe(true);
    expect(semestreConnu('2027-02-01')).toBe(false);
  });
});
