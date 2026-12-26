/**
 * POST /api/subscribe
 *
 * Cloudflare Pages Function that receives an email capture from the
 * EmailGate modal, pushes the contact into a Brevo list (with tool-usage
 * attributes) and fires the transactional result email.
 *
 * Required env vars (set in Cloudflare Pages → Settings → Variables) :
 *   - BREVO_API_KEY   (Secret)  → your Brevo v3 API key (xkeysib-...)
 *   - BREVO_LIST_ID   (Plain)   → numeric id of the target list (e.g. "9")
 */

const SENDER_NAME = 'BatUp';
const SENDER_EMAIL = 'contact@batup.fr';
const ORIGIN = 'https://outils.batup.fr';
const APP_BASE = 'https://app.batup.fr';
const LOGO_URL = `${ORIGIN}/email-logo.png`;
const COMPANY_ADDRESS = '60 rue François I<sup>er</sup>, 75008 Paris';

interface Env {
  BREVO_API_KEY: string;
  BREVO_LIST_ID: string;
}

interface PagesContext<E> {
  request: Request;
  env: E;
}
type PagesHandler<E> = (ctx: PagesContext<E>) => Response | Promise<Response>;

interface IncomingPayload {
  email?: unknown;
  prenom?: unknown;
  tool?: unknown;
  toolLabel?: unknown;
  result?: unknown;
  createur?: unknown;
}

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Le formulaire n'est légitimement appelé que depuis le site outils et les
// pages batup.fr qui l'intègrent (iframe /embed). Toute autre origine est
// rejetée pour éviter que l'endpoint serve d'expéditeur d'emails ouvert.
const ALLOWED_ORIGINS = [
  'https://outils.batup.fr',
  'https://batup.fr',
  'https://www.batup.fr',
  'https://app.batup.fr',
];

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (origin) return ALLOWED_ORIGINS.includes(origin);
  // Certains contextes (webviews) omettent Origin : on retombe sur Referer.
  const referer = request.headers.get('Referer');
  if (referer) return ALLOWED_ORIGINS.some((o) => referer === o || referer.startsWith(`${o}/`));
  return false;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function badRequest(msg: string) {
  return jsonResponse({ ok: false, error: msg }, 400);
}

function serverError(msg: string) {
  return jsonResponse({ ok: false, error: msg }, 500);
}

