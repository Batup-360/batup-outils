import { Link } from 'wouter';
import { APP_BASE, MARKETING_BASE, signupUrl } from '@/lib/urls';
import { TOOL_COUNT } from '@/lib/tool-catalog';
import { ouvrirPreferencesCookies } from '@/lib/consent';
import { useSignupHref } from '@/lib/utm';

/**
 * Footer aligné sur batup.fr : carte anthracite arrondie avec halos violets,
 * brand block (démo, contact, WhatsApp, favoris Google), colonnes de liens de www
 * + « Outils populaires », bottom row + disclaimer.
 */

interface FooterLink {
  href: string;
  label: string;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

const W = MARKETING_BASE;

// Colonnes synchronisées avec www.batup.fr (repos/site, src/components/Footer.astro) :
// mêmes libellés, liens absolus vers www. « Outils populaires » est propre à outils.batup.fr.
const FONCTIONNALITES: FooterSection = {
  title: 'Fonctionnalités',
  links: [
    { label: 'Toutes les fonctionnalités', href: `${W}/fonctionnalites` },
    { label: 'Eva, assistante IA BTP', href: `${W}/assistant-ia-eva` },
    { label: 'Connecteur ChatGPT, Claude et Gemini', href: `${W}/connecteur-ia-chatgpt-claude` },
    { label: 'Logiciel devis bâtiment', href: `${W}/logiciel-devis-facture-batiment` },
    { label: 'Logiciel facturation BTP', href: `${W}/logiciel-devis-facture-batiment` },
    { label: 'CRM BTP & gestion commerciale', href: `${W}/crm-btp` },
    { label: 'Signature électronique BTP', href: `${W}/signature-electronique-devis-btp` },
    { label: 'Planning chantier BTP', href: `${W}/planning-chantier` },
    { label: 'Suivi de chantier en temps réel', href: `${W}/suivi-chantier` },
    { label: 'Application chantier mobile', href: `${W}/application-suivi-chantier` },
    { label: 'Pointage chantier & suivi des heures', href: `${W}/pointage-chantier` },
    { label: 'SIRH BTP : congés & paie', href: `${W}/logiciel-sirh-btp` },
    { label: 'Gestion des stocks bâtiment', href: `${W}/gestion-stocks-btp` },
    { label: 'Gestion fournisseurs BTP', href: `${W}/gestion-stocks-btp` },
    { label: 'Gestion de la sous-traitance BTP', href: `${W}/sous-traitance-btp` },
    { label: 'Réception de chantier et PV', href: `${W}/reception-chantier-pv` },
    { label: 'Suivi de rentabilité chantier', href: `${W}/rentabilite-chantier-btp` },
    { label: 'Banque et trésorerie BTP', href: `${W}/banque-tresorerie-btp` },
  ],
};

const COMPARATIFS: FooterSection = {
  title: 'Comparatifs',
  links: [
    { label: 'Comparatif logiciels BTP', href: `${W}/comparatifs-logiciels-btp` },
    { label: 'BatUp vs Batappli', href: `${W}/batup-vs-batappli` },
    { label: 'BatUp vs Extrabat', href: `${W}/batup-vs-extrabat` },
    { label: 'BatUp vs Mediabat', href: `${W}/batup-vs-mediabat` },
    { label: 'BatUp vs Batigest', href: `${W}/batup-vs-batigest` },
    { label: 'BatUp vs Obat', href: `${W}/batup-vs-obat` },
    { label: 'BatUp vs Tolteck', href: `${W}/batup-vs-tolteck` },
    { label: 'BatUp vs Vertuoza', href: `${W}/batup-vs-vertuoza` },
  ],
};

const LEGAL: FooterSection = {
  title: 'Légal',
  links: [
    { label: 'Mentions légales', href: `${W}/mentions-legales` },
    { label: 'CGU', href: `${W}/cgu` },
    { label: 'CGV', href: `${W}/cgv` },
    { label: 'Politique de confidentialité', href: `${W}/politique-de-confidentialite` },
    { label: 'Politique de cookies', href: `${W}/politique-cookies` },
  ],
};

// signupHref : celui de la page (outil) pour garder sa source ; sinon source par défaut.
const produit = (signupHref?: string): FooterSection => ({
  title: 'Produit',
  links: [
    { label: 'Tarifs', href: `${W}/tarifs-logiciel-btp` },
    { label: 'Demander une démo', href: `${W}/demander-une-demo` },
    { label: "Centre d'aide", href: `${W}/centre-aide` },
    { label: "S'inscrire", href: signupUrl('footer', signupHref) },
    { label: 'Se connecter', href: `${APP_BASE}/login` },
  ],
});

const ENTREPRISE: FooterSection = {
  title: 'Entreprise',
  links: [
    { label: 'À propos', href: `${W}/a-propos` },
    { label: 'Blog', href: `${W}/blog` },
    { label: 'Contact', href: 'mailto:contact@batup.fr' },
  ],
};

const OUTILS_POPULAIRES: FooterSection = {
  title: 'Outils populaires',
  links: [
    { href: '/calculateur-taux-horaire-btp', label: 'Taux horaire BTP' },
    { href: '/calculateur-marge-nette-coefficient-btp', label: 'Marge nette & coefficient' },
    { href: '/calculateur-tva-autoliquidation-btp', label: 'TVA autoliquidation' },
    { href: '/simulateur-decennale-btp', label: 'Garantie décennale' },
    { href: '/calculateur-situation-travaux', label: 'Situation de travaux' },
    { href: '/', label: `Voir les ${TOOL_COUNT} outils` },
  ],
};

const LINK_CLASS = 'text-sm text-white/60 transition-colors hover:text-white';

/** Lien externe du pied de page ; « S'inscrire » y reçoit les UTM de la visite (#12). */
function ExternalFooterLink({ link }: { link: FooterLink }) {
  const href = useSignupHref(link.href);
  return (
    <a href={href} className={LINK_CLASS}>
      {link.label}
    </a>
  );
}

/** Titre + liste d'une colonne ; liens relatifs = pages d'outils.batup.fr (wouter). */
function FooterColumn({ section, className = '' }: { section: FooterSection; className?: string }) {
  return (
    <div className={className}>
      <h3 className="mb-4 text-sm font-bold text-white">{section.title}</h3>
      <ul className="space-y-2.5">
        {section.links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            {link.href.startsWith('/') ? (
              <Link href={link.href} className={LINK_CLASS}>
                {link.label}
              </Link>
            ) : (
              <ExternalFooterLink link={link} />
            )}
          </li>
        ))}
        {section === LEGAL && (
          <li>
            <button type="button" onClick={ouvrirPreferencesCookies} className={`text-left ${LINK_CLASS}`}>
              Gérer les cookies
            </button>
          </li>
        )}
      </ul>
    </div>
  );
}

