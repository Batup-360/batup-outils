import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { TOOL_COUNT, TOOL_PATHS, HOME_TITLE, HOME_DESCRIPTION } from './tool-catalog';

const src = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');

describe('nombre d’outils : une seule source (tool-catalog)', () => {
  it('la grille de l’accueil liste exactement les outils du catalogue', () => {
    const home = src('../pages/home.tsx');
    const bloc = home.slice(home.indexOf('const TOOLS: Tool[] = ['), home.indexOf('const FICHES: Tool[] = ['));
    const hrefs = [...bloc.matchAll(/href: '([^']+)'/g)].map((m) => m[1]);
    expect(hrefs.length).toBe(TOOL_COUNT);
    expect([...hrefs].sort()).toEqual([...TOOL_PATHS].sort());
  });

  it('aucun chemin en double', () => {
    expect(new Set(TOOL_PATHS).size).toBe(TOOL_PATHS.length);
  });

  it('titre et description de l’accueil portent le nombre réel', () => {
    expect(HOME_TITLE).toContain(`${TOOL_COUNT} calculateurs`);
    expect(HOME_DESCRIPTION.startsWith(`${TOOL_COUNT} calculateurs`)).toBe(true);
  });

  it('aucun nombre d’outils écrit en dur dans l’accueil, le menu, le pied de page ou le prérendu', () => {
    const fichiers = ['../pages/home.tsx', '../components/PublicNav.tsx', '../components/PublicFooter.tsx', '../../scripts/prerender.ts'];
    for (const f of fichiers) expect(src(f), f).not.toMatch(/\b\d+ (outils|calculateurs)\b/i);
  });
});
