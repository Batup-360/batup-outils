/**
 * Pénalités de retard sur une facture impayée (France).
 *
 * - Entre professionnels : art. L441-10 du Code de commerce. Taux prévu aux CGV, au moins
 *   3 fois le taux d'intérêt légal ; à défaut de taux prévu, taux de refinancement de la BCE
 *   du semestre + 10 points. Indemnité forfaitaire de 40 € par facture (art. D441-5).
 * - Client particulier : intérêts au taux légal « particuliers » à compter de la mise en
 *   demeure (art. 1231-6 du Code civil), sans indemnité de 40 €.
 *
 * Même règle que l'application BatUp : le taux retenu est celui du semestre de l'échéance.
 * À METTRE À JOUR chaque semestre (arrêté publié fin décembre et fin juin au Journal officiel).
 */

export interface TauxSemestre {
  debut: string; // AAAA-MM-JJ
  fin: string;
  /** Taux d'intérêt légal, créanciers professionnels (%). */
  legalPro: number;
  /** Taux d'intérêt légal, créanciers particuliers (%). */
  legalParticulier: number;
  /** Taux de refinancement de la BCE au 1er jour du semestre (%). */
  bce: number;
}

/** Sources : service-public.gouv.fr (A15398) pour le taux légal, Banque de France pour la BCE. */
export const TAUX_SEMESTRES: TauxSemestre[] = [
  { debut: '2025-01-01', fin: '2025-06-30', legalPro: 3.71, legalParticulier: 7.21, bce: 3.15 },
  { debut: '2025-07-01', fin: '2025-12-31', legalPro: 2.76, legalParticulier: 6.65, bce: 2.15 },
  { debut: '2026-01-01', fin: '2026-06-30', legalPro: 2.62, legalParticulier: 6.67, bce: 2.15 },
  { debut: '2026-07-01', fin: '2026-12-31', legalPro: 2.75, legalParticulier: 6.84, bce: 2.4 },
];

export const INDEMNITE_FORFAITAIRE = 40;

/** Semestre qui contient la date ; à défaut, le plus proche connu (avant le premier ou après le dernier). */
export function tauxDuSemestre(dateIso: string): TauxSemestre {
  const trouve = TAUX_SEMESTRES.find((t) => dateIso >= t.debut && dateIso <= t.fin);
  if (trouve) return trouve;
  return dateIso < TAUX_SEMESTRES[0].debut ? TAUX_SEMESTRES[0] : TAUX_SEMESTRES[TAUX_SEMESTRES.length - 1];
}

/** Le semestre est-il connu dans la table ? (sinon on affiche un avertissement) */
export function semestreConnu(dateIso: string): boolean {
  return TAUX_SEMESTRES.some((t) => dateIso >= t.debut && dateIso <= t.fin);
}

/** Jours de retard : du lendemain de l'échéance jusqu'au paiement inclus. 0 si payé à temps. */
export function joursDeRetard(echeanceIso: string, paiementIso: string): number {
  const a = Date.parse(`${echeanceIso}T12:00:00Z`);
  const b = Date.parse(`${paiementIso}T12:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

/** Pénalités = montant × taux × jours / 365, arrondi au centime. */
export function montantPenalites(montant: number, tauxPct: number, jours: number): number {
  if (!(montant > 0) || !(tauxPct > 0) || !(jours > 0)) return 0;
  return Math.round(montant * (tauxPct / 100) * (jours / 365) * 100) / 100;
}

export type ModeTaux = 'cgv' | 'minimum' | 'bce';

/** Taux appliqué selon le choix, pour un client professionnel. */
export function tauxPro(mode: ModeTaux, echeanceIso: string, tauxCgv: number): number {
  const s = tauxDuSemestre(echeanceIso);
  if (mode === 'minimum') return Math.round(s.legalPro * 3 * 100) / 100;
  if (mode === 'bce') return Math.round((s.bce + 10) * 100) / 100;
  return tauxCgv;
}