const SIGNUP_GRADIENT = 'linear-gradient(135deg, #BFC6F4, #7076F1, #5368EE)';

export function PublicFooter({ signupHref }: { signupHref?: string } = {}) {
  return (
    <footer className="bg-white py-8 lg:py-10">
      <div className="px-4 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-3xl text-white"
          style={{ backgroundColor: '#151515' }}
        >
          {/* Halos décoratifs */}
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(83,104,238,0.20) 0%, transparent 70%)',
            }}
          />
          <div
            className="pointer-events-none absolute -bottom-20 -left-20 h-96 w-96 rounded-full blur-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(191,198,244,0.10) 0%, transparent 70%)',
            }}
          />

          <div className="relative px-6 py-14 sm:px-10 lg:px-16 lg:py-16">
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-12 lg:gap-8">
              {/* Brand block */}
              <div className="col-span-2 lg:col-span-3">
                <a href={MARKETING_BASE} className="mb-5 inline-flex items-center gap-2">
                  <img
                    src="/assets/logo-batup-marketing.webp" width={116} height={72}
                    alt="BatUp"
                    className="h-9 w-auto"
                  />
                </a>
                <p className="mb-6 max-w-sm text-sm leading-relaxed text-white/60">
                  Les outils gratuits de la suite BatUp pour les artisans, TPE et PME du
                  bâtiment. Calculez vos taux, vos marges et vos charges en quelques
                  secondes, sans inscription.
                </p>

                {/* CTA Demander une démo */}
                <a
                  href={`${MARKETING_BASE}/demander-une-demo`}
                  className="mb-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                  style={{ background: SIGNUP_GRADIENT }}
                >
                  Demander une démo
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </a>

                {/* Contact rapide (comme www) */}
                <div className="mb-6 space-y-2.5">
                  <a
                    href="mailto:contact@batup.fr"
                    className="flex items-center gap-2.5 text-sm text-white/80 transition-colors hover:text-white"
                  >
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-sm"
                      style={{ background: SIGNUP_GRADIENT }}
                    >
                      <svg className="h-4 w-4" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </span>
                    <span>contact@batup.fr</span>
                  </a>
                  <a
                    href="https://wa.me/33684578283"
                    target="_blank"
                    rel="noopener"
                    className="flex items-center gap-2.5 text-sm text-white/80 transition-colors hover:text-white"
                  >
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-sm"
                      style={{ background: '#25D366' }}
                    >
                      <svg className="h-4 w-4" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                      </svg>
                    </span>
                    <span>Discuter sur WhatsApp</span>
                  </a>
                </div>

                {/* Favoris Google : lien simple, sans script (comme www, GoogleFavoris.astro) */}
                <a
                  href="https://www.google.com/preferences/favorites?q=batup.fr"
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:border-white/40 hover:text-white"
                >
                  <svg className="h-4 w-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                    <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" />
                  </svg>
                  <span>Ajouter Batup à vos favoris Google</span>
                </a>
              </div>

              {/* Colonnes de liens (mêmes que www) + outils populaires */}
              <FooterColumn section={FONCTIONNALITES} className="col-span-2 sm:col-span-1 lg:col-span-3" />
              <div className="lg:col-span-2">
                <FooterColumn section={COMPARATIFS} />
                <FooterColumn section={LEGAL} className="mt-8" />
              </div>
              <div className="lg:col-span-2">
                <FooterColumn section={produit(signupHref)} />
                <FooterColumn section={ENTREPRISE} className="mt-8" />
              </div>
              <FooterColumn section={OUTILS_POPULAIRES} className="lg:col-span-2" />
            </div>

            {/* Bottom row : copyright + trust signals */}
            <div className="mt-12 flex flex-col items-start gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs text-white/40">
                © {new Date().getFullYear()} BatUp — Tous droits réservés
              </span>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/40">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-flex h-3 w-4 shrink-0 overflow-hidden rounded-sm border border-white/20">
                    <span className="h-full w-1/3" style={{ background: '#0055A4' }} />
                    <span className="h-full w-1/3 bg-white" />
                    <span className="h-full w-1/3" style={{ background: '#EF4135' }} />
                  </span>
                  Hébergé en France
                </span>
                <span className="hidden h-3 w-px bg-white/15 sm:inline-block" />
                <span>Conçu par un pro du BTP</span>
                <span className="hidden h-3 w-px bg-white/15 sm:inline-block" />
                <span>Compatible facture électronique 2026</span>
              </div>
            </div>

            {/* Disclaimer outils */}
            <p className="mt-6 border-t border-white/5 pt-4 text-[11px] leading-relaxed text-white/35">
              Calculs fournis à titre indicatif sur la base des informations saisies — ne
              se substituent pas à un conseil comptable, juridique ou fiscal.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
