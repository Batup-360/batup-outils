import { useId, useMemo, useState } from 'react';
import { APP_BASE } from '@/lib/urls';
import { Card, CardContent, CardHeader, CardTitle, Input, Label, LiveResult } from './ui';
import { StickyResultBar } from './StickyResultBar';
import { GatedReveal } from './GatedReveal';
import { ToolCta } from './ToolCta';
import { useEmailGate } from '@/lib/email-gate-context';
import { EFFECTIF_MAX, coutsLogiciels, equipe } from '@/lib/cout-logiciel-math';
import { SUR_DEVIS, TOLTECK_UTILISATEURS, dateFr, type Prix } from '@/lib/logiciels-tarifs';

const TOOL_SLUG = 'calculateur-cout-logiciel-devis-btp';
const TOOL_LABEL = 'Coût d’un logiciel de devis BTP';
const SIGNUP_HREF = `${APP_BASE}/signup?source=${TOOL_SLUG}&cta=${TOOL_SLUG}`;

const EURO = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export function CoutLogicielCalculator() {
  const uid = useId();
  const { unlocked } = useEmailGate();
  const [effectif, setEffectif] = useState('5');
  const [repartir, setRepartir] = useState(false);
  const [bureau, setBureau] = useState('3');

  const team = useMemo(
    () => equipe(Number(effectif), repartir ? Number(bureau) : undefined),
    [effectif, bureau, repartir],
  );
  const couts = useMemo(() => coutsLogiciels(team), [team]);
  const n = team.bureau + team.terrain;
  const personnes = `${n} personne${n > 1 ? 's' : ''}`;
  const batup = couts.find((c) => c.id === 'batup')!;
  const resume = couts.map((c) => `${c.nom} ${EURO.format(c.mensuel)}`).join(', ');

  return (
    <div className="grid gap-6 pb-20 lg:grid-cols-5 lg:pb-0">
      <div className="lg:col-span-2">
        <div className="sticky top-20">
          <Card>
            <CardHeader>
              <CardTitle>Votre équipe</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor={`${uid}-effectif`}>Nombre de personnes (1 à {EFFECTIF_MAX})</Label>
                <Input
                  id={`${uid}-effectif`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={EFFECTIF_MAX}
                  value={effectif}
                  onChange={(e) => setEffectif(e.target.value)}
                />
                <input
                  type="range"
                  aria-label="Nombre de personnes"
                  min={1}
                  max={EFFECTIF_MAX}
                  value={n}
                  onChange={(e) => setEffectif(e.target.value)}
                  className="w-full accent-brand-500"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={repartir} onChange={(e) => setRepartir(e.target.checked)} />
                Préciser la répartition bureau / chantier
              </label>

              {repartir && (
                <div className="space-y-1.5">
                  <Label htmlFor={`${uid}-bureau`}>Dont au bureau</Label>
                  <Input
                    id={`${uid}-bureau`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={n}
                    value={bureau}
                    onChange={(e) => setBureau(e.target.value)}
                  />
                </div>
              )}

              <p className="text-sm text-gray-600">
                Calcul pour <strong>{personnes}</strong> : {team.bureau} au bureau, {team.terrain} sur chantier.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="lg:col-span-3">
        <GatedReveal toolSlug={TOOL_SLUG} toolLabel={TOOL_LABEL} resultPreview={`Pour ${personnes}, HT par mois : ${resume}`}>
          <Card className="border-brand-500/20 bg-gradient-to-br from-brand-50 to-white">
            <CardHeader>
              <CardTitle>Coût HT pour {personnes}</CardTitle>
              <p className="text-xs text-gray-600">Logiciels classés par ordre alphabétique.</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <LiveResult message={`Coût par mois pour ${personnes} : ${resume}`} />

              {couts.map((c) => (
                <section key={c.id} className="rounded-lg border border-gray-200 bg-white p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h4 className="text-base font-semibold text-gray-900">{c.nom}</h4>
                    <p className="text-right">
                      <span className="text-2xl font-bold text-brand-500">{EURO.format(c.mensuel)}</span>
                      <span className="text-sm text-gray-600"> HT / mois</span>
                      <span className="block text-sm text-gray-600">
                        {EURO.format(c.annuel)} HT / an{c.annuelSurDouzeMois ? ' (12 × le prix mensuel)' : ''}
                      </span>
                    </p>
                  </div>

                  <ul className="mt-3 space-y-2 border-t border-gray-100 pt-3 text-sm">
                    {c.lignes.map(({ tarif, quantite }) => (
                      <li key={tarif.libelle}>
                        <span className="text-gray-900">
                          {quantite > 1 ? `${quantite} × ` : ''}
                          {tarif.libelle}
                        </span>
                        <span className="block text-xs text-gray-600">
                          {EURO.format(tarif.parMois.montant)} HT / mois <Source prix={tarif.parMois} />
                        </span>
                        {tarif.parAn && (
                          <span className="block text-xs text-gray-600">
                            {EURO.format(tarif.parAn.montant)} HT / an en paiement annuel <Source prix={tarif.parAn} />
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                  {c.id === 'tolteck' && (
                    <p className="mt-2 text-xs text-gray-600">
                      Nombre d’utilisateurs illimité <Source prix={TOLTECK_UTILISATEURS} />
                    </p>
                  )}
                  {c.note && <p className="mt-2 text-xs text-gray-600">{c.note}</p>}
                </section>
              ))}

              {SUR_DEVIS.map((s) => (
                <section key={s.nom} className="rounded-lg border border-gray-200 bg-white p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h4 className="text-base font-semibold text-gray-900">{s.nom}</h4>
                    <p className="text-lg font-semibold text-gray-700">sur devis</p>
                  </div>
                  <p className="mt-1 text-xs text-gray-600">
                    {s.mention} <Source prix={s} />
                  </p>
                </section>
              ))}

              <p className="text-xs leading-relaxed text-gray-600">
                Tarifs publics HT, hors promotion et hors options. Les prix et le contenu des formules peuvent changer :
                vérifiez sur la page de chaque éditeur. Les fonctions incluses diffèrent d’un logiciel à l’autre. Les
                noms cités appartiennent à leurs propriétaires. Comparatif publié par Batup.
              </p>

              <ToolCta href={SIGNUP_HREF} />
            </CardContent>
          </Card>
        </GatedReveal>
      </div>

      {unlocked && (
        <StickyResultBar label={`Batup pour ${personnes}`} value={`${EURO.format(batup.mensuel)} HT / mois`} ctaHref={SIGNUP_HREF} />
      )}
    </div>
  );
}

function Source({ prix }: { prix: Pick<Prix, 'source' | 'releve'> }) {
  return (
    <>
      · relevé le {dateFr(prix.releve)} ·{' '}
      <a href={prix.source} target="_blank" rel="noopener noreferrer nofollow" className="underline hover:text-brand-600">
        source
      </a>
    </>
  );
}
