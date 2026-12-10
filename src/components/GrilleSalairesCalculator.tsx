import { useId, useMemo, useState } from 'react';
import { useLocation, Link } from 'wouter';
import { Download } from 'lucide-react';
import { APP_BASE } from '@/lib/urls';
import { Card, CardContent, CardHeader, CardTitle, Label, LiveResult } from './ui';
import { StickyResultBar } from './StickyResultBar';
import { GatedReveal } from './GatedReveal';
import { ToolCta } from './ToolCta';
import { useEmailGate } from '@/lib/email-gate-context';
import { useEmbedded, useEmbedMode } from '@/lib/embed-context';
import {
  REGIONS,
  getRegion,
  categorieGrille,
  minimumApplicable,
  SMIC_MENSUEL_35H,
  SMIC_DATE,
  type CategorieKey,
} from '@/lib/grille-salaires-btp';

const TOOL_SLUG = 'grille-salaires-minima-batiment';
const TOOL_LABEL = 'Grille des salaires minima du bâtiment';
const BASE_PATH = '/grille-salaires-minima-batiment';

const EURO = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const EURO2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtEuro = (n: number) => (Number.isFinite(n) && n > 0 ? `${EURO.format(Math.round(n))} €` : '— €');
const fmtEuro2 = (n: number) => (Number.isFinite(n) && n > 0 ? `${EURO2.format(n)} €` : '— €');

const CATEGORIES: { key: CategorieKey; label: string; hint: string }[] = [
  { key: 'ouvriers', label: 'Ouvriers', hint: 'Niveaux I à IV (coeff. 150 à 270)' },
  { key: 'etam', label: 'ETAM', hint: 'Employés, techniciens, maîtrise (A à H)' },
  { key: 'cadres', label: 'Cadres', hint: 'Grille nationale (coeff. 60 à 162)' },
];

const NET_RATIO: Record<CategorieKey, number> = { ouvriers: 0.78, etam: 0.78, cadres: 0.75 };

// Métiers typiques par catégorie → maillage contextuel grille ↔ pages métier.
const METIERS_PAR_CAT: Record<CategorieKey, { slug: string; label: string }[]> = {
  ouvriers: [
    { slug: 'macon', label: 'maçon' },
    { slug: 'coffreur-bancheur', label: 'coffreur-bancheur' },
    { slug: 'carreleur', label: 'carreleur' },
    { slug: 'plaquiste', label: 'plaquiste' },
    { slug: 'couvreur', label: 'couvreur' },
    { slug: 'charpentier', label: 'charpentier' },
  ],
  etam: [
    { slug: 'chef-de-chantier', label: 'chef de chantier' },
    { slug: 'dessinateur-projeteur', label: 'dessinateur-projeteur' },
    { slug: 'metreur', label: 'métreur' },
    { slug: 'geometre-topographe', label: 'géomètre-topographe' },
  ],
  cadres: [
    { slug: 'conducteur-de-travaux', label: 'conducteur de travaux' },
    { slug: 'ingenieur-genie-civil', label: 'ingénieur génie civil' },
    { slug: 'economiste-de-la-construction', label: 'économiste de la construction' },
    { slug: 'directeur-de-travaux', label: 'directeur de travaux' },
  ],
};

