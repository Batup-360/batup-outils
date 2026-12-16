/**
 * Coût actuel du logiciel de gestion d'une équipe, comparé à l'offre Équipe Batup.
 * Aucun prix de concurrent : seuls les montants saisis par le visiteur et l'offre Batup entrent dans le calcul.
 */
export const BATUP_EQUIPE_PRIX_MENSUEL = 99;
export const BATUP_EQUIPE_PERSONNES = 13;
export const PERSONNES_MAX = 500;

export type ModeTarif = 'utilisateur' | 'forfait';

export interface EntreeCout {
  personnes: number;
  mode: ModeTarif;
  /** Prix HT par utilisateur et par mois, ou forfait HT mensuel selon `mode`. */
  prix: number;
  /** Outils annexes payés à part (pointage, signature…), HT par mois au total. */
  annexes: number;
}

export interface ResultatCout {
  personnes: number;
  logicielMensuel: number;
  annexesMensuel: number;
  mensuel: number;
  annuel: number;
  /** 99 € HT/mois jusqu'à 13 personnes ; `null` au-delà (« nous consulter »). */
  batupMensuel: number | null;
  batupAnnuel: number | null;
  /** Économie annuelle sur le logiciel seul, uniquement si positive. */
  economieLogicielAnnuelle: number | null;
  /** Économie annuelle si Batup remplace aussi les outils annexes, uniquement si positive. */
  economieTotaleAnnuelle: number | null;
  /** Moins de 13 personnes : l'offre reste à 99 €. */
  sousOffre: boolean;
}

const positif = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
const arrondi = (n: number) => Math.round(n * 100) / 100;

export function calculerCout(e: EntreeCout): ResultatCout {
  const personnes = Math.min(PERSONNES_MAX, Math.max(1, Math.floor(positif(e.personnes)) || 1));
  const prix = positif(e.prix);
  const annexesMensuel = arrondi(positif(e.annexes));
  const logicielMensuel = arrondi(e.mode === 'utilisateur' ? prix * personnes : prix);
  const mensuel = arrondi(logicielMensuel + annexesMensuel);
  const annuel = arrondi(mensuel * 12);

  const dansOffre = personnes <= BATUP_EQUIPE_PERSONNES;
  const batupMensuel = dansOffre ? BATUP_EQUIPE_PRIX_MENSUEL : null;
  const batupAnnuel = batupMensuel === null ? null : batupMensuel * 12;

  const economie = (actuelAnnuel: number) =>
    batupAnnuel !== null && actuelAnnuel - batupAnnuel > 0 ? arrondi(actuelAnnuel - batupAnnuel) : null;

  return {
    personnes,
    logicielMensuel,
    annexesMensuel,
    mensuel,
    annuel,
    batupMensuel,
    batupAnnuel,
    economieLogicielAnnuelle: economie(logicielMensuel * 12),
    economieTotaleAnnuelle: economie(annuel),
    sousOffre: dansOffre && personnes < BATUP_EQUIPE_PERSONNES,
  };
}
