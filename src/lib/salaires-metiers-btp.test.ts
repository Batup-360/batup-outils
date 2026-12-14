import { describe, expect, it } from 'vitest';
import { METIERS, metierSeoDescription, metierSeoTitle } from './salaires-metiers-btp';

describe('SEO des pages salaire par métier', () => {
  it.each(METIERS.map((m) => [m.slug, m] as const))('%s : title ≤ 60 car., description 140-160 car.', (_slug, m) => {
    const title = metierSeoTitle(m);
    const description = metierSeoDescription(m);
    expect(title.startsWith(`Salaire ${m.label.toLowerCase()} 2026`)).toBe(true);
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description.length).toBeGreaterThanOrEqual(140);
    expect(description.length).toBeLessThanOrEqual(160);
  });
});
