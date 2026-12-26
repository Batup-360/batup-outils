/**
 * Intégration publique d'un calculateur sur un site tiers (blog, association,
 * fédération, formateur).
 *
 * Le site tiers colle un <iframe> qui charge le shell /embed/<slug>?site=1 :
 * le calculateur s'affiche sans email, sans « Utiliser dans le devis » (réservé
 * à l'app Batup) et avec une mention discrète vers la page de l'outil.
 *
 * Sous l'iframe, le code fourni ajoute une ligne de crédit avec un lien texte
 * vers la page de l'outil sur outils.batup.fr. Règle Google sur les liens de
 * widgets : ancre au NOM DE LA MARQUE (« Batup »), jamais un mot-clé, lien
 * visible, que le site hôte reste libre de retirer.
 */
export const WIDGET_ORIGIN = 'https://outils.batup.fr';

/** Paramètre d'URL qui passe le shell /embed en mode « site tiers ». */
export const WIDGET_PARAM = 'site';

/** Vrai quand la page /embed est chargée par un site tiers (`?site=1`). */
export function isWidgetSearch(search: string): boolean {
  return new URLSearchParams(search).get(WIDGET_PARAM) === '1';
}

/** Hauteur par défaut de l'iframe : la plupart des calculateurs tiennent dedans, le reste défile. */
export const WIDGET_HEIGHT = 760;

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Code HTML à coller sur le site tiers. */
export function widgetSnippet(slug: string, titre: string, origin: string = WIDGET_ORIGIN): string {
  const t = escapeHtml(titre);
  const src = `${origin}/embed/${slug}?${WIDGET_PARAM}=1`;
  const page = `${origin}/${slug}`;
  return [
    `<iframe src="${src}" title="${t}" width="100%" height="${WIDGET_HEIGHT}" style="border:0;max-width:760px" loading="lazy"></iframe>`,
    `<p style="font-size:13px;margin:4px 0 0">${t} gratuit par <a href="${page}">Batup</a></p>`,
  ].join('\n');
}
