import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { APP_BASE } from './urls';
import { captureUtm, parseUtm, readUtm, withUtm } from './utm';

/** sessionStorage simulé. */
function memoryStore() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
}

const CTA = `${APP_BASE}/signup?source=calculateur-taux-horaire&hourly_rate=55.00`;

describe('UTM de l’arrivée vers les boutons d’inscription (#12)', () => {
  it('arrivée avec utm_source et utm_campaign : le CTA les porte, à côté de source', () => {
    const store = memoryStore();
    captureUtm('?utm_source=facebook&utm_campaign=x', store);
    const href = withUtm(`${APP_BASE}/signup?source=calculateur-taux-horaire`, readUtm(store));
    expect(href).toBe(`${APP_BASE}/signup?source=calculateur-taux-horaire&utm_source=facebook&utm_campaign=x`);
  });

  it('sans UTM : le CTA reste identique', () => {
    const store = memoryStore();
    captureUtm('', store);
    expect(withUtm(CTA, readUtm(store))).toBe(CTA);
  });

  it('les UTM sont gardés pendant la visite : une page suivante sans UTM ne les efface pas', () => {
    const store = memoryStore();
    captureUtm('?utm_source=newsletter', store);
    captureUtm('?foo=1', store);
    expect(readUtm(store)).toEqual({ utm_source: 'newsletter' });
  });

  it('ne remplace jamais source ni un paramètre déjà présent', () => {
    const href = withUtm(`${APP_BASE}/signup?source=outil&utm_source=deja`, { utm_source: 'facebook', utm_medium: 'cpc' });
    const p = new URL(href).searchParams;
    expect(p.get('source')).toBe('outil');
    expect(p.get('utm_source')).toBe('deja');
    expect(p.get('utm_medium')).toBe('cpc');
  });

  it('ne touche pas les autres liens', () => {
    expect(withUtm('https://www.batup.fr/demander-une-demo', { utm_source: 'x' })).toBe('https://www.batup.fr/demander-une-demo');
    expect(withUtm(`${APP_BASE}/login`, { utm_source: 'x' })).toBe(`${APP_BASE}/login`);
  });

  it('ignore les paramètres non UTM et borne la longueur', () => {
    const utm = parseUtm(`?utm_source=${'a'.repeat(300)}&gclid=1&utm_term=`);
    expect(Object.keys(utm)).toEqual(['utm_source']);
    expect(utm.utm_source).toHaveLength(100);
  });

  it('écarte toute valeur qui ressemble à un e-mail (« @ » ou « ＠ »)', () => {
    const utm = parseUtm('?utm_source=jean%40exemple.fr&utm_campaign=jean%EF%BC%A0exemple.fr&utm_medium=cpc');
    expect(utm).toEqual({ utm_medium: 'cpc' });
    const store = memoryStore();
    captureUtm('?utm_source=jean@exemple.fr', store);
    expect(withUtm(CTA, readUtm(store))).toBe(CTA);
  });

  it('stockage indisponible : aucune erreur, lien inchangé', () => {
    expect(() => captureUtm('?utm_source=x', null)).not.toThrow();
    expect(withUtm(CTA, readUtm(null))).toBe(CTA);
  });
});

describe('tous les liens d’inscription passent par le helper (#12)', () => {
  const dir = fileURLToPath(new URL('../components/', import.meta.url));
  const files = readdirSync(dir).filter((f) => f.endsWith('.tsx'));
  const src = (f: string) => readFileSync(dir + f, 'utf8');

  it('composants qui affichent le lien : useSignupHref', () => {
    for (const f of ['ToolCta.tsx', 'StickyResultBar.tsx', 'SignupCTABanner.tsx', 'PublicNav.tsx', 'PublicFooter.tsx'])
      expect(src(f), f).toContain('useSignupHref(');
  });

  it('pied de page : aucun lien externe affiché sans passer par useSignupHref', () => {
    expect(src('PublicFooter.tsx')).not.toMatch(/<a\s[^>]*href=\{link\.href\}/);
  });

  it('aucun calculateur n’affiche ctaSignupHref directement dans un <a>', () => {
    for (const f of files) {
      expect(src(f), f).not.toMatch(/<a\s[^>]*href=\{ctaSignupHref\}/);
      expect(src(f), f).not.toMatch(/\n\s*href=\{ctaSignupHref\}/);
    }
  });
});
