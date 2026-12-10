/**
 * Recherche dans l'annuaire de la facturation électronique, appelée depuis le navigateur
 * (aucun proxy, aucun SIREN conservé) :
 *  - nom → SIREN : API publique Recherche d'entreprises ;
 *  - SIREN → lignes d'annuaire : consultation publique de Super PDP (plateforme agréée).
 * Une seule consultation par action du visiteur : pas d'usage en masse.
 */
export const ANNUAIRE_API = 'https://api.superpdp.tech/v1.beta/french_directory/entries';
export const RECHERCHE_API = 'https://recherche-entreprises.api.gouv.fr/search';
export const ANNUAIRE_OFFICIEL = 'https://facturation.chorus-pro.gouv.fr/annuaire/';

export type Saisie =
  | { type: 'siren'; siren: string }
  | { type: 'nom'; nom: string }
  | { type: 'erreur'; message: string };

/** Clé de Luhn d'un SIREN (9 chiffres). */
export function sirenValide(siren: string): boolean {
  if (!/^\d{9}$/.test(siren)) return false;
  let somme = 0;
  for (let i = 0; i < 9; i++) {
    const n = Number(siren[i]) * (i % 2 === 1 ? 2 : 1);
    somme += n > 9 ? n - 9 : n;
  }
  return somme % 10 === 0;
}

/** Ce que le visiteur a tapé : un SIREN (chiffres, espaces tolérés) ou un nom d'entreprise. */
export function lireSaisie(texte: string): Saisie {
  const brut = texte.trim();
  const compact = brut.replace(/[\s.\-]/g, '');
  if (/^\d+$/.test(compact)) {
    if (compact.length !== 9) {
      return { type: 'erreur', message: 'Un numéro SIREN compte 9 chiffres (les 9 premiers du SIRET).' };
    }
    if (!sirenValide(compact)) {
      return { type: 'erreur', message: 'Ce numéro SIREN n’est pas valide. Vérifiez les chiffres saisis.' };
    }
    return { type: 'siren', siren: compact };
  }
  if (brut.length < 3) {
    return { type: 'erreur', message: 'Saisissez un SIREN (9 chiffres) ou au moins 3 lettres du nom.' };
  }
  return { type: 'nom', nom: brut };
}

export interface LigneAnnuaire {
  company: { formal_name: string; address: string; postcode: string; city: string; number: string };
  identifier: string;
  is_active: boolean;
}

export interface Resultat {
  etat: 'inscrit' | 'inactif' | 'absent';
  siren: string;
  nom: string;
  ville: string;
  /** Adresses de facturation actives. */
  adresses: string[];
}

export function interpreter(siren: string, lignes: LigneAnnuaire[]): Resultat {
  const actives = lignes.filter((l) => l.is_active);
  const ref = (actives[0] ?? lignes[0])?.company;
  return {
    etat: actives.length > 0 ? 'inscrit' : lignes.length > 0 ? 'inactif' : 'absent',
    siren,
    nom: ref?.formal_name ?? '',
    ville: ref?.city ?? '',
    adresses: [...new Set(actives.map((l) => l.identifier))],
  };
}

export async function consulterAnnuaire(siren: string, signal?: AbortSignal): Promise<Resultat> {
  const reponse = await fetch(`${ANNUAIRE_API}?number=${encodeURIComponent(siren)}`, { signal });
  if (!reponse.ok) throw new Error(`Annuaire : HTTP ${reponse.status}`);
  const json = (await reponse.json()) as { data?: LigneAnnuaire[] };
  // Réponse inattendue : une erreur, surtout pas « non inscrit ».
  if (!Array.isArray(json.data)) throw new Error('Annuaire : réponse inattendue');
  return interpreter(siren, json.data);
}

export interface Entreprise {
  siren: string;
  nom: string;
  lieu: string;
}

export async function chercherEntreprises(nom: string, signal?: AbortSignal): Promise<Entreprise[]> {
  const reponse = await fetch(`${RECHERCHE_API}?q=${encodeURIComponent(nom)}&per_page=5`, { signal });
  if (!reponse.ok) throw new Error(`Recherche d’entreprises : HTTP ${reponse.status}`);
  const json = (await reponse.json()) as {
    results?: { siren: string; nom_complet: string; siege?: { code_postal?: string | null; libelle_commune?: string | null } }[];
  };
  if (!Array.isArray(json.results)) throw new Error('Recherche d’entreprises : réponse inattendue');
  return json.results.map((r) => ({
    siren: r.siren,
    nom: r.nom_complet,
    lieu: [r.siege?.code_postal, r.siege?.libelle_commune].filter(Boolean).join(' '),
  }));
}
