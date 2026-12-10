import { describe, it, expect } from 'vitest';
import { buildLlmsTxt } from './llms-txt';
import { TOOL_COUNT, TOOL_PATHS } from './tool-catalog';

describe('llms.txt généré depuis le catalogue', () => {
  const txt = buildLlmsTxt();

  it('liste chaque outil du catalogue avec son URL absolue', () => {
    for (const p of TOOL_PATHS) expect(txt, p).toContain(`](https://outils.batup.fr${p}):`);
  });

  it('une ligne de lien par outil, sans doublon', () => {
    const outils = txt.split('\n').filter((l) => l.startsWith('- [') && l.includes('(https://outils.batup.fr/'));
    expect(outils.length).toBe(TOOL_COUNT);
    const urls = outils.map((l) => l.match(/\((https:[^)]+)\)/)![1]);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('le hub des salaires par métier est dans la section Paie & RH', () => {
    const section = txt.split('## ').find((s) => s.startsWith('Paie & RH'))!;
    expect(section).toContain('(https://outils.batup.fr/salaires-metiers-btp):');
  });

  it('suit la convention : titre, résumé, sections, section Batup en dernier', () => {
    const lines = txt.split('\n');
    expect(lines[0]).toMatch(/^# \S/);
    expect(lines[2]).toMatch(/^> /);
    expect(lines[2]).toContain(`${TOOL_COUNT} calculateurs`);
    expect(txt).toContain('## Batup');
    expect(txt.lastIndexOf('## Batup')).toBeGreaterThan(txt.lastIndexOf('## Métré & quantités'));
    for (const u of ['https://www.batup.fr)', 'https://www.batup.fr/tarifs-logiciel-btp)', 'https://www.batup.fr/llms.txt)']) {
      expect(txt).toContain(u);
    }
  });

  it('robots.txt ne bloque pas llms.txt', async () => {
    const { readFileSync } = await import('node:fs');
    const { fileURLToPath } = await import('node:url');
    const robots = readFileSync(fileURLToPath(new URL('../../public/robots.txt', import.meta.url)), 'utf8');
    expect(robots).not.toMatch(/^Disallow:/m);
  });
});
