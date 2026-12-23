/**
 * Build-time prerender for the batup-outils SPA.
 *
 * Runs AFTER `vite build` (see package.json `build` script). For each route in
 * the SEO manifest it rewrites `dist/index.html` into a per-route static file
 * with full <head> SEO (title, description, canonical, OG, Twitter, JSON-LD)
 * plus a visible pre-hydration HTML block inside #root so search engines and AI
 * crawlers get the real text content without executing JS.
 *
 * React mounts with `createRoot().render()` (NOT hydrateRoot — see src/main.tsx),
 * so this static markup is simply replaced on mount: no hydration mismatch. While
 * the route's lazy chunk loads, the Suspense fallback re-displays this same markup
 * (src/lib/page-prerendue.ts) instead of a full-screen spinner. Each page also gets
 * `<link rel="modulepreload">` for its route chunk + static imports (from the Vite
 * manifest), so the page code downloads in parallel with the entry bundle.
 *
 * Node built-ins only; ESM (package is `type: module`).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BLOG_LINKS,
  RELATED_TOOLS,
  SEO_ROUTES,
  SEO_ROUTE_BY_PATH,
  TOOL_CATEGORIES,
  type SeoRoute,
} from '../src/seo-manifest';
import { HOME_DESCRIPTION, HOME_TITLE } from '../src/lib/tool-catalog';
import { buildLlmsTxt } from '../src/lib/llms-txt';
import { REGIONS, CADRES_NATIONAL, minimumApplicable, getRegion, type Region, type CategorieGrille } from '../src/lib/grille-salaires-btp';
import { grilleSalairesCopy } from '../src/content/grille-salaires-copy';
import { grilleSalairesFAQ } from '../src/content/grille-salaires-faq';

import { METIERS, METIER_SOURCE, metierAtomicFaq, metierSeoDescription, metierSeoTitle } from '../src/lib/salaires-metiers-btp';
import { salairesMetiersCopy } from '../src/content/salaires-metiers-copy';
import { salairesMetiersFAQ } from '../src/content/salaires-metiers-faq';

/** Hub + pages programmatiques « salaire <métier> » : une par métier. */
const METIER_ROUTES: SeoRoute[] = [
  {
    path: salairesMetiersCopy.hub.canonicalPath,
    title: salairesMetiersCopy.hub.seoTitle,
    description: salairesMetiersCopy.hub.seoDescription,
    webApplicationName: 'Salaires par métier du BTP',
    webApplicationDescription: salairesMetiersCopy.hub.seoDescription,
    breadcrumbName: 'Salaires par métier BTP',
    h1: salairesMetiersCopy.hub.h1,
    lede: salairesMetiersCopy.hub.lede,
    methodology: salairesMetiersCopy.methodology,
    faq: salairesMetiersFAQ,
  },
  ...METIERS.map((m) => {
    const lbl = m.label.toLowerCase();
    return {
      path: `/salaire-${m.slug}`,
      title: metierSeoTitle(m),
      description: metierSeoDescription(m),
      webApplicationName: `Salaire ${lbl} 2026`,
      webApplicationDescription: `Salaire ${m.article} ${lbl} dans le bâtiment en 2026.`,
      breadcrumbName: `Salaire ${m.label}`,
      h1: `Salaire ${lbl} en 2026`,
      lede: `${m.article.charAt(0).toUpperCase() + m.article.slice(1)} ${lbl} débutant gagne environ ${m.debutantNet} € net/mois (~${Math.round(m.debutantNet / 0.78)} € brut), classé ${m.niveauConventionnel}. Combien gagne ${m.article} ${lbl} en 2026 : salaire net, brut estimé et minimum conventionnel du bâtiment.`,
      methodology: salairesMetiersCopy.methodology,
      faq: [metierAtomicFaq(m), ...salairesMetiersFAQ],
    };
  }),
];

