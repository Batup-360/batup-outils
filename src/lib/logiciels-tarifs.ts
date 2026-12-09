/**
 * Tarifs publics des logiciels comparés sur /calculateur-cout-logiciel-devis-btp.
 *
 * SEUL endroit où vivent les prix. Règles :
 *  - chaque montant est lu sur la page publique de l'éditeur (`source`), à la date `releve` ;
 *  - tout est HT, hors promotion ;
 *  - un prix non publié n'est jamais estimé : l'éditeur passe en « sur devis ».
 *
 * `parMois` = prix par mois en paiement mensuel.
 * `parAn` = prix pour un an en paiement annuel, ou `null` si l'éditeur ne le publie pas
 * (le total annuel vaut alors 12 mois au prix mensuel, signalé sur la page).
 */

export interface Prix {
  montant: number;
  source: string;
  /** Date de lecture sur la page de l'éditeur, AAAA-MM-JJ. */
  releve: string;
}

export interface Tarif {
  libelle: string;
  parMois: Prix;
  parAn: Prix | null;
}

const RELEVE = '2026-12-09';

const BATUP = 'https://www.batup.fr/tarifs-logiciel-btp';
const OBAT = 'https://www.obat.fr/tarifs/';
const BATAPPLI = 'https://www.batappli.fr/tarifs';
const EXTRABAT = 'https://www.extrabat.com/tarifs/';
const COSTRUCTOR = 'https://costructor.co/tarifs/';
const TOLTECK = 'https://www.tolteck.com/fr-fr/tarifs/';
/** La page tarifs Tolteck ne dit pas le nombre d'utilisateurs : c'est celle-ci qui l'écrit. */
export const TOLTECK_UTILISATEURS = {
  source: 'https://www.tolteck.com/fr-fr/facturation-electronique/',
  releve: RELEVE,
};

function tarif(libelle: string, source: string, parMois: number, parAn: number | null): Tarif {
  return {
    libelle,
    parMois: { montant: parMois, source, releve: RELEVE },
    parAn: parAn === null ? null : { montant: parAn, source, releve: RELEVE },
  };
}

export const TARIFS = {
  batup: {
    // La page affiche 39 € et 79 € par mois en paiement annuel, soit 468 € et 948 € par an ;
    // sièges en plus : 12 € et 4,80 € par mois en annuel.
    independant: tarif('Formule Indépendant (jusqu’à 3 personnes)', BATUP, 49, 468),
    equipe: tarif('Formule Équipe (3 sièges Bureau + 10 sièges Terrain)', BATUP, 99, 948),
    siegeBureau: tarif('Siège Bureau en plus', BATUP, 15, 144),
    siegeTerrain: tarif('Siège Terrain en plus', BATUP, 6, 57.6),
  },
  obat: {
    pro: tarif('Formule Pro (1 utilisateur)', OBAT, 49, 468),
    croissance: tarif('Formule Croissance', OBAT, 79, 828),
    licence: tarif('Licence utilisateur en plus', OBAT, 20, 200),
  },
  batappli: {
    devis: tarif('Batappli Devis (1 utilisateur)', BATAPPLI, 39, 429),
    artisan: tarif('Batappli Artisan (1 utilisateur)', BATAPPLI, 79, 869),
    utilisateur: tarif('Utilisateur en plus', BATAPPLI, 19, 209),
  },
  extrabat: {
    eco: tarif('Offre Éco, par utilisateur', EXTRABAT, 49, null),
    standard: tarif('Offre Standard, par utilisateur', EXTRABAT, 69, null),
    premium: tarif('Offre Premium, par utilisateur', EXTRABAT, 99, null),
  },
  costructor: {
    pro: tarif('Forfait Pro (1 utilisateur)', COSTRUCTOR, 15, 150),
    businessPlus: tarif('Forfait Business+ (2 accès Salarié inclus)', COSTRUCTOR, 30, 300),
    premium: tarif('Forfait Premium (accès Salarié illimités)', COSTRUCTOR, 60, 600),
    // 8,33 € par mois en paiement annuel.
    utilisateur: tarif('Accès utilisateur additionnel', COSTRUCTOR, 10, 99.96),
  },
  tolteck: {
    unique: tarif('Offre unique, utilisateurs illimités', TOLTECK, 25, 228),
  },
};

/** Éditeurs sans prix public : affichés « sur devis », hors totaux. */
export const SUR_DEVIS = [
  {
    nom: 'Vertuoza',
    mention: 'Packs sur mesure, prix communiqué sur demande.',
    source: 'https://www.vertuoza.com/fr-fr/nos-packs',
    releve: RELEVE,
  },
];

/** « 2026-12-09 » → « 09/12/2026 ». */
export function dateFr(iso: string): string {
  return iso.split('-').reverse().join('/');
}
