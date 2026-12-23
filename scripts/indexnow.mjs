#!/usr/bin/env node
/**
 * Signale à IndexNow (Bing, Yandex…) les pages de outils.batup.fr modifiées
 * récemment. Google n'utilise pas IndexNow.
 *
 * Source : le sitemap en ligne et son <lastmod> (calculé par prerender.ts).
 * La clé n'est pas un secret : IndexNow la vérifie en lisant
 * https://outils.batup.fr/<clé>.txt (fichier dans public/). Même clé que www.batup.fr.
 *
 *   node scripts/indexnow.mjs             pages modifiées depuis 36 h
 *   node scripts/indexnow.mjs --all       toutes les pages du sitemap
 *   node scripts/indexnow.mjs --dry-run   affiche sans envoyer
 */
const HOST = 'outils.batup.fr';
const KEY = 'ff3ce8309eb2341b58272593cb36f1ca';
const HOURS = 36;

const all = process.argv.includes('--all');
const dryRun = process.argv.includes('--dry-run');

const sitemap = await fetch(`https://${HOST}/sitemap.xml`);
if (!sitemap.ok) throw new Error(`sitemap.xml : HTTP ${sitemap.status}`);
const entries = [...(await sitemap.text()).matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)];
if (entries.length === 0) throw new Error('Aucune URL lue dans le sitemap.');

const since = Date.now() - HOURS * 3600 * 1000;
const urls = entries.filter(([, , lastmod]) => all || Date.parse(lastmod) >= since).map(([, loc]) => loc);

console.log(`${entries.length} URL dans le sitemap, ${urls.length} à signaler (${all ? 'toutes' : `modifiées depuis ${HOURS} h`}).`);
urls.forEach((u) => console.log(`  ${u}`));

if (urls.length > 0 && !dryRun) {
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
  });
  console.log(`IndexNow : HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  // 200 = reçu, 202 = reçu, clé en cours de vérification
  if (res.status !== 200 && res.status !== 202) {
    console.log(`::warning::IndexNow a refusé l'envoi (HTTP ${res.status}).`);
    process.exitCode = 1;
  }
}
