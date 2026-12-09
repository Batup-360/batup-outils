import { useId, useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { APP_BASE } from '@/lib/urls';
import { Card, CardContent, CardHeader, CardTitle, Input, Label, LiveResult } from './ui';
import { StickyResultBar } from './StickyResultBar';
import { GatedReveal } from './GatedReveal';
import { ToolCta } from './ToolCta';
import { useEmailGate } from '@/lib/email-gate-context';
import {
  INDEMNITE_FORFAITAIRE,
  joursDeRetard,
  montantPenalites,
  semestreConnu,
  tauxDuSemestre,
  tauxPro,
  type ModeTaux,
} from '@/lib/penalites-retard-math';

const TOOL_SLUG = 'calculateur-penalites-de-retard';
const TOOL_LABEL = 'Calculateur de pénalités de retard';

type Client = 'pro' | 'particulier';

const EURO = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const PCT = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoIso(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export function PenalitesRetardCalculator() {
  const uid = useId();
  const { unlocked } = useEmailGate();
  const [client, setClient] = useState<Client>('pro');
  const [montant, setMontant] = useState(0);
  const [depart, setDepart] = useState(daysAgoIso(30));
  const [paiement, setPaiement] = useState(todayIso());
  const [mode, setMode] = useState<ModeTaux>('minimum');
  const [tauxCgv, setTauxCgv] = useState(10);

  const r = useMemo(() => {
    const jours = joursDeRetard(depart, paiement);
    const taux =
      client === 'pro' ? tauxPro(mode, depart, tauxCgv) : tauxDuSemestre(depart).legalParticulier;
    const penalites = montantPenalites(montant, taux, jours);
    const indemnite = client === 'pro' && jours > 0 && montant > 0 ? INDEMNITE_FORFAITAIRE : 0;
    const minimumLegal = tauxPro('minimum', depart, 0);
    return {
      jours,
      taux,
      penalites,
      indemnite,
      total: penalites + indemnite,
      connu: semestreConnu(depart),
      sousMinimum: client === 'pro' && mode === 'cgv' && tauxCgv > 0 && tauxCgv < minimumLegal,
      minimumLegal,
    };
  }, [client, montant, depart, paiement, mode, tauxCgv]);

  const signupHref = useMemo(() => {
    const p = new URLSearchParams({ source: TOOL_SLUG });
    if (montant > 0) p.set('job_value', montant.toFixed(0));
    return `${APP_BASE}/signup?${p.toString()}`;
  }, [montant]);

  const fmt = (n: number) => (n > 0 ? EURO.format(n) : '0,00 €');

  return (
    <div className="grid gap-6 pb-20 lg:grid-cols-5 lg:pb-0">
      <div className="space-y-6 lg:col-span-3">
        <Card>
          <CardHeader>
            <CardTitle>La facture impayée</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label id={`${uid}-client`}>Votre client est</Label>
              <div role="group" aria-labelledby={`${uid}-client`} className="inline-flex rounded-full border border-gray-200 bg-gray-50 p-1">
                {(['pro', 'particulier'] as Client[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={client === c}
                    onClick={() => setClient(c)}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                      client === c ? 'bg-white text-brand-500 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {c === 'pro' ? 'Un professionnel' : 'Un particulier'}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${uid}-montant`}>Montant TTC restant dû</Label>
              <div className="relative">
                <Input
                  id={`${uid}-montant`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  placeholder="0"
                  value={montant === 0 ? '' : montant}
                  onChange={(e) => setMontant(parseFloat(e.target.value.replace(',', '.')) || 0)}
                  className="pr-10"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">€</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${uid}-depart`}>
                {client === 'pro' ? "Date d'échéance de la facture" : 'Date de la mise en demeure'}
              </Label>
              <Input id={`${uid}-depart`} type="date" value={depart} onChange={(e) => setDepart(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`${uid}-paiement`}>Date du paiement (ou aujourd'hui)</Label>
              <Input id={`${uid}-paiement`} type="date" value={paiement} onChange={(e) => setPaiement(e.target.value)} />
            </div>
          </CardContent>
        </Card>

        {client === 'pro' ? (
          <Card>
            <CardHeader>
              <CardTitle>Taux des pénalités</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(
                [
                  ['minimum', "Minimum légal : 3 fois le taux d'intérêt légal", `${PCT.format(tauxPro('minimum', depart, 0))} % pour cette échéance`],
                  ['cgv', 'Le taux écrit dans mes conditions générales', 'Vous le saisissez ci-dessous'],
                  ['bce', 'Aucun taux dans mes conditions : BCE + 10 points', `${PCT.format(tauxPro('bce', depart, 0))} % pour cette échéance`],
                ] as [ModeTaux, string, string][]
              ).map(([value, label, hint]) => (
                <label key={value} className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 ${mode === value ? 'border-brand-500 bg-brand-50' : 'border-gray-200 bg-white'}`}>
                  <input type="radio" name={`${uid}-mode`} className="mt-1" checked={mode === value} onChange={() => setMode(value)} />
                  <span>
                    <span className="block text-sm font-medium text-gray-900">{label}</span>
                    <span className="block text-xs text-gray-500">{hint}</span>
                  </span>
                </label>
              ))}
              {mode === 'cgv' && (
                <div className="space-y-1.5 pt-1">
                  <Label htmlFor={`${uid}-cgv`}>Taux annuel de vos conditions générales</Label>
                  <div className="relative max-w-[200px]">
                    <Input
                      id={`${uid}-cgv`}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step="any"
                      value={tauxCgv === 0 ? '' : tauxCgv}
                      onChange={(e) => setTauxCgv(parseFloat(e.target.value.replace(',', '.')) || 0)}
                      className="pr-10"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">%</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-6 text-sm leading-relaxed text-gray-700">
              Avec un particulier, les intérêts courent au taux légal « particuliers » à partir de la mise en demeure,
              et l'indemnité de 40 € ne s'applique pas. Taux retenu pour cette date :{' '}
              <strong>{PCT.format(tauxDuSemestre(depart).legalParticulier)} %</strong>.
            </CardContent>
          </Card>
        )}
      </div>

      <div className="lg:col-span-2">
        <div className="sticky top-20 space-y-4">
          <GatedReveal toolSlug={TOOL_SLUG} toolLabel={TOOL_LABEL} resultPreview={`Total à réclamer ${fmt(r.total)}`}>
            <Card className="border-brand-500/20 bg-gradient-to-br from-brand-50 to-white">
              <CardHeader>
                <CardTitle>À réclamer à votre client</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <LiveResult message={`Total à réclamer : ${fmt(r.total)}`} />
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-500">Pénalités + indemnité</p>
                  <p className="mt-1 text-4xl font-bold text-brand-500 sm:text-5xl">{fmt(r.total)}</p>
                  <p className="mt-1 text-xs text-gray-500">en plus du montant de la facture, sans TVA</p>
                </div>

                {r.sousMinimum && (
                  <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900" role="status">
                    <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0" />
                    <p className="text-sm">
                      Votre taux est sous le minimum légal ({PCT.format(r.minimumLegal)} %). Mettez vos conditions générales à jour.
                    </p>
                  </div>
                )}
                {!r.connu && (
                  <p className="text-xs text-amber-700">
                    Le taux de ce semestre n'est pas encore publié : le calcul utilise le dernier taux connu.
                  </p>
                )}

                <div className="space-y-2 border-t border-gray-100 pt-4 text-sm">
                  <Row label="Jours de retard" value={String(r.jours)} />
                  <Row label="Taux annuel appliqué" value={`${PCT.format(r.taux)} %`} />
                  <Row label="Pénalités" value={fmt(r.penalites)} />
                  {client === 'pro' && <Row label="Indemnité forfaitaire" value={fmt(r.indemnite)} />}
                </div>

                <ToolCta href={signupHref} />
              </CardContent>
            </Card>
          </GatedReveal>
        </div>
      </div>

      {unlocked && <StickyResultBar label="Total à réclamer" value={fmt(r.total)} ctaHref={signupHref} />}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-gray-600">{label}</span>
      <span className="font-semibold text-gray-900">{value}</span>
    </div>
  );
}
