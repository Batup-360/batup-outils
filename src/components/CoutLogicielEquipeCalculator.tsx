import { useId, useMemo, useState } from 'react';
import { APP_BASE } from '@/lib/urls';
import { Card, CardContent, CardHeader, CardTitle, Input, Label, LiveResult } from './ui';
import { StickyResultBar } from './StickyResultBar';
import { ToolCta } from './ToolCta';
import {
  BATUP_EQUIPE_PERSONNES,
  BATUP_EQUIPE_PRIX_MENSUEL,
  PERSONNES_MAX,
  calculerCout,
  type ModeTarif,
} from '@/lib/cout-logiciel-equipe-math';

const TOOL_SLUG = 'calculateur-cout-logiciel-equipe-btp';
const SIGNUP_HREF = `${APP_BASE}/signup?source=${TOOL_SLUG}&cta=${TOOL_SLUG}`;

const EURO = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const nombre = (s: string) => Number(s.replace(',', '.'));

export function CoutLogicielEquipeCalculator() {
  const uid = useId();
  const [personnes, setPersonnes] = useState('8');
  const [mode, setMode] = useState<ModeTarif>('utilisateur');
  const [prix, setPrix] = useState('');
  const [annexes, setAnnexes] = useState('');

  const r = useMemo(
    () => calculerCout({ personnes: nombre(personnes), mode, prix: nombre(prix), annexes: nombre(annexes) }),
    [personnes, mode, prix, annexes],
  );
  const saisi = r.mensuel > 0;
  const n = `${r.personnes} personne${r.personnes > 1 ? 's' : ''}`;

  return (
    <div className="grid gap-6 pb-20 lg:grid-cols-5 lg:pb-0">
      <div className="lg:col-span-2">
        <div className="sticky top-20">
          <Card>
            <CardHeader>
              <CardTitle>Votre équipe et votre abonnement</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor={`${uid}-personnes`}>Personnes à équiper (bureau + terrain)</Label>
                <Input
                  id={`${uid}-personnes`}
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={PERSONNES_MAX}
                  value={personnes}
                  onChange={(e) => setPersonnes(e.target.value)}
                />
              </div>

              <fieldset className="space-y-1.5">
                <legend className="text-sm font-medium text-gray-900">Comment payez-vous aujourd’hui ?</legend>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                  <input type="radio" name={`${uid}-mode`} checked={mode === 'utilisateur'} onChange={() => setMode('utilisateur')} />
                  Par utilisateur et par mois
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                  <input type="radio" name={`${uid}-mode`} checked={mode === 'forfait'} onChange={() => setMode('forfait')} />
                  Forfait mensuel
                </label>
              </fieldset>

              <div className="space-y-1.5">
                <Label htmlFor={`${uid}-prix`}>
                  {mode === 'utilisateur' ? 'Prix HT par utilisateur et par mois (€)' : 'Forfait HT par mois (€)'}
                </Label>
                <Input
                  id={`${uid}-prix`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={prix}
                  placeholder="0"
                  onChange={(e) => setPrix(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${uid}-annexes`}>Outils payés à part, HT par mois (€, facultatif)</Label>
                <Input
                  id={`${uid}-annexes`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={annexes}
                  placeholder="0"
                  onChange={(e) => setAnnexes(e.target.value)}
                />
                <p className="text-xs text-gray-600">Pointage, signature électronique… : le total mensuel de ces outils.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="lg:col-span-3">
        <div data-resultat>
        <Card className="border-brand-500/20 bg-gradient-to-br from-brand-50 to-white">
          <CardHeader>
            <CardTitle>Votre coût actuel pour {n}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!saisi ? (
              <p className="text-sm text-gray-700">Saisissez ce que vous payez aujourd’hui pour voir votre coût et la comparaison.</p>
            ) : (
              <>
                <LiveResult
                  message={`Coût actuel : ${EURO.format(r.mensuel)} HT par mois, ${EURO.format(r.annuel)} HT par an pour ${n}`}
                />
                <p>
                  <span className="text-3xl font-bold text-brand-500">{EURO.format(r.mensuel)}</span>
                  <span className="text-sm text-gray-600"> HT / mois</span>
                  <span className="block text-sm text-gray-600">{EURO.format(r.annuel)} HT / an</span>
                </p>
                {r.annexesMensuel > 0 && (
                  <p className="text-xs text-gray-600">
                    Dont {EURO.format(r.logicielMensuel)} pour le logiciel et {EURO.format(r.annexesMensuel)} pour les outils annexes.
                  </p>
                )}

                <section className="rounded-lg border border-gray-200 bg-white p-4">
                  <h4 className="text-base font-semibold text-gray-900">Offre Équipe Batup</h4>
                  {r.batupMensuel !== null ? (
                    <>
                      <p>
                        <span className="text-2xl font-bold text-brand-500">{EURO.format(BATUP_EQUIPE_PRIX_MENSUEL)}</span>
                        <span className="text-sm text-gray-600"> HT / mois</span>
                        <span className="block text-sm text-gray-600">{EURO.format(r.batupAnnuel!)} HT / an</span>
                      </p>
                      <p className="mt-1 text-xs text-gray-600">
                        Pour {BATUP_EQUIPE_PERSONNES} personnes : 3 au bureau et 10 sur le terrain.
                        {r.sousOffre && ` Votre équipe compte ${n} : le prix reste ${EURO.format(BATUP_EQUIPE_PRIX_MENSUEL)} HT par mois.`}
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 text-sm text-gray-700">
                      Au-delà de {BATUP_EQUIPE_PERSONNES} personnes : nous consulter. Nous n’affichons pas de prix pour {n}.
                    </p>
                  )}
                </section>

                {r.batupMensuel !== null &&
                  (r.economieLogicielAnnuelle !== null ? (
                    <p className="rounded-lg bg-emerald-50 p-4 text-sm text-emerald-900">
                      Économie annuelle sur votre logiciel : <strong>{EURO.format(r.economieLogicielAnnuelle)} HT</strong>.
                      {r.annexesMensuel > 0 && r.economieTotaleAnnuelle !== null && (
                        <>
                          {' '}
                          Si Batup remplace aussi vos outils annexes, elle est de{' '}
                          <strong>{EURO.format(r.economieTotaleAnnuelle)} HT</strong>. À vérifier selon les fonctions dont vous avez besoin.
                        </>
                      )}
                    </p>
                  ) : (
                    <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
                      Votre logiciel actuel ne coûte pas plus cher que l’offre Équipe : le prix n’est pas ici l’argument.
                      Comparez plutôt les fonctions et le temps gagné.
                      {r.economieTotaleAnnuelle !== null && (
                        <> En ajoutant vos outils annexes, remplacés par Batup, l’économie serait de {EURO.format(r.economieTotaleAnnuelle)} HT par an.</>
                      )}
                    </p>
                  ))}

                <p className="text-xs leading-relaxed text-gray-600">
                  Montants HT, calculés d’après vos chiffres. Le temps gagné compte autant que le prix : mesuré avec nos
                  bêta-testeurs, un devis en 30 minutes au lieu d’environ 1 h 30, et 12 heures gagnées par mois sur les
                  devis, les relances et le recouvrement. Plus de 1 000 entreprises BTP accompagnées. Migration gratuite.
                </p>

                <ToolCta href={SIGNUP_HREF} />
              </>
            )}
          </CardContent>
        </Card>
        </div>
      </div>

      {saisi && r.batupMensuel !== null && (
        <StickyResultBar label={`Batup pour ${n}`} value={`${EURO.format(BATUP_EQUIPE_PRIX_MENSUEL)} HT / mois`} ctaHref={SIGNUP_HREF} />
      )}
    </div>
  );
}