/** Tableau HTML statique d'une grille (crawlable + citable par les moteurs IA). */
function grilleTable(title: string, grille: CategorieGrille): string {
  const hasCoeff = grille.lignes.some((l) => l.coefficient);
  const rows = grille.lignes
    .map((l) => {
      const m = minimumApplicable(grille, l);
      return `<tr><td>${escapeHtml(l.label)}</td>${hasCoeff ? `<td>${l.coefficient ?? '—'}</td>` : ''}<td>${Math.round(m.montant)} €${m.smicApplique ? ' (SMIC)' : ''}</td></tr>`;
    })
    .join('');
  return `<h3>${escapeHtml(title)}</h3><p>En vigueur au ${escapeHtml(grille.dateEffet)} — ${escapeHtml(grille.accord)}. Base ${escapeHtml(grille.baseLabel)}.</p><table><thead><tr><th>Poste</th>${hasCoeff ? '<th>Coefficient</th>' : ''}<th>Minimum brut mensuel</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function grilleTablesHtml(region: Region): string {
  const parts: string[] = [];
  if (region.ouvriers) parts.push(grilleTable(`Ouvriers du bâtiment — ${region.label}`, region.ouvriers));
  if (region.etam) parts.push(grilleTable(`ETAM du bâtiment — ${region.label}`, region.etam));
  parts.push(grilleTable('Cadres du bâtiment — grille nationale', CADRES_NATIONAL));
  return `<section>${parts.join('')}</section>`;
}

/** Liens internes crawlables (rendus en statique, pas seulement en JS). */
function regionLinksHtml(): string {
  const links = REGIONS.map(
    (r) => `<a href="/grille-salaires-minima-batiment/${r.key}">Grille salaires BTP ${escapeHtml(r.label)}</a>`,
  ).join(' · ');
  return `<nav aria-label="Grille des salaires BTP par région"><a href="/grille-salaires-minima-batiment">Grille nationale</a> · ${links} · <a href="/salaires-metiers-btp">Salaires par métier</a></nav>`;
}

function metierLinksHtml(): string {
  const links = METIERS.map(
    (m) => `<a href="/salaire-${m.slug}">Salaire ${escapeHtml(m.label.toLowerCase())}</a>`,
  ).join(' · ');
  return `<nav aria-label="Salaires par métier du BTP">${links} · <a href="/grille-salaires-minima-batiment">Grille des salaires BTP</a></nav>`;
}

/** Bas de fiche métier : source, métiers de la même famille, liens utiles (comme la page React). */
function metierAlsoHtml(slug: string): string {
  const m = METIERS.find((x) => x.slug === slug)!;
  const famille = METIERS.filter((x) => x.slug !== slug && x.famille === m.famille)
    .map((x) => `<li><a href="/salaire-${x.slug}">Salaire ${escapeHtml(x.label.toLowerCase())}</a></li>`)
    .join('');
  return (
    `<p>${escapeHtml(m.label)} — ${escapeHtml(m.famille)}. ${escapeHtml(m.facteurs)} Source : <a href="${METIER_SOURCE.url}" rel="noopener">${escapeHtml(METIER_SOURCE.label)}</a>.</p>` +
    `<section><h2>Autres métiers : ${escapeHtml(m.famille.toLowerCase())}</h2><ul>${famille}</ul></section>` +
    '<nav aria-label="Voir aussi"><a href="/salaires-metiers-btp">Tous les salaires par métier</a> · <a href="/grille-salaires-minima-batiment">Grille des salaires BTP</a> · <a href="/calculateur-cout-salarie-btp">Coût salarié employeur</a></nav>'
  );
}

/** Pages programmatiques « grille salaires × région » : une par région. */
const GRILLE_REGION_ROUTES: SeoRoute[] = REGIONS.map((r) => ({
  path: `/grille-salaires-minima-batiment/${r.key}`,
  title: `Grille des salaires BTP ${r.label} 2026 | Batup`,
  description: `Grille des salaires BTP en ${r.label} 2026 : minima conventionnels du bâtiment (ouvriers, ETAM, cadres) par niveau et coefficient. Daté et sourcé, gratuit.`,
  webApplicationName: grilleSalairesCopy.webApplication.name,
  webApplicationDescription: grilleSalairesCopy.webApplication.description,
  breadcrumbName: `Grille salaires BTP ${r.label}`,
  h1: `Grille des salaires BTP en ${r.label} 2026`,
  lede: `Salaires minima conventionnels des ouvriers, ETAM et cadres du bâtiment en ${r.label}. Choisissez la catégorie et le poste pour obtenir le minimum brut mensuel, annuel et le taux horaire. Grille datée et sourcée, gratuit.`,
  methodology: grilleSalairesCopy.methodology,
  faq: grilleSalairesFAQ,
}));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://outils.batup.fr';

/**
 * Date (AAAA-MM-JJ) du dernier commit qui modifie le contenu d'une page, pour
 * <lastmod>. Le gabarit (ce script) est exclu : Google demande un lastmod qui
 * suit les changements de contenu. Historique introuvable → pas de lastmod
 * plutôt qu'une date fausse.
 */
const GIT_HISTORY_OK = (() => {
  const git = (args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: 'pipe' }).trim();
  try {
    // Cloudflare Pages clone le dépôt en superficiel : on récupère l'historique.
    if (git(['rev-parse', '--is-shallow-repository']) === 'true') git(['fetch', '--unshallow', '--quiet']);
    return git(['rev-parse', '--is-shallow-repository']) === 'false';
  } catch {
    return false;
  }
})();
if (!GIT_HISTORY_OK) console.warn('[prerender] historique git indisponible : sitemap sans lastmod');

function lastmodOf(files: string[]): string | undefined {
  if (!GIT_HISTORY_OK) return undefined;
  const date = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { cwd: ROOT, encoding: 'utf8' }).trim();
  return date || undefined;
}

/** Fichiers copy + FAQ d'un outil, retrouvés par leur canonicalPath. */
const CONTENT_DIR = path.join(ROOT, 'src/content');
const COPY_FILE_BY_PATH = new Map(
  fs
    .readdirSync(CONTENT_DIR)
    .filter((f) => f.endsWith('-copy.ts'))
    .flatMap((f) => {
      const m = fs.readFileSync(path.join(CONTENT_DIR, f), 'utf8').match(/canonicalPath: '([^']+)'/);
      return m ? [[m[1], f] as const] : [];
    }),
);

function contentFilesOf(routePath: string): string[] {
  const copy = COPY_FILE_BY_PATH.get(routePath);
  if (!copy) throw new Error(`[prerender] pas de fichier copy pour ${routePath}`);
  return [`src/content/${copy}`, `src/content/${copy.replace(/-copy\.ts$/, '-faq.ts')}`];
}
const OG_IMAGE = SITE + '/assets/logo-batup-marketing.png';

// Home page SEO — mirrors the <SEOHead> values in src/pages/home.tsx.
const HOME = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  h1: 'Outils BTP gratuits',
  lede: "Pricing, paie, fiscalité, trésorerie, assurances, métré : tous les calculs critiques d'une entreprise BTP, un outil dédié pour chacun. Sans inscription, sans installation.",
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Replace the <title> contents in the template. */
function setTitle(html: string, title: string): string {
  return html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
}

/** Insert markup immediately before </head>. */
function injectHead(html: string, head: string): string {
  return html.replace('</head>', `${head}\n  </head>`);
}

/** Insert markup between <div id="root"> and its closing tag. */
function injectRoot(html: string, body: string): string {
  return html.replace(
    /<div id="root">\s*<\/div>/,
    `<div id="root">${body}</div>`
  );
}

/**
 * Strip the template's default per-route-overridable meta so each prerendered
 * page ends up with exactly ONE description / og:* / twitter:* of each kind.
 * Keeps static brand tags (og:site_name, charset, viewport, icon, theme-color).
 */
function stripTemplateMeta(html: string): string {
  const patterns: RegExp[] = [
    /\s*<meta\s+name="description"[\s\S]*?>/gi,
    /\s*<meta\s+property="og:type"[^>]*>/gi,
    /\s*<meta\s+property="og:locale"[^>]*>/gi,
    /\s*<meta\s+property="og:title"[\s\S]*?>/gi,
    /\s*<meta\s+property="og:description"[\s\S]*?>/gi,
    /\s*<meta\s+property="og:image"[^>]*>/gi,
    /\s*<meta\s+name="twitter:card"[^>]*>/gi,
    /\s*<meta\s+name="twitter:image"[^>]*>/gi,
  ];
  return patterns.reduce((acc, re) => acc.replace(re, ''), html);
}

function jsonLdScript(obj: unknown): string {
  // JSON.stringify already escapes the dangerous characters for a <script> JSON
  // context except the closing-tag sequence; guard against `</script>`.
  const json = JSON.stringify(obj).replace(/<\//g, '<\\/');
  return `<script type="application/ld+json">${json}</script>`;
}

function categoryRoutes(paths: string[]): SeoRoute[] {
  return paths.map((p) => {
    const r = SEO_ROUTE_BY_PATH[p];
    if (!r) throw new Error(`[prerender] TOOL_CATEGORIES : route inconnue ${p}`);
    return r;
  });
}

const SALAIRES_HUBS_HTML =
  '<li><a href="/salaires-metiers-btp">Salaires par métier du BTP</a></li><li><a href="/grille-salaires-minima-batiment">Grille des salaires minima du bâtiment</a></li>';

/** Hub de liens internes rendu sur chaque page : un lien par outil, groupé par thème. */
function navHub(): string {
  const groups = TOOL_CATEGORIES.map((c) => {
    const links = categoryRoutes(c.paths)
      .map((r) => `<li><a href="${r.path}">${escapeHtml(r.breadcrumbName)}</a></li>`)
      .join('');
    return `<h3>${escapeHtml(c.label)}</h3><ul>${links}</ul>`;
  }).join('');
  return `<nav aria-label="Tous les outils BTP"><h2>Tous les outils BTP gratuits</h2>${groups}<h3>Salaires du BTP</h3><ul>${SALAIRES_HUBS_HTML}</ul></nav>`;
}

/** Accueil : chaque outil avec son lien et sa description, par thème. */
function homeCatalogHtml(): string {
  const sections = TOOL_CATEGORIES.map((c) => {
    const items = categoryRoutes(c.paths)
      .map(
        (r) =>
          `<li><a href="${r.path}">${escapeHtml(r.breadcrumbName)}</a> : ${escapeHtml(r.description)}</li>`
      )
      .join('');
    return `<section><h2>${escapeHtml(c.label)}</h2><ul>${items}</ul></section>`;
  }).join('');
  return `${sections}<section><h2>Salaires du BTP</h2><ul>${SALAIRES_HUBS_HTML}</ul></section>`;
}

/** Outils proches (même carte que le bloc React « Outils BTP complémentaires »). */
function relatedHtml(routePath: string): string {
  const related = (RELATED_TOOLS[routePath] ?? [])
    .map((p) => SEO_ROUTE_BY_PATH[p])
    .filter(Boolean)
    .map((r) => `<li><a href="${r.path}">${escapeHtml(r.breadcrumbName)}</a> : ${escapeHtml(r.description)}</li>`)
    .join('');
  return related ? `<section><h2>Outils BTP complémentaires</h2><ul>${related}</ul></section>` : '';
}

/** Articles de www.batup.fr liés à l'outil. */
function blogHtml(routePath: string): string {
  const links = (BLOG_LINKS[routePath] ?? [])
    .map((b) => `<li><a href="${b.href}">${escapeHtml(b.label)}</a></li>`)
    .join('');
  return links ? `<section><h2>Pour aller plus loin</h2><ul>${links}</ul></section>` : '';
}

const WWW_FOOTER_HTML =
  '<footer><p>Outils proposés par <a href="https://www.batup.fr/">Batup, logiciel de gestion pour artisans, TPE et PME du bâtiment</a>. <a href="https://www.batup.fr/blog">Blog Batup</a>.</p></footer>';

/**
 * Pages en série (régions, métiers) : hors de l'index Google tant que leurs textes se ressemblent trop.
 * Google seulement (balise `googlebot`) : les autres moteurs continuent de les indexer. Elles restent
 * dans le sitemap pour que Google les relise et voie la balise. À retirer une fois les pages enrichies.
 */
const NOINDEX_GOOGLE = '    <meta name="googlebot" content="noindex, follow">';

function headMeta(opts: {
  title: string;
  description: string;
  url: string;
}): string {
  const { title, description, url } = opts;
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  return [
    `<meta name="description" content="${d}">`,
    `<link rel="canonical" href="${url}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${d}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${OG_IMAGE}">`,
    `<meta property="og:locale" content="fr_FR">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${t}">`,
    `<meta name="twitter:description" content="${d}">`,
    `<meta name="twitter:image" content="${OG_IMAGE}">`,
  ]
    .map((line) => `    ${line}`)
    .join('\n');
}

