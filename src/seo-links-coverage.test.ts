import { describe, it, expect } from 'vitest';
import { SEO_ROUTES, RELATED_TOOLS, BLOG_LINKS } from './seo-manifest';

// Pages hub (pas des calculateurs) : pas de liens croisés attendus.
const HUBS = new Set(['/salaires-metiers-btp']);
const calculateurs = SEO_ROUTES.map((r) => r.path).filter((p) => !HUBS.has(p));

describe('liens croisés des calculateurs (#19)', () => {
  it('couvre bien les calculateurs prérendus', () => {
    expect(calculateurs.length).toBeGreaterThanOrEqual(38);
  });

  it.each(calculateurs)('%s a au moins 2 calculateurs proches existants', (path) => {
    const related = (RELATED_TOOLS[path] ?? []).filter((p) => p !== path);
    expect(related.length).toBeGreaterThanOrEqual(2);
    for (const p of related) expect(calculateurs).toContain(p);
  });

  it.each(calculateurs)('%s a au moins 1 lien vers batup.fr', (path) => {
    const links = BLOG_LINKS[path] ?? [];
    expect(links.length).toBeGreaterThanOrEqual(1);
    for (const l of links) {
      expect(l.href).toMatch(/^https:\/\/www\.batup\.fr\/[a-z0-9/-]+$/);
      expect(l.label.trim()).not.toBe('');
    }
  });
});
