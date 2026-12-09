import { TARIFS, type Tarif } from './logiciels-tarifs';

export const EFFECTIF_MAX = 30;

export interface Equipe {
  bureau: number;
  terrain: number;
}

export interface Ligne {
  tarif: Tarif;
  quantite: number;
}

export interface Cout {
  id: string;
  nom: string;
  lignes: Ligne[];
  /** € HT par mois, en paiement mensuel. */
  mensuel: number;
  /** € HT par an, en paiement annuel. */
  annuel: number;
  /** true : pas de prix annuel publié, `annuel` = 12 × `mensuel`. */
  annuelSurDouzeMois: boolean;
  note?: string;
}

/**
 * Effectif borné à 1..30. Sans répartition saisie : jusqu'à 3 personnes au bureau, les autres
 * sur chantier. Il y a toujours au moins 1 personne au bureau (le titulaire du compte).
 */
export function equipe(effectif: number, bureau?: number): Equipe {
  const n = Math.min(EFFECTIF_MAX, Math.max(1, Math.floor(effectif) || 1));
  const b = Math.min(n, Math.max(1, Math.floor(bureau ?? 3) || 1));
  return { bureau: b, terrain: n - b };
}

const arrondi = (x: number) => Math.round(x * 100) / 100;

function cout(id: string, nom: string, lignes: Ligne[], note?: string): Cout {
  const utiles = lignes.filter((l) => l.quantite > 0);
  const somme = (f: (t: Tarif) => number) => arrondi(utiles.reduce((s, l) => s + l.quantite * f(l.tarif), 0));
  return {
    id,
    nom,
    lignes: utiles,
    mensuel: somme((t) => t.parMois.montant),
    annuel: somme((t) => t.parAn?.montant ?? 12 * t.parMois.montant),
    annuelSurDouzeMois: utiles.some((l) => l.tarif.parAn === null),
    note,
  };
}

const une = (tarif: Tarif): Ligne => ({ tarif, quantite: 1 });
const fois = (tarif: Tarif, quantite: number): Ligne => ({ tarif, quantite: Math.max(0, quantite) });

/**
 * Même règle pour tous les éditeurs : à 1 personne, la formule d'entrée (devis et factures) ;
 * à partir de 2, la formule qui inclut le planning, quand l'éditeur en a une.
 * Résultat en ordre alphabétique.
 */
export function coutsLogiciels({ bureau, terrain }: Equipe): Cout[] {
  const n = bureau + terrain;
  const solo = n === 1;
  const { batup, obat, batappli, extrabat, costructor, tolteck } = TARIFS;

  const costructorEquipe = () => {
    const business = cout('costructor', 'Costructor', [
      une(costructor.businessPlus),
      fois(costructor.utilisateur, Math.max(0, bureau - 1) + Math.max(0, terrain - 2)),
    ]);
    const premium = cout('costructor', 'Costructor', [une(costructor.premium), fois(costructor.utilisateur, bureau - 1)]);
    return {
      ...(business.mensuel <= premium.mensuel ? business : premium),
      note: 'Personnes sur chantier comptées avec l’accès « Salarié ». Entre Business+ et Premium, le calcul retient celui qui revient à moins pour cette équipe.',
    };
  };

  return [
    cout('batappli', 'Batappli', solo ? [une(batappli.devis)] : [une(batappli.artisan), fois(batappli.utilisateur, n - 1)]),
    cout(
      'batup',
      'Batup',
      solo
        ? [une(batup.independant)]
        : [une(batup.equipe), fois(batup.siegeBureau, bureau - 3), fois(batup.siegeTerrain, terrain - 10)],
      !solo && n <= 3
        ? 'Sans besoin de planning d’équipe, la formule Indépendant couvre jusqu’à 3 personnes, au prix affiché quand vous saisissez 1 personne.'
        : undefined,
    ),
    solo ? cout('costructor', 'Costructor', [une(costructor.pro)]) : costructorEquipe(),
    cout(
      'extrabat',
      'Extrabat',
      [fois(solo ? extrabat.eco : n <= 8 ? extrabat.standard : extrabat.premium, n)],
      solo
        ? undefined
        : 'L’éditeur annonce des tarifs dégressifs sans les chiffrer : le calcul retient le prix affiché par utilisateur. Offre Standard jusqu’à 8 utilisateurs, Premium au-delà.',
    ),
    cout(
      'obat',
      'Obat',
      solo ? [une(obat.pro)] : [une(obat.croissance), fois(obat.licence, n - 1)],
      solo
        ? 'Prix de l’onglet « Artisan seul » de la page. Les micro-entreprises non assujetties à la TVA y ont un tarif inférieur.'
        : 'Prix de l’onglet « TPE / PME » de la page de l’éditeur.',
    ),
    cout(
      'tolteck',
      'Tolteck',
      [une(tolteck.unique)],
      solo ? undefined : 'Offre centrée sur les devis et factures : sa page tarifs n’annonce pas de planning d’équipe.',
    ),
  ];
}