function asString(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t.length > 0 ? t : null;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

interface EmailParams {
  prenom: string;
  toolLabel: string;
  toolSlug: string;
  result: string | null;
  createur: string | null;
}

// Astuce/pitch produit adaptée à la famille de l'outil : un calculateur de
// métré ne doit pas pousser le module paie. Chaque famille pointe vers le
// produit BatUp réellement pertinent.
interface Astuce {
  label: string;
  headline: string;
  body: string;
}

type AstuceKey = 'metre' | 'pricing' | 'paie' | 'fiscal' | 'cash' | 'assurance';

const ASTUCES: Record<AstuceKey, Astuce> = {
  metre: {
    label: 'Une astuce pour ne plus refaire ce métré',
    headline: 'Et si ce métré devenait un devis chiffré en un clic ?',
    body: "Vos quantités, vos prix, votre bibliothèque d'ouvrages : BatUp Devis & Facturation transforme votre métré en devis conforme (TVA, mentions légales) en quelques minutes.",
  },
  pricing: {
    label: 'Une astuce pour sécuriser vos marges',
    headline: 'Et si votre marge était suivie sur chaque chantier ?',
    body: 'BatUp Rentabilité compare le devisé au réel — heures pointées, achats, sous-traitance — et vous alerte dès qu’un chantier commence à déraper.',
  },
  paie: {
    label: 'Une astuce pour ne plus refaire ce calcul',
    headline: 'Et si BatUp le calculait à partir de vos pointages chantier ?',
    body: 'Heures, paniers, trajets, grands déplacements : BatUp Pointage récupère tout depuis le terrain et alimente la paie, sans Excel ni oubli en fin de mois.',
  },
  fiscal: {
    label: 'Une astuce pour des factures toujours conformes',
    headline: 'Et si le bon taux de TVA et les mentions s’appliquaient tout seuls ?',
    body: "BatUp Devis & Facturation gère l'autoliquidation, les taux réduits, les mentions obligatoires et la facture électronique 2026 — sans erreur de conformité.",
  },
  cash: {
    label: 'Une astuce pour piloter vos marchés',
    headline: 'Et si situations, DGD et retenues se suivaient automatiquement ?',
    body: 'BatUp centralise le marché, les avenants, les situations émises et la retenue de garantie, avec relances automatiques avant chaque échéance.',
  },
  assurance: {
    label: 'Une astuce pour intégrer ces coûts à vos prix',
    headline: 'Et si vos assurances et certifications étaient intégrées à vos prix ?',
    body: 'BatUp Rentabilité répartit vos frais généraux — assurances, RGE, véhicules — sur vos chantiers, pour un taux horaire juste et une marge protégée.',
  },
};

const DEFAULT_ASTUCE: Astuce = {
  label: 'Une astuce pour gagner du temps',
  headline: 'Et si vous pilotiez tout votre chantier depuis un seul outil ?',
  body: "Devis, facturation, pointage, planning et rentabilité réunis : BatUp fait gagner des heures d'administratif aux artisans et PME du BTP.",
};

const TOOL_ASTUCE: Record<string, AstuceKey> = {
  // Pricing & marge
  'calculateur-taux-horaire-btp': 'pricing',
  'calculateur-prix-chantier-btp': 'pricing',
  'calculateur-marge-nette-coefficient-btp': 'pricing',
  'calculateur-cout-logiciel-devis-btp': 'pricing',
  'calculateur-cout-logiciel-equipe-btp': 'pricing',
  'annuaire-facturation-electronique': 'fiscal',
  'calculateur-charges-sociales-artisan-btp': 'pricing',
  'comparateur-statut-juridique-artisan-btp': 'pricing',
  // Paie & RH
  'calculateur-heures-supplementaires-btp': 'paie',
  'calculateur-cout-salarie-btp': 'paie',
  'calculateur-jours-intemperies-cibtp': 'paie',
  'calculateur-prime-anciennete-ccn-batiment': 'paie',
  'grille-salaires-minima-batiment': 'paie',
  // Les pages « salaire-<métier> » sont mappées par préfixe dans astuceFor().
  // Fiscal & légal
  'calculateur-tva': 'fiscal',
  'calculateur-tva-autoliquidation-btp': 'fiscal',
  'generateur-mention-tva-facture-btp': 'fiscal',
  'generateur-attestation-tva': 'fiscal',
  'verificateur-mentions-obligatoires-facture-devis-btp': 'fiscal',
  // Cash, marchés
  'calculateur-situation-travaux': 'cash',
  'calculateur-dgd-decompte-general-definitif': 'cash',
  'calculateur-retenue-de-garantie': 'cash',
  'calculateur-penalites-de-retard': 'cash',
  'calculateur-revision-prix-index-bt': 'cash',
  // Assurances & certification
  'simulateur-decennale-btp': 'assurance',
  'simulateur-rc-pro-btp': 'assurance',
  'calculateur-roi-certification-rge': 'assurance',
  // Métré & quantités
  'calculateur-beton': 'metre',
  'calculateur-surface': 'metre',
  'calculateur-volume': 'metre',
  'calculateur-escalier': 'metre',
  'calculateur-mortier': 'metre',
  'calculateur-chape': 'metre',
  'calculateur-pente-toiture': 'metre',
  'calculateur-papier-peint': 'metre',
  'calculateur-parpaings': 'metre',
  'calculateur-briques': 'metre',
  'calculateur-placo': 'metre',
  'calculateur-carrelage': 'metre',
  'calculateur-parquet': 'metre',
  'calculateur-terrasse': 'metre',
  'calculateur-isolant': 'metre',
  'calculateur-peinture': 'metre',
  'calculateur-consommation-materiaux': 'metre',
  'calculateur-tuiles': 'metre',
  'calculateur-gravier-sable': 'metre',
  'calculateur-enduit-facade': 'metre',
};

function astuceFor(toolSlug: string): Astuce {
  const key = TOOL_ASTUCE[toolSlug];
  if (key) return ASTUCES[key];
  // Clusters paie : « salaire-<métier> » et « grille-salaires…/<région> ».
  if (toolSlug.startsWith('salaire-') || toolSlug.startsWith('grille-salaires-minima-batiment')) {
    return ASTUCES.paie;
  }
  return DEFAULT_ASTUCE;
}

function buildEmailHtml({ prenom, toolLabel, toolSlug, result, createur }: EmailParams): string {
  const safePrenom = escapeHtml(prenom);
  const safeTool = escapeHtml(toolLabel);
  const toolUrl = `${ORIGIN}/${toolSlug}`;
  const signupUrl =
    `${APP_BASE}/signup?source=${encodeURIComponent(toolSlug)}` + (createur ? `&amp;createur=${createur}` : '');
  const astuce = astuceFor(toolSlug);

  const resultBlock = result
    ? `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 24px 0;">
        <tr><td align="center" style="background:#F7F8FE;border:1px solid #E0E3F8;border-radius:12px;padding:28px 24px;">
          <p style="font-size:11px;color:#6b7280;margin:0 0 8px;letter-spacing:1px;text-transform:uppercase;font-family:Arial,sans-serif;">Votre résultat</p>
          <p style="font-size:32px;font-weight:700;color:#5368EE;margin:0;letter-spacing:-1px;line-height:1.1;font-family:Arial,sans-serif;">${escapeHtml(result)}</p>
        </td></tr>
      </table>`
    : '';

  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><title>Votre résultat BatUp</title></head>
<body style="margin:0;padding:0;background:#f5f6f9;font-family:Arial,Helvetica,sans-serif;color:#1a1a2e;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f6f9;padding:40px 16px;">
    <tr><td align="center">
      <table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;background:white;border:1px solid #e5e7eb;border-radius:12px;">
        <tr><td style="padding:36px 32px 28px;">

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid #ECECFF;padding-bottom:24px;">
            <tr><td align="center">
              <img src="${LOGO_URL}" alt="BatUp" width="50" height="53" style="display:inline-block;vertical-align:middle;">
              <span style="font-size:24px;font-weight:700;color:#0a0a0a;letter-spacing:-0.5px;vertical-align:middle;margin-left:12px;">BatUp</span>
            </td></tr>
          </table>

          <p style="font-size:16px;color:#1a1a2e;margin:28px 0 16px;">Bonjour ${safePrenom},</p>
          <p style="font-size:15px;line-height:1.6;color:#4b5563;margin:0;">Voici le résultat de votre simulation sur le <span style="color:#5368EE;font-weight:600;">${safeTool}</span>.</p>

          ${resultBlock}

          <p style="text-align:center;margin:16px 0 28px;"><a href="${toolUrl}" style="font-size:14px;color:#5368EE;text-decoration:none;font-weight:500;">Modifier mes valeurs et recalculer →</a></p>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #ECECFF;border-bottom:1px solid #ECECFF;margin:28px 0;">
            <tr><td style="padding:22px 0;">
              <p style="font-size:14px;color:#6b7280;margin:0 0 4px;">${escapeHtml(astuce.label)}</p>
              <p style="font-size:15px;color:#1a1a2e;font-weight:600;margin:0 0 12px;line-height:1.4;">${escapeHtml(astuce.headline)}</p>
              <p style="font-size:14px;line-height:1.6;color:#4b5563;margin:0;">${escapeHtml(astuce.body)}</p>
            </td></tr>
          </table>

          <p style="text-align:center;margin:4px 0 8px;"><a href="${signupUrl}" style="display:inline-block;background:#5368EE;color:white;padding:14px 30px;border-radius:999px;font-size:14px;font-weight:600;text-decoration:none;">Essayer BatUp gratuitement</a></p>
          <p style="text-align:center;font-size:12px;color:#6b7280;margin:12px 0 0;">14 jours d'essai, sans carte bancaire</p>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #ECECFF;margin-top:36px;padding-top:22px;">
            <tr><td align="center">
              <p style="font-size:11px;color:#9ca3af;line-height:1.6;margin:0 0 8px;">
                Vous recevez ce mail parce que vous avez utilisé un outil gratuit sur outils.batup.fr.<br>
                BatUp · ${COMPANY_ADDRESS} · contact@batup.fr
              </p>
              <p style="font-size:11px;color:#9ca3af;margin:0;">
                <a href="{{unsubscribe}}" style="color:#9ca3af;text-decoration:underline;">Se désinscrire</a> · <a href="${ORIGIN.replace('outils.', '')}/mentions-legales" style="color:#9ca3af;text-decoration:underline;">Mentions légales</a>
              </p>
            </td></tr>
          </table>

        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

async function sendResultEmail(
  env: Env,
  to: { email: string; name: string },
  params: EmailParams,
): Promise<void> {
  const subject = `Votre résultat : ${params.toolLabel}`;
  const htmlContent = buildEmailHtml(params);

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json',
      'api-key': env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { name: SENDER_NAME, email: SENDER_EMAIL },
      to: [to],
      subject,
      htmlContent,
      tags: ['outils-gratuits', params.toolSlug],
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error('Brevo email error', res.status, detail);
    throw new Error(`Brevo email failed ${res.status}`);
  }
}

export const onRequestPost: PagesHandler<Env> = async ({ request, env }) => {
  if (!isAllowedOrigin(request)) return jsonResponse({ ok: false, error: 'Forbidden origin' }, 403);
  if (!env.BREVO_API_KEY) return serverError('BREVO_API_KEY not configured');
  if (!env.BREVO_LIST_ID) return serverError('BREVO_LIST_ID not configured');
  const listId = Number.parseInt(env.BREVO_LIST_ID, 10);
  if (!Number.isFinite(listId)) return serverError('BREVO_LIST_ID must be numeric');

  let payload: IncomingPayload;
  try {
    payload = (await request.json()) as IncomingPayload;
  } catch {
    return badRequest('Invalid JSON body');
  }

  const email = asString(payload.email)?.toLowerCase();
  const prenom = asString(payload.prenom);
  const tool = asString(payload.tool) ?? 'unknown';
  const toolLabel = asString(payload.toolLabel) ?? tool;
  const result = asString(payload.result);
  // Code créateur de la visite : seulement dans le lien d'inscription de l'e-mail, pas chez Brevo.
  const codeCreateur = asString(payload.createur);
  const createur = codeCreateur && /^[A-Z0-9]{6,10}$/.test(codeCreateur) ? codeCreateur : null;

  if (!email || !EMAIL_RX.test(email)) return badRequest('Invalid email');
  if (!prenom || prenom.length < 2) return badRequest('Invalid prenom');

  const attributes: Record<string, unknown> = {
    PRENOM: prenom,
    DERNIER_OUTIL: toolLabel,
    DERNIER_OUTIL_SLUG: tool,
    DERNIERE_UTILISATION: new Date().toISOString(),
    SOURCE: 'outils.batup.fr',
  };
  if (result) attributes.DERNIER_RESULTAT = result;

  const brevoRes = await fetch('https://api.brevo.com/v3/contacts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      accept: 'application/json',
      'api-key': env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      email,
      attributes,
      listIds: [listId],
      updateEnabled: true,
    }),
  });

  let deduped = false;
  if (!brevoRes.ok && brevoRes.status !== 204) {
    const detail = await brevoRes.text().catch(() => '');
    console.error('Brevo contact error', brevoRes.status, detail);
    if (brevoRes.status === 400 && /duplicate_parameter|already.*exist/i.test(detail)) {
      deduped = true;
    } else {
      return serverError('Brevo subscription failed');
    }
  }

  try {
    await sendResultEmail(env, { email, name: prenom }, { prenom, toolLabel, toolSlug: tool, result, createur });
  } catch (err) {
    console.error('Result email send failed', err);
  }

  return jsonResponse({ ok: true, deduped });
};

export const onRequest: PagesHandler<Env> = async () =>
  new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
