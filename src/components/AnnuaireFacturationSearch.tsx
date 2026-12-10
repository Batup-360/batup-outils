import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { APP_BASE, MARKETING_BASE } from '@/lib/urls';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from './ui';
import { ToolCta } from './ToolCta';
import { trackEvent } from '@/lib/analytics';
import {
  ANNUAIRE_OFFICIEL,
  chercherEntreprises,
  consulterAnnuaire,
  lireSaisie,
  type Entreprise,
  type Resultat,
} from '@/lib/annuaire-facturation';

const TOOL_SLUG = 'annuaire-facturation-electronique';
const SIGNUP_HREF = `${APP_BASE}/signup?source=${TOOL_SLUG}&cta=${TOOL_SLUG}`;
const ADRESSES_AFFICHEES = 20;

type Etat =
  | { phase: 'repos' }
  | { phase: 'chargement' }
  | { phase: 'erreur'; message: string }
  | { phase: 'choix'; entreprises: Entreprise[] }
  | { phase: 'resultat'; resultat: Resultat; nomSaisi?: string };

const ERREUR_RESEAU =
  'La consultation n’a pas abouti. Vérifiez votre connexion et réessayez dans un instant, ou consultez l’annuaire officiel.';

export function AnnuaireFacturationSearch() {
  const uid = useId();
  const [saisie, setSaisie] = useState('');
  const [etat, setEtat] = useState<Etat>({ phase: 'repos' });
  const enCours = useRef<AbortController | null>(null);
  const occupe = etat.phase === 'chargement';

  useEffect(() => () => enCours.current?.abort(), []);

  /** Une action du visiteur = un appel ; l'appel précédent est annulé. */
  async function lancer(appel: (signal: AbortSignal) => Promise<Etat>) {
    enCours.current?.abort();
    const controleur = new AbortController();
    enCours.current = controleur;
    setEtat({ phase: 'chargement' });
    // Sans réponse au bout de 15 s, on affiche l'erreur.
    const delai = window.setTimeout(() => controleur.abort(), 15_000);
    try {
      const suite = await appel(controleur.signal);
      if (enCours.current === controleur) setEtat(suite);
    } catch {
      if (enCours.current === controleur) setEtat({ phase: 'erreur', message: ERREUR_RESEAU });
    } finally {
      window.clearTimeout(delai);
    }
  }

  function consulter(siren: string, nomSaisi?: string) {
    return lancer(async (signal) => {
      const resultat = await consulterAnnuaire(siren, signal);
      // Mesure d'audience sans le SIREN recherché.
      trackEvent('calcul_termine', { outil: TOOL_SLUG });
      return { phase: 'resultat', resultat, nomSaisi };
    });
  }

  function envoyer(e: FormEvent) {
    e.preventDefault();
    if (occupe) return;
    const lu = lireSaisie(saisie);
    if (lu.type === 'erreur') {
      enCours.current?.abort();
      setEtat({ phase: 'erreur', message: lu.message });
      return;
    }
    if (lu.type === 'siren') {
      void consulter(lu.siren);
      return;
    }
    void lancer(async (signal) => ({ phase: 'choix', entreprises: await chercherEntreprises(lu.nom, signal) }));
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Rechercher une entreprise</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={envoyer} className="space-y-1.5">
            <Label htmlFor={`${uid}-q`}>Numéro SIREN ou nom de l’entreprise</Label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id={`${uid}-q`}
                value={saisie}
                onChange={(e) => setSaisie(e.target.value)}
                placeholder="Ex. 123 456 789 ou nom de votre client"
                autoComplete="off"
                maxLength={120}
              />
              <Button type="submit" disabled={occupe} className="h-10 shrink-0 rounded-full px-6">
                {occupe ? 'Recherche…' : 'Vérifier'}
              </Button>
            </div>
            <p className="pt-1 text-xs text-gray-600">
              La recherche part directement de votre navigateur. Nous ne conservons pas les numéros recherchés.
            </p>
          </form>
        </CardContent>
      </Card>

      <div aria-live="polite" className="space-y-6">
        {etat.phase === 'erreur' && (
          <div role="alert" className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <p>{etat.message}</p>
            {etat.message === ERREUR_RESEAU && <LienOfficiel />}
          </div>
        )}

        {etat.phase === 'choix' && (
          <Card>
            <CardHeader>
              <CardTitle>
                {etat.entreprises.length > 0 ? 'Choisissez l’entreprise' : 'Aucune entreprise trouvée'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {etat.entreprises.length > 0 ? (
                <>
                  <ul className="divide-y divide-gray-100">
                    {etat.entreprises.map((e) => (
                      <li key={e.siren}>
                        <button
                          type="button"
                          onClick={() => void consulter(e.siren, e.nom)}
                          className="w-full rounded-md px-2 py-3 text-left hover:bg-brand-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-700"
                        >
                          <span className="block text-sm font-semibold text-gray-900">{e.nom}</span>
                          <span className="block text-xs text-gray-600">
                            SIREN {e.siren}
                            {e.lieu ? ` · ${e.lieu}` : ''}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs text-gray-600">
                    Votre client n’est pas dans la liste ? Précisez le nom ou saisissez son SIREN.
                  </p>
                </>
              ) : (
                <p className="text-sm text-gray-600">Vérifiez l’orthographe ou saisissez le SIREN à 9 chiffres.</p>
              )}
            </CardContent>
          </Card>
        )}

        {etat.phase === 'resultat' && <FicheResultat resultat={etat.resultat} nomSaisi={etat.nomSaisi} />}
      </div>
    </div>
  );
}

function FicheResultat({ resultat, nomSaisi }: { resultat: Resultat; nomSaisi?: string }) {
  const { etat, siren, adresses, ville } = resultat;
  const nom = resultat.nom || nomSaisi || `SIREN ${siren}`;
  const reste = adresses.length - ADRESSES_AFFICHEES;

  return (
    <Card className="border-brand-500/20">
      <CardContent className="space-y-4 pt-6">
        <div className="flex items-start gap-3">
          {etat === 'inscrit' && <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-600" />}
          {etat === 'inactif' && <AlertTriangle className="h-7 w-7 shrink-0 text-amber-600" />}
          {etat === 'absent' && <XCircle className="h-7 w-7 shrink-0 text-gray-500" />}
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {etat === 'inscrit' && `Oui, ${nom} est inscrit dans l’annuaire`}
              {etat === 'inactif' && `${nom} figure dans l’annuaire, sans adresse active`}
              {etat === 'absent' && `${nom} : aucune inscription trouvée dans l’annuaire`}
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              SIREN {siren}
              {ville ? ` · ${ville}` : ''}
            </p>
          </div>
        </div>

        {etat === 'inscrit' && (
          <div>
            <p className="text-sm font-medium text-gray-900">
              {adresses.length > 1 ? `${adresses.length} adresses de facturation actives` : 'Adresse de facturation active'}
            </p>
            <ul className="mt-2 space-y-1">
              {adresses.slice(0, ADRESSES_AFFICHEES).map((a) => (
                <li key={a} className="break-all rounded-md bg-gray-50 px-3 py-2 font-mono text-sm text-gray-800">
                  {a}
                </li>
              ))}
            </ul>
            {reste > 0 && <p className="mt-2 text-xs text-gray-600">Et {reste} de plus, visibles dans l’annuaire officiel.</p>}
          </div>
        )}

        {etat === 'inactif' && (
          <p className="text-sm leading-relaxed text-gray-700">
            L’entreprise est connue de l’annuaire, mais aucune de ses adresses de facturation n’est active pour le
            moment. Demandez à votre client où en est le choix de sa plateforme agréée avant de lui envoyer une facture
            électronique.
          </p>
        )}

        {etat === 'absent' && (
          <p className="text-sm leading-relaxed text-gray-700">
            Cette entreprise n’a probablement pas encore choisi de plateforme agréée. La réception des factures
            électroniques est pourtant obligatoire depuis le 1er septembre 2026. Pour les TPE et PME, l’obligation
            d’émettre arrive le 1er septembre 2027.
          </p>
        )}

        <div className="border-t border-gray-100 pt-3 text-xs text-gray-600">
          <p>
            Résultat issu de l’annuaire de la facturation électronique, consulté via Super PDP (plateforme agréée). Il
            peut avoir un léger décalage avec l’annuaire officiel, qui fait référence.
          </p>
          <LienOfficiel />
        </div>

        <ToolCta href={SIGNUP_HREF}>
          <p className="text-center text-xs text-gray-600">
            Batup, logiciel de gestion BTP, travaille avec Super PDP, plateforme agréée.{' '}
            <a href={`${MARKETING_BASE}/facturation-electronique-btp`} className="font-medium text-brand-600 underline">
              La facturation électronique avec Batup
            </a>
          </p>
        </ToolCta>
      </CardContent>
    </Card>
  );
}

function LienOfficiel() {
  return (
    <a
      href={ANNUAIRE_OFFICIEL}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-2 inline-flex items-center gap-1 font-medium text-brand-600 underline"
    >
      Consulter l’annuaire officiel
      <ExternalLink className="h-3.5 w-3.5" />
    </a>
  );
}
