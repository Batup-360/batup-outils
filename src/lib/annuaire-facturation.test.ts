import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  chercherEntreprises,
  consulterAnnuaire,
  interpreter,
  lireSaisie,
  sirenValide,
  type LigneAnnuaire,
} from './annuaire-facturation';

const ligne = (identifier: string, is_active: boolean): LigneAnnuaire => ({
  company: { formal_name: 'ELECTRICITE DE FRANCE', address: '', postcode: '75008', city: 'PARIS', number: '552081317' },
  identifier,
  is_active,
});

const repondre = (corps: unknown, status = 200) =>
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(corps), { status })));

afterEach(() => vi.unstubAllGlobals());

describe('saisie', () => {
  it('valide la clé de Luhn', () => {
    expect(sirenValide('552081317')).toBe(true);
    expect(sirenValide('552081318')).toBe(false);
    expect(sirenValide('55208131')).toBe(false);
  });

  it('accepte un SIREN avec des espaces', () => {
    expect(lireSaisie(' 552 081 317 ')).toEqual({ type: 'siren', siren: '552081317' });
  });

  it('refuse un numéro de mauvaise longueur ou à clé fausse', () => {
    expect(lireSaisie('55208131700000').type).toBe('erreur');
    expect(lireSaisie('552081318').type).toBe('erreur');
  });

  it('traite le texte comme un nom, à partir de 3 caractères', () => {
    expect(lireSaisie('Dupont Maçonnerie')).toEqual({ type: 'nom', nom: 'Dupont Maçonnerie' });
    expect(lireSaisie('ab').type).toBe('erreur');
    expect(lireSaisie('').type).toBe('erreur');
  });
});

describe('états du résultat', () => {
  it('inscrit : ne garde que les adresses actives', () => {
    const r = interpreter('552081317', [ligne('0225:552081317', true), ligne('0225:552081317_x', false)]);
    expect(r.etat).toBe('inscrit');
    expect(r.adresses).toEqual(['0225:552081317']);
    expect(r.nom).toBe('ELECTRICITE DE FRANCE');
    expect(r.ville).toBe('PARIS');
  });

  it('présent sans ligne active', () => {
    expect(interpreter('552081317', [ligne('0225:552081317', false)]).etat).toBe('inactif');
  });

  it('absent', () => {
    expect(interpreter('552081317', []).etat).toBe('absent');
  });
});

describe('appels', () => {
  it('consulte l’annuaire une seule fois, avec le SIREN', async () => {
    repondre({ data: [] });
    expect((await consulterAnnuaire('552081317')).etat).toBe('absent');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(vi.mocked(fetch).mock.calls[0][0]).toBe(
      'https://api.superpdp.tech/v1.beta/french_directory/entries?number=552081317',
    );
  });

  it('une erreur HTTP ou une réponse inattendue n’est jamais « non inscrit »', async () => {
    repondre({}, 500);
    await expect(consulterAnnuaire('552081317')).rejects.toThrow();
    repondre({});
    await expect(consulterAnnuaire('552081317')).rejects.toThrow();
  });

  it('résout un nom en liste d’entreprises', async () => {
    repondre({ results: [{ siren: '552081317', nom_complet: 'EDF', siege: { code_postal: '75008', libelle_commune: 'PARIS' } }] });
    expect(await chercherEntreprises('edf')).toEqual([{ siren: '552081317', nom: 'EDF', lieu: '75008 PARIS' }]);
  });
});