function routeJsonLd(route: SeoRoute, url: string): string {
  const webApplication = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: route.webApplicationName,
    description: route.webApplicationDescription,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url,
    inLanguage: 'fr-FR',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
  };
  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: route.faq.map((q) => ({
      '@type': 'Question',
      name: q.question,
      acceptedAnswer: { '@type': 'Answer', text: q.answer },
    })),
  };
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: route.breadcrumbName, item: url },
    ],
  };
  return [jsonLdScript(webApplication), jsonLdScript(faqPage), jsonLdScript(breadcrumb)]
    .map((line) => `    ${line}`)
    .join('\n');
}

function routeBodyContent(route: SeoRoute): string {
  const parts: string[] = [];
  parts.push(`<h1>${escapeHtml(route.h1)}</h1>`);
  parts.push(`<p>${escapeHtml(route.lede)}</p>`);

  parts.push(`<h2>${escapeHtml(route.methodology.title)}</h2>`);
  if (route.methodology.intro) {
    parts.push(`<p>${escapeHtml(route.methodology.intro)}</p>`);
  }
  for (const block of route.methodology.blocks) {
    parts.push(`<h3>${escapeHtml(block.heading)}</h3><p>${escapeHtml(block.body)}</p>`);
  }

  const faq = route.faq
    .map(
      (q) =>
        `<details><summary>${escapeHtml(q.question)}</summary><p>${escapeHtml(
          q.answer
        )}</p></details>`
    )
    .join('');
  parts.push(`<section><h2>Questions fréquentes</h2>${faq}</section>`);

  parts.push(relatedHtml(route.path));
  parts.push(blogHtml(route.path));
  parts.push(navHub());
  return parts.join('');
}