export function GrilleSalairesCalculator({ regionKey }: { regionKey?: string }) {
  const { unlocked } = useEmailGate();
  const uid = useId();
  const siteEmbed = useEmbedMode() === 'site';
  const [, setLocation] = useLocation();
  const [categorie, setCategorie] = useState<CategorieKey>('ouvriers');
  const [ligneIndex, setLigneIndex] = useState(0);
  // En embed, la région reste en état local : changer l'URL sortirait de l'iframe.
  const embedded = useEmbedded();
  const [embedRegionKey, setEmbedRegionKey] = useState(regionKey);

  const region = useMemo(
    () => getRegion(embedded ? embedRegionKey : regionKey),
    [embedded, embedRegionKey, regionKey],
  );
  const grille = categorieGrille(region, categorie);

  const changeCategorie = (key: CategorieKey) => {
    setCategorie(key);
    setLigneIndex(0);
  };

  // Slug de suivi = page réellement consultée (région → email + signup ciblés).
  const toolSlug = regionKey ? `${TOOL_SLUG}/${regionKey}` : TOOL_SLUG;
  const ctaSignupHref = `${APP_BASE}/signup?source=${toolSlug}`;

  const printPdf = () => {
    if (!grille) return;
    const catLabel = CATEGORIES.find((c) => c.key === categorie)!.label;
    const regionLabel = categorie === 'cadres' ? 'France entière' : region.label;
    const hasCoeff = grille.lignes.some((l) => l.coefficient);
    const rows = grille.lignes
      .map((l) => {
        const m = minimumApplicable(grille, l);
        return `<tr><td>${l.label}</td>${hasCoeff ? `<td>${l.coefficient ?? '—'}</td>` : ''}<td style="text-align:right">${fmtEuro(m.montant)}${m.smicApplique ? ' (SMIC)' : ''}</td></tr>`;
      })
      .join('');
    const html =
      `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Grille salaires BTP 2026 — ${catLabel} — ${regionLabel}</title>` +
      `<style>body{font-family:Arial,Helvetica,sans-serif;padding:32px;color:#1a1a2e}h1{font-size:18px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border-bottom:1px solid #e5e7eb;padding:8px 6px;text-align:left;font-size:13px}th:last-child,td:last-child{text-align:right}small{color:#6b7280;line-height:1.5;display:block;margin-top:16px}</style></head>` +
      `<body onload="window.print()">` +
      `<h1>Grille des salaires BTP 2026 — ${catLabel} — ${regionLabel}</h1>` +
      `<small style="margin:0">En vigueur au ${grille.dateEffet} · ${grille.accord}</small>` +
      `<table><thead><tr><th>Poste</th>${hasCoeff ? '<th>Coeff.</th>' : ''}<th>Minimum brut/mois</th></tr></thead><tbody>${rows}</tbody></table>` +
      `<small>Base ${grille.baseLabel}. ${grille.note ?? ''} Source : ${grille.sourceLabel}. Si un minimum conventionnel est inférieur au SMIC, c'est le SMIC qui s'applique. Grille générée sur outils.batup.fr — vérifiez l'accord régional applicable.</small>` +
      `</body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    window.open(url, '_blank');
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };

  return (
    <div className="grid gap-6 pb-20 lg:grid-cols-5 lg:pb-0">
      <div className="space-y-6 lg:col-span-3">
        <Card>
          <CardHeader>
            <CardTitle>Votre catégorie et votre poste</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 sm:grid-cols-3">
              {CATEGORIES.map((c) => {
                const selected = categorie === c.key;
                return (
                  <button
                    key={c.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => changeCategorie(c.key)}
                    className={`rounded-lg border px-4 py-3 text-left text-sm transition-colors ${
                      selected
                        ? 'border-brand-500 bg-brand-50 text-gray-900'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span className="block font-semibold">{c.label}</span>
                    <span className="mt-0.5 block text-xs text-gray-500">{c.hint}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={categorie === 'cadres' ? undefined : `${uid}-region`}>Région</Label>
                {categorie === 'cadres' ? (
                  <div className="flex h-10 w-full items-center rounded-md border border-gray-200 bg-gray-50 px-3 text-sm text-gray-600">
                    France entière (grille nationale)
                  </div>
                ) : (
                  <select
                    id={`${uid}-region`}
                    value={region.key}
                    onChange={(e) =>
                      embedded ? setEmbedRegionKey(e.target.value) : setLocation(`${BASE_PATH}/${e.target.value}`)
                    }
                    className="flex h-10 w-full rounded-md border border-gray-500 bg-white px-3 py-2 text-base text-gray-900 sm:text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  >
                    {REGIONS.map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${uid}-poste`}>Poste / niveau</Label>
                <select
                  id={`${uid}-poste`}
                  value={ligneIndex}
                  disabled={!grille}
                  onChange={(e) => setLigneIndex(Number(e.target.value))}
                  className="flex h-10 w-full rounded-md border border-gray-500 bg-white px-3 py-2 text-base text-gray-900 sm:text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400"
                >
                  {grille ? (
                    grille.lignes.map((l, i) => (
                      <option key={l.label} value={i}>
                        {l.label}
                      </option>
                    ))
                  ) : (
                    <option>—</option>
                  )}
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {grille ? (
          <>
            <Card>
              <CardHeader>
                <CardTitle>
                  Grille {CATEGORIES.find((c) => c.key === categorie)!.label} —{' '}
                  {categorie === 'cadres' ? 'France entière' : region.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-3 flex justify-end">
                  <button
                    type="button"
                    onClick={printPdf}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-medium text-gray-700 transition hover:border-brand-500 hover:text-brand-500"
                  >
                    <Download className="h-4 w-4" />
                    Télécharger en PDF
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wider text-gray-500">
                        <th className="pb-2 pr-2">Poste</th>
                        {grille.lignes.some((l) => l.coefficient) && <th className="pb-2 pr-2">Coeff.</th>}
                        <th className="pb-2 text-right">Minimum brut/mois</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grille.lignes.map((l, i) => {
                        const m = minimumApplicable(grille, l);
                        const active = i === ligneIndex;
                        return (
                          <tr key={l.label} className={`border-b border-gray-50 ${active ? 'bg-brand-50/60' : ''}`}>
                            <td className="py-2 pr-2 text-gray-700">{l.label}</td>
                            {grille.lignes.some((x) => x.coefficient) && (
                              <td className="py-2 pr-2 text-gray-500">{l.coefficient ?? '—'}</td>
                            )}
                            <td className="py-2 text-right font-semibold text-gray-900">
                              {fmtEuro(m.montant)}
                              {m.smicApplique && <span className="ml-1 text-xs font-normal text-amber-600">(SMIC)</span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 text-xs text-gray-500">
                  Base {grille.baseLabel}.{grille.note ? ` ${grille.note}` : ''}
                </p>
              </CardContent>
            </Card>

            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              <strong>Grille en vigueur au {grille.dateEffet}.</strong> {grille.accord}. Source :{' '}
              <a href={grille.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                {grille.sourceLabel}
              </a>
              . Vérifiez toujours l'accord régional applicable au lieu d'exécution du chantier. Si un
              minimum conventionnel est inférieur au SMIC ({fmtEuro(SMIC_MENSUEL_35H)} au {SMIC_DATE}),
              c'est le SMIC qui s'applique.
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-sm font-semibold text-gray-900">
                Grille {CATEGORIES.find((c) => c.key === categorie)!.label} — {region.label} en cours d'intégration
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-600">
                L'accord régional existe mais sa grille chiffrée n'a pas encore été transcrite et vérifiée dans l'outil.
                En attendant, consultez l'accord officiel sur{' '}
                <a
                  href="https://www.legifrance.gouv.fr/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-600 underline"
                >
                  Légifrance
                </a>{' '}
                ou changez de région ci-dessus.
              </p>
            </CardContent>
          </Card>
        )}

        {!siteEmbed && (
          <div className="rounded-lg border border-gray-100 bg-white px-4 py-4 text-sm">
            <p className="mb-2 font-semibold text-gray-900">Grille des salaires BTP par région</p>
            <div className="flex flex-wrap gap-x-3 gap-y-1.5">
              {REGIONS.map((r) => (
                <Link
                  key={r.key}
                  href={`${BASE_PATH}/${r.key}`}
                  className={`text-sm ${r.key === region.key ? 'font-semibold text-brand-600' : 'text-gray-600 hover:text-brand-600 hover:underline'}`}
                >
                  {r.label}
                </Link>
              ))}
            </div>
            <p className="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-600">
              <span className="font-medium text-gray-900">
                Salaires des métiers {CATEGORIES.find((c) => c.key === categorie)!.label.toLowerCase()} :
              </span>{' '}
              {METIERS_PAR_CAT[categorie].map((m, i) => (
                <span key={m.slug}>
                  {i > 0 && ' · '}
                  <Link href={`/salaire-${m.slug}`} className="text-brand-600 underline">
                    salaire {m.label}
                  </Link>
                </span>
              ))}
            </p>
            <p className="mt-2 text-xs text-gray-500">
              Voir aussi :{' '}
              <Link href="/salaires-metiers-btp" className="text-brand-600 underline">tous les métiers</Link>{' · '}
              <Link href="/calculateur-cout-salarie-btp" className="text-brand-600 underline">coût salarié employeur</Link>{' · '}
              <Link href="/calculateur-taux-horaire-btp" className="text-brand-600 underline">taux horaire</Link>
            </p>
          </div>
        )}
      </div>

      <div className="lg:col-span-2">
        <div className="sticky top-20 space-y-4">
          {grille && <ResultCard grille={grille} ligneIndex={ligneIndex} categorie={categorie} ctaSignupHref={ctaSignupHref} toolSlug={toolSlug} region={region.label} />}
        </div>
      </div>

      {grille && unlocked && (
        <StickyResultBar
          label={`Minimum ${grille.lignes[Math.min(ligneIndex, grille.lignes.length - 1)].label}`}
          value={fmtEuro(minimumApplicable(grille, grille.lignes[Math.min(ligneIndex, grille.lignes.length - 1)]).montant)}
          ctaHref={ctaSignupHref}
        />
      )}
    </div>
  );
}

function ResultCard({
  grille,
  ligneIndex,
  categorie,
  ctaSignupHref,
  toolSlug,
  region,
}: {
  grille: import('@/lib/grille-salaires-btp').CategorieGrille;
  ligneIndex: number;
  categorie: CategorieKey;
  ctaSignupHref: string;
  toolSlug: string;
  region: string;
}) {
  const ligne = grille.lignes[Math.min(ligneIndex, grille.lignes.length - 1)];
  const { montant, smicApplique } = minimumApplicable(grille, ligne);
  const brutAnnuel = montant * 12;
  const tauxHoraire = montant / grille.baseHeuresMois;
  const netEstime = montant * NET_RATIO[categorie];

  return (
    <GatedReveal
      toolSlug={toolSlug}
      toolLabel={TOOL_LABEL}
      resultPreview={`${ligne.label} (${categorie === 'cadres' ? 'national' : region}) — minimum ${fmtEuro(montant)} brut/mois`}
    >
      <Card className="border-brand-500/20 bg-gradient-to-br from-brand-50 to-white">
        <CardHeader>
          <CardTitle>Salaire minimum</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <LiveResult message={`Minimum brut mensuel ${ligne.label} : ${fmtEuro(montant)}`} />
          <div>
            <p className="text-xs uppercase tracking-wider text-gray-500">Minimum brut mensuel — {ligne.label}</p>
            <p className="mt-1 text-4xl font-bold text-brand-500 sm:text-5xl">{fmtEuro(montant)}</p>
            <p className="mt-1 text-xs text-gray-500">
              {smicApplique
                ? `Minimum conventionnel (${fmtEuro(ligne.brutMensuel)}) porté au SMIC`
                : `Base ${grille.baseLabel}`}
            </p>
          </div>

          <div className="space-y-2 border-t border-gray-100 pt-4 text-sm">
            <Row label="Brut annuel (× 12)" value={fmtEuro(brutAnnuel)} />
            <Row label="Taux horaire brut" value={fmtEuro2(tauxHoraire)} />
            <Row label="Net mensuel estimé" value={`≈ ${fmtEuro(netEstime)}`} />
            {ligne.coefficient && <Row label="Coefficient" value={String(ligne.coefficient)} />}
          </div>

          <p className="rounded-md border border-gray-100 bg-white px-3 py-2 text-xs text-gray-500">
            Net indicatif (charges salariales ~{Math.round((1 - NET_RATIO[categorie]) * 100)} %). Le net réel dépend
            de la mutuelle, de la prévoyance et du prélèvement à la source.
          </p>

          <ToolCta href={ctaSignupHref}>
            <p className="text-center text-xs text-gray-500">
              Gérez paie, pointages et minima conventionnels dans un seul outil BTP.
            </p>
          </ToolCta>
        </CardContent>
      </Card>
    </GatedReveal>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-gray-600">{label}</span>
      <span className="whitespace-nowrap font-semibold text-gray-900">{value}</span>
    </div>
  );
}
