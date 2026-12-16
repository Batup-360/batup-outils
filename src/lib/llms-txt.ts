/**
 * Génère /llms.txt (convention llmstxt.org) à partir du catalogue des outils.
 * Aucune liste écrite en dur : catégories et chemins viennent de tool-catalog.ts,
 * noms et descriptions de seo-manifest.ts. Le nombre d'outils reste donc synchronisé.
 *
 * Module sans import React ni DOM : importé par scripts/prerender.ts (tsx) et les tests.
 */
import { SEO_ROUTE_BY_PATH } from '../seo-manifest';
import { salairesMetiersCopy } from '../content/salaires-metiers-copy';
import { HUB_TOOL_PATHS, TOOL_CATEGORIES, TOOL_COUNT } from './tool-catalog';

const SITE = 'https://outils.batup.fr';

/** Catégorie qui porte le hub des salaires par métier (HUB_TOOL_PATHS). */
const HUB_CATEGORY_LABEL = 'Paie & RH';

const un = (s: string) => s.replace(/\s+/g, ' ').trim();

function entryOf(path: string): { name: string; description: string } {
  const route = SEO_ROUTE_BY_PATH[path];
  if (route) return { name: route.breadcrumbName, description: route.description };
  if (path === salairesMetiersCopy.hub.canonicalPath) {
    return { name: 'Salaires par métier BTP', description: salairesMetiersCopy.hub.seoDescription };
  }
  throw new Error(`llms.txt : outil du catalogue sans page SEO : ${path}`);
}

export function buildLlmsTxt(): string {
  const lines: string[] = [
    '# Outils BTP gratuits de Batup',
    '',
    `> ${TOOL_COUNT} calculateurs, simulateurs et générateurs gratuits pour les artisans, TPE et PME du bâtiment, sans inscription.`,
    '',
    `outils.batup.fr est le site d'outils gratuits de Batup, logiciel de gestion BTP français. Chaque outil est utilisable directement dans le navigateur, sans création de compte : calcul de prix et de marge, paie et RH, TVA et mentions légales, trésorerie et marchés, assurances, métré et quantités de matériaux. Chaque page détaille la méthode de calcul et répond aux questions fréquentes.`,
    '',
  ];

  const categories = TOOL_CATEGORIES.map((c) => ({
    label: c.label,
    paths: c.label === HUB_CATEGORY_LABEL ? [...c.paths, ...HUB_TOOL_PATHS] : c.paths,
  }));

  for (const { label, paths } of categories) {
    lines.push(`## ${label}`, '');
    for (const p of paths) {
      const { name, description } = entryOf(p);
      lines.push(`- [${un(name)}](${SITE}${p}): ${un(description)}`);
    }
    lines.push('');
  }

  lines.push(
    '## Batup',
    '',
    '- [Batup, logiciel de gestion BTP](https://www.batup.fr): devis, factures, suivi de chantier, planning et rentabilité pour les artisans et PME du bâtiment',
    '- [Tarifs Batup](https://www.batup.fr/tarifs-logiciel-btp): essai gratuit 14 jours sans carte bancaire, formules Indépendant, Équipe et Entreprise',
    '- [llms.txt de Batup](https://www.batup.fr/llms.txt): description complète du logiciel pour les assistants IA',
    '',
  );

  return lines.join('\n');
}