/**
 * Préchargement du code de chaque page. Le HTML prérendu n'est pas un rendu React
 * (pas d'hydratation possible) : la page n'est interactive qu'une fois son chunk
 * `React.lazy` chargé. Sans indication, le navigateur ne le découvre qu'après avoir
 * exécuté le bundle d'entrée (chaîne HTML → index.js → chunk de page → imports).
 * On injecte donc `<link rel="modulepreload">` pour le chunk de la route et ses
 * imports statiques, d'après le manifest Vite et les routes de src/App.tsx.
 */
const VITE_MANIFEST = path.join(DIST, '.vite', 'manifest.json');
type ManifestChunk = { file: string; imports?: string[]; isEntry?: boolean };

const PAGE_BY_ROUTE: Map<string, string> = (() => {
  const app = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  const pageOf = new Map<string, string>();
  for (const m of app.matchAll(/const (\w+) = lazy\(\s*\(\) => import\('\.\/pages\/([^']+)'\)\s*\)/g)) {
    pageOf.set(m[1], `src/pages/${m[2]}.tsx`);
  }
  const routes = new Map<string, string>();
  for (const m of app.matchAll(/<Route\s+path="([^"]+)"\s+component=\{(\w+)\}/g)) {
    const page = pageOf.get(m[2]);
    if (page) routes.set(m[1], page);
  }
  // Routes /salaire-<métier> déclarées en render-prop (voir App.tsx).
  if (pageOf.has('SalaireMetier')) routes.set('/salaire-:metier', pageOf.get('SalaireMetier')!);
  return routes;
})();

