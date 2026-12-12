/**
 * Catalogue des outils : source unique du nombre d'outils affiché partout (titre et
 * description de l'accueil, prérendu, menu, pied de page).
 *
 * Module volontairement léger (aucun contenu, aucun import React) : la barre de
 * navigation et le pied de page l'importent sur chaque page, et scripts/prerender.ts
 * le lit sous tsx. La grille de l'accueil (TOOLS dans src/pages/home.tsx) doit lister
 * exactement ces chemins : vérifié par src/lib/tool-catalog.test.ts.
 */

/**
 * Catégories des outils (mêmes thèmes que la grille de l'accueil). Sert au
 * prérendu de l'accueil et du hub de liens internes : un vrai lien par outil,
 * groupé par thème, lisible sans JavaScript.
 */
export const TOOL_CATEGORIES: { label: string; paths: string[] }[] = [
  {
    label: 'Pricing & marge',
    paths: [
      '/calculateur-taux-horaire-btp',
      '/calculateur-prix-chantier-btp',
      '/calculateur-marge-nette-coefficient-btp',
      '/calculateur-revision-prix-index-bt',
      '/calculateur-cout-logiciel-devis-btp',
      '/calculateur-cout-logiciel-equipe-btp',
    ],
  },
  {
    label: 'Paie & RH',
    paths: [
      '/calculateur-heures-supplementaires-btp',
      '/calculateur-cout-salarie-btp',
      '/calculateur-jours-intemperies-cibtp',
      '/calculateur-prime-anciennete-ccn-batiment',
      '/grille-salaires-minima-batiment',
    ],
  },
  {
    label: 'Fiscal & légal',
    paths: [
      '/calculateur-tva',
      '/calculateur-tva-autoliquidation-btp',
      '/generateur-mention-tva-facture-btp',
      '/generateur-attestation-tva',
      '/calculateur-charges-sociales-artisan-btp',
      '/comparateur-statut-juridique-artisan-btp',
      '/verificateur-mentions-obligatoires-facture-devis-btp',
      '/annuaire-facturation-electronique',
    ],
  },
  {
    label: 'Trésorerie & marchés',
    paths: [
      '/calculateur-situation-travaux',
      '/calculateur-dgd-decompte-general-definitif',
      '/calculateur-retenue-de-garantie',
      '/calculateur-penalites-de-retard',
    ],
  },
  {
    label: 'Assurances & aides',
    paths: [
      '/simulateur-decennale-btp',
      '/simulateur-rc-pro-btp',
      '/calculateur-roi-certification-rge',
    ],
  },
  {
    label: 'Métré & quantités',
    paths: [
      '/calculateur-beton',
      '/calculateur-surface',
      '/calculateur-volume',
      '/calculateur-escalier',
      '/calculateur-mortier',
      '/calculateur-chape',
      '/calculateur-pente-toiture',
      '/calculateur-papier-peint',
      '/calculateur-parpaings',
      '/calculateur-briques',
      '/calculateur-placo',
      '/calculateur-carrelage',
      '/calculateur-parquet',
      '/calculateur-terrasse',
      '/calculateur-isolant',
      '/calculateur-peinture',
      '/calculateur-consommation-materiaux',
      '/calculateur-tuiles',
      '/calculateur-gravier-sable',
      '/calculateur-enduit-facade',
    ],
  },
];

/** Hubs listés comme outils dans la grille de l'accueil, prérendus à part (hors TOOL_CATEGORIES). */
export const HUB_TOOL_PATHS: string[] = ['/salaires-metiers-btp'];

/** Chemins de tous les outils de la grille de l'accueil. */
export const TOOL_PATHS: string[] = [...TOOL_CATEGORIES.flatMap((c) => c.paths), ...HUB_TOOL_PATHS];

/** Nombre d'outils : à utiliser partout au lieu d'un nombre écrit en dur. */
export const TOOL_COUNT = TOOL_PATHS.length;

/** Titre et description de l'accueil (SEOHead de home.tsx et prérendu). */
export const HOME_TITLE = `Outils BTP gratuits 2026 : ${TOOL_COUNT} calculateurs | Batup`;
export const HOME_DESCRIPTION = `${TOOL_COUNT} calculateurs gratuits pour artisans et PME du BTP : devis, taux horaire, marge, TVA, béton, métré, paie, charges, salaires, décennale. Sans inscription.`;
