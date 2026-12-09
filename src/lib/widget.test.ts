import { describe, expect, it } from 'vitest';
import { isWidgetSearch, widgetSnippet } from './widget';

describe('widget', () => {
  it('détecte le mode site tiers', () => {
    expect(isWidgetSearch('?site=1')).toBe(true);
    expect(isWidgetSearch('?surface=34&site=1')).toBe(true);
    expect(isWidgetSearch('')).toBe(false);
    expect(isWidgetSearch('?site=0')).toBe(false);
  });

  it('produit une iframe et un lien de marque vers la page de l’outil', () => {
    const code = widgetSnippet('calculateur-penalites-de-retard', 'Calculateur de pénalités de retard');
    expect(code).toContain('src="https://outils.batup.fr/embed/calculateur-penalites-de-retard?site=1"');
    expect(code).toContain('<a href="https://outils.batup.fr/calculateur-penalites-de-retard">Batup</a>');
    expect(code).not.toContain('<script');
  });

  it('échappe le titre', () => {
    expect(widgetSnippet('x', 'A "B" <C>')).toContain('title="A &quot;B&quot; &lt;C&gt;"');
  });
});