function pageFileFor(routePath: string): string | undefined {
  if (PAGE_BY_ROUTE.has(routePath)) return PAGE_BY_ROUTE.get(routePath);
  if (routePath.startsWith('/embed/')) return PAGE_BY_ROUTE.get('/embed/:slug');
  if (routePath.startsWith('/grille-salaires-minima-batiment/')) {
    return PAGE_BY_ROUTE.get('/grille-salaires-minima-batiment/:region');
  }
  if (routePath.startsWith('/salaire-')) return PAGE_BY_ROUTE.get('/salaire-:metier');
  return undefined;
}

let manifestCache: Record<string, ManifestChunk> | undefined;

function modulePreloads(routePath: string): string {
  const manifest = (manifestCache ??= JSON.parse(fs.readFileSync(VITE_MANIFEST, 'utf8')) as Record<string, ManifestChunk>);
  const page = pageFileFor(routePath);
  if (!page || !manifest[page]) {
    console.warn(`[prerender] pas de chunk trouvé pour ${routePath} : aucun modulepreload`);
    return '';
  }
  const files = new Set<string>();
  const visit = (key: string) => {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry || files.has(chunk.file)) return; // l'entrée est déjà dans le HTML
    files.add(chunk.file);
    chunk.imports?.forEach(visit);
  };
  visit(page);
  return [...files].map((f) => `    <link rel="modulepreload" crossorigin href="/${f}">`).join('\n');
}

function writePage(relPath: string, html: string): void {
  // Home → dist/index.html (served at "/").
  // Tool route '/foo' → dist/foo.html, which Cloudflare Pages serves at the
  // clean no-slash URL "/foo" with a 200 (matching our canonical + sitemap +
  // internal links). Writing dist/foo/index.html instead would make Pages
  // 308-redirect "/foo" → "/foo/", creating a canonical/served-URL mismatch.
  const preloads = modulePreloads(relPath);
  if (preloads) html = injectHead(html, preloads);
  if (relPath === '/') {
    fs.writeFileSync(path.join(DIST, 'index.html'), html, 'utf8');
    return;
  }
  const file = path.join(DIST, `${relPath.replace(/^\//, '')}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html, 'utf8');
}

function main(): void {
  const templatePath = path.join(DIST, 'index.html');
  if (!fs.existsSync(templatePath)) {
    throw new Error(`Template not found: ${templatePath} — run "vite build" first.`);
  }
  const template = stripTemplateMeta(fs.readFileSync(templatePath, 'utf8'));

  let count = 0;

  // Per-tool routes.
  for (const route of SEO_ROUTES) {
    const url = SITE + route.path;
    let html = setTitle(template, route.title);
    html = injectHead(html, headMeta({ title: route.title, description: route.description, url }));
    html = injectHead(html, routeJsonLd(route, url));
    // La page grille de base affiche la grille par défaut (Île-de-France) en
    // HTML statique — sinon les tableaux ne seraient rendus qu'en JS.
    const body =
      route.path === '/grille-salaires-minima-batiment'
        ? routeBodyContent(route) + grilleTablesHtml(getRegion(undefined)) + regionLinksHtml()
        : routeBodyContent(route);
    html = injectRoot(html, body + WWW_FOOTER_HTML);
    writePage(route.path, html);
    count++;
  }

  // Bare embed shells (interactive, no SEO) for iframe use inside the Batup app.
  // Served at /embed/<slug> with a 200; the SPA boots and renders the calculator
  // alone (no nav/hero/footer) via the /embed/:slug route.
  for (const route of SEO_ROUTES) {
    const slug = route.path.replace(/^\//, '');
    let html = setTitle(template, 'Batup — outil intégré');
    html = injectHead(html, '    <meta name="robots" content="noindex, nofollow">');
    writePage(`/embed/${slug}`, html);
    count++;
  }

  // Pages programmatiques « grille salaires × région ».
  let regionCount = 0;
  GRILLE_REGION_ROUTES.forEach((route, i) => {
    const url = SITE + route.path;
    let html = setTitle(template, route.title);
    html = injectHead(html, headMeta({ title: route.title, description: route.description, url }));
    html = injectHead(html, routeJsonLd(route, url));
    html = injectHead(html, NOINDEX_GOOGLE);
    html = injectRoot(
      html,
      routeBodyContent(route) + grilleTablesHtml(REGIONS[i]) + regionLinksHtml() + WWW_FOOTER_HTML
    );
    writePage(route.path, html);
    regionCount++;
  });

  // Pages programmatiques « salaire <métier> » + hub.
  for (const route of METIER_ROUTES) {
    const url = SITE + route.path;
    let html = setTitle(template, route.title);
    html = injectHead(html, headMeta({ title: route.title, description: route.description, url }));
    html = injectHead(html, routeJsonLd(route, url));
    if (route.path !== salairesMetiersCopy.hub.canonicalPath) html = injectHead(html, NOINDEX_GOOGLE);
    const metierBody =
      route.path === salairesMetiersCopy.hub.canonicalPath
        ? routeBodyContent(route) + metierLinksHtml()
        : routeBodyContent(route) + metierAlsoHtml(route.path.replace(/^\/salaire-/, ''));
    html = injectRoot(html, metierBody + WWW_FOOTER_HTML);
    writePage(route.path, html);
    regionCount++;
  }

  // Home page (dist/index.html) — regenerated last so it overwrites the template.
  {
    const url = SITE + '/';
    let html = setTitle(template, HOME.title);
    html = injectHead(html, headMeta({ title: HOME.title, description: HOME.description, url }));
    const body = `<h1>${escapeHtml(HOME.h1)}</h1><p>${escapeHtml(HOME.lede)}</p>${homeCatalogHtml()}${WWW_FOOTER_HTML}`;
    html = injectRoot(html, body);
    writePage('/', html);
    count++;
  }

  // 404 fallback (dist/404.html). Cloudflare Pages serves this for any path
  // that doesn't match a prerendered file — the SPA boots with an empty #root
  // and wouter renders <NotFound>. This REPLACES the old `_redirects`
  // `/* /index.html 200` catch-all, which incorrectly overrode every
  // per-route prerendered file with the generic root shell.
  {
    let html = setTitle(
      template,
      'Page introuvable — Outils BTP gratuits | Batup'
    );
    html = injectHead(
      html,
      headMeta({
        title: 'Page introuvable | Batup',
        description: 'Cette page n’existe pas. Découvrez les outils BTP gratuits de Batup.',
        url: SITE + '/404',
      })
    );
    html = injectRoot(html, `<h1>Page introuvable</h1>${navHub()}`);
    fs.writeFileSync(path.join(DIST, '404.html'), html, 'utf8');
  }

  // Sitemap généré depuis les routes (source unique = les tableaux de données ;
  // ajouter un outil/métier/région met le sitemap à jour automatiquement).
  // Google ignore changefreq et priority ; seul un lastmod exact est utilisé.
  const sitemapUrls = [
    { loc: '/', lastmod: lastmodOf(['src/pages/home.tsx']) },
    ...SEO_ROUTES.map((r) => ({ loc: r.path, lastmod: lastmodOf(contentFilesOf(r.path)) })),
    ...METIER_ROUTES.map((r) => ({
      loc: r.path,
      lastmod: lastmodOf(['src/lib/salaires-metiers-btp.ts', 'src/content/salaires-metiers-copy.ts', 'src/content/salaires-metiers-faq.ts']),
    })),
    ...GRILLE_REGION_ROUTES.map((r) => ({
      loc: r.path,
      lastmod: lastmodOf(['src/lib/grille-salaires-btp.ts', 'src/content/grille-salaires-copy.ts', 'src/content/grille-salaires-faq.ts']),
    })),
  ];
  const sitemap =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemapUrls
      .map(
        (u) =>
          `  <url><loc>${SITE}${u.loc === '/' ? '/' : u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`,
      )
      .join('\n') +
    '\n</urlset>\n';
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap, 'utf8');

  // llms.txt généré depuis le catalogue (src/lib/tool-catalog.ts) : le nombre d'outils reste synchronisé.
  fs.writeFileSync(path.join(DIST, 'llms.txt'), buildLlmsTxt(), 'utf8');

  // Le manifest Vite ne sert qu'au build : on ne le publie pas.
  fs.rmSync(path.join(DIST, '.vite'), { recursive: true, force: true });

  console.log(
    `[prerender] wrote ${count} static pages (${SEO_ROUTES.length} tools + 1 home) + ${regionCount} programmatic pages (régions + métiers) + 404.html + llms.txt + sitemap.xml (${sitemapUrls.length} URLs)`
  );
}

main();
