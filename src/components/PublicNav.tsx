import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link } from 'wouter';
import { APP_BASE, MARKETING_BASE, signupUrl } from '@/lib/urls';
import { useSignupHref } from '@/lib/utm';
import { TOOL_COUNT } from '@/lib/tool-catalog';

/**
 * Barre de navigation : même structure et mêmes libellés que www.batup.fr
 * (repos/site, src/components/Navbar.astro). Liens vers www en absolu ; liens
 * internes à outils.batup.fr en relatif (wouter).
 *
 * Desktop : Nouveauté · Fonctionnalités · Pour qui ? · Ressources (méga-menus) ·
 * Nos tarifs · Demander une démo · Se connecter · Essayer gratuitement.
 * Méga-menus : bouton disclosure (clic, Entrée, Espace, aria-expanded), survol =
 * aperçu, Échap referme et rend le focus au bouton, clic ailleurs referme.
 */

const SIGNUP_GRADIENT = 'linear-gradient(180deg, #BFC6F4 0%, #7076F1 50%, #5368EE 100%)';
const ICON_BG = 'linear-gradient(135deg, #ECECFF 0%, #E0E3FA 100%)';

interface NavItem {
  label: string;
  desc: string;
  href: string;
  icon: string; // tracé SVG (stroke, style Heroicons)
}

interface NavCategory {
  title: string;
  description: string;
  links: NavItem[];
}

const W = MARKETING_BASE;

// === Fonctionnalités : synchronisé avec Navbar.astro (megaMenu) ===
const FONCTIONNALITES: NavCategory[] = [
  {
    title: 'Gestion commerciale',
    description: 'Centralisez vos clients, automatisez vos devis et factures, et boostez vos ventes.',
    links: [
      {
        label: 'Eva, assistant IA',
        desc: "L'assistante virtuelle du bâtiment : devis vocaux, relances, recherche.",
        href: `${W}/assistant-ia-eva`,
        icon: 'M13 10V3L4 14h7v7l9-11h-7z',
      },
      {
        label: 'Devis et Factures',
        desc: 'Créez vos devis en un clic et gérez vos factures sans effort.',
        href: `${W}/logiciel-devis-facture-batiment`,
        icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      },
      {
        label: 'CRM – Gestion commerciale',
        desc: 'Ne perdez plus aucun client, du premier contact à la signature.',
        href: `${W}/crm-btp`,
        icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
      },
      {
        label: 'Signature électronique',
        desc: 'Offrez à vos clients un espace clair pour suivre leur projet.',
        href: `${W}/signature-electronique-devis-btp`,
        icon: 'M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z',
      },
    ],
  },
  {
    title: 'Chantier et équipes',
    description: 'Planifiez vos chantiers, répartissez vos équipes et suivez l’avancement.',
    links: [
      {
        label: 'Planning chantier',
        desc: 'Vue Gantt, glisser-déposer et application mobile pour vos équipes.',
        href: `${W}/planning-chantier`,
        icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
      },
      {
        label: 'Suivi de chantier',
        desc: 'Suivez l’avancement, les retards et les tâches en temps réel.',
        href: `${W}/suivi-chantier`,
        icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
      },
      {
        label: 'Application chantier',
        desc: 'Web app mobile : pointage, photos, planning du jour pour vos équipes.',
        href: `${W}/application-suivi-chantier`,
        icon: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z',
      },
      {
        label: 'Pointage chantier',
        desc: 'Pointage en 1 clic, export paie Sage / EBP, conforme légalement.',
        href: `${W}/pointage-chantier`,
        icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      },
      {
        label: 'SIRH BTP : congés & paie',
        desc: 'Soldes CP/RTT temps réel, déclaration CIBTP, export SILAE enrichi.',
        href: `${W}/logiciel-sirh-btp`,
        icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
      },
      {
        label: 'Stocks & fournisseurs',
        desc: 'Stocks temps réel, bons de commande, base fournisseurs.',
        href: `${W}/gestion-stocks-btp`,
        icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
      },
      {
        label: 'Sous-traitance',
        desc: 'Lots confiés depuis le devis, qui fait quoi et impact sur la marge.',
        href: `${W}/sous-traitance-btp`,
        icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
      },
      {
        label: 'Réception et PV',
        desc: 'Réserves en photo, PV signé sur place ou à distance, levée suivie.',
        href: `${W}/reception-chantier-pv`,
        icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      },
    ],
  },
  {
    title: 'Finance et rentabilité',
    description: 'Suivez vos marges et paiements en temps réel.',
    links: [
      {
        label: 'Suivi de la rentabilité',
        desc: 'Suivez vos marges et gardez le contrôle sur chaque chantier.',
        href: `${W}/rentabilite-chantier-btp`,
        icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6',
      },
      {
        label: 'Banque et trésorerie',
        desc: 'Comptes connectés, factures rapprochées, TVA et trésorerie prévisionnelle.',
        href: `${W}/banque-tresorerie-btp`,
        icon: 'M3 10h18M5 10v10m4-10v10m6-10v10m4-10v10M3 20h18M12 3l9 5H3l9-5z',
      },
    ],
  },
];

// === Pour qui ? : synchronisé avec Navbar.astro (metiersMenu) ===
const METIERS: NavCategory[] = [
  {
    title: 'Plomberie, chauffage & énergies',
    description: 'Chauffagistes, plombiers, installateurs PAC et photovoltaïque.',
    links: [
      {
        label: 'Chauffagiste',
        desc: 'Devis PAC, contrats d’entretien, RGE/Qualigaz intégrés.',
        href: `${W}/logiciel-chauffagiste`,
        icon: 'M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.24 17 7.343 19 11 21 14.5 21 16a4 4 0 01-3.343 2.657z',
      },
      {
        label: 'Plombier',
        desc: 'Devis salle de bain, dépannages urgence, app mobile.',
        href: `${W}/logiciel-plombier`,
        icon: 'M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z',
      },
      {
        label: 'Énergies renouvelables',
        desc: 'PAC, géothermie, biomasse : devis, primes, SAV.',
        href: `${W}/logiciel-energies-renouvelables`,
        icon: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z',
      },
      {
        label: 'Photovoltaïque',
        desc: 'Devis solaire, dimensionnement, prime autoconsommation.',
        href: `${W}/logiciel-photovoltaique`,
        icon: 'M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5z M4 9h16 M4 13h16 M9 5v14 M14 5v14',
      },
    ],
  },
  {
    title: 'Second œuvre',
    description: 'Électriciens, peintres, plaquistes, carreleurs, menuisiers : devis et planning.',
    links: [
      {
        label: 'Électricien',
        desc: 'Devis tableaux, certifications Consuel, suivi matériel.',
        href: `${W}/logiciel-electricien`,
        icon: 'M13 10V3L4 14h7v7l9-11h-7z',
      },
      {
        label: 'Peintre',
        desc: 'Devis surface, métrages auto, planning chantiers multiples.',
        href: `${W}/logiciel-peintre`,
        icon: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343',
      },
      {
        label: 'Plaquiste',
        desc: 'Devis au m² cloisons & faux plafonds, calcul plaques BA13.',
        href: `${W}/logiciel-plaquiste`,
        icon: 'M4 5h16v14H4V5zm0 7h16M11 5v14',
      },
      {
        label: 'Carreleur',
        desc: 'Devis au m², calcul pertes, gestion stocks faïence.',
        href: `${W}/logiciel-carreleur`,
        icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
      },
      {
        label: 'Menuisier',
        desc: 'Devis sur-mesure, suivi fabrication, pose et SAV.',
        href: `${W}/logiciel-menuisier`,
        icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
      },
    ],
  },
  {
    title: 'Gros œuvre & entreprise générale',
    description: 'Maçons, couvreurs, paysagistes, entreprises générales du bâtiment.',
    links: [
      {
        label: 'Maçon',
        desc: 'Devis gros œuvre, suivi heures équipes, photos chantier.',
        href: `${W}/logiciel-macon`,
        icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
      },
      {
        label: 'Couvreur',
        desc: 'Devis surface toiture, photos avant/après, sécurité.',
        href: `${W}/logiciel-couvreur`,
        icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
      },
      {
        label: 'Paysagiste',
        desc: 'Devis aménagement, contrats d’entretien, matériel.',
        href: `${W}/logiciel-paysagiste`,
        icon: 'M12 2v6m0 0c-3 0-5 2-5 5s2 5 5 5 5-2 5-5-2-5-5-5zm0 11v9M5 22h14',
      },
      {
        label: 'Entreprise générale du bâtiment',
        desc: 'Pilotage multi-corps de métiers, sous-traitants, marges.',
        href: `${W}/logiciel-entreprise-generale-batiment`,
        icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
      },
    ],
  },
];

// === Ressources : synchronisé avec Navbar.astro (ressourcesMenu + ressourcesSecondary) ===
const RESSOURCES_MAIN: NavItem[] = [
  {
    label: 'Comparatifs logiciels BTP',
    desc: 'BatUp vs Batappli, Obat, Vertuoza... pour choisir en connaissance de cause.',
    href: `${W}/comparatifs-logiciels-btp`,
    icon: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
  },
  {
    label: 'Boîte à outils',
    desc: `${TOOL_COUNT} calculateurs et simulateurs gratuits, sans inscription.`,
    href: '/',
    icon: 'M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z',
  },
  {
    label: 'Nouveautés',
    desc: 'Toutes les améliorations produit ce mois-ci, mises à jour en continu.',
    href: `${W}/nouveautes`,
    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
  },
  {
    label: 'Facturation électronique 2026',
    desc: 'Réforme en cours : réception obligatoire depuis septembre 2026, émission en 2027 pour les PME.',
    href: `${W}/facturation-electronique-btp`,
    icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  },
];

const RESSOURCES_SECONDARY: NavItem[] = [
  {
    label: 'Blog',
    desc: 'Conseils, retours d’expérience et actualités du BTP.',
    href: `${W}/blog`,
    icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  },
  {
    label: 'Centre d’aide',
    desc: 'Guides, FAQ et tutos pour bien démarrer avec BatUp.',
    href: `${W}/centre-aide`,
    icon: 'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093M12 17h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
];

const SIMPLE_LINKS = [
  { label: 'Nos tarifs', href: `${W}/tarifs-logiciel-btp` },
  { label: 'Demander une démo', href: `${W}/demander-une-demo` },
];

type MenuId = 'fonctionnalites' | 'metiers' | 'ressources';

/** Lien interne (wouter, relatif) ou vers www (absolu). */
function NavAnchor({
  href,
  className,
  onNavigate,
  children,
}: {
  href: string;
  className: string;
  onNavigate: () => void;
  children: ReactNode;
}) {
  return href.startsWith('/') ? (
    <Link href={href} className={className} onClick={onNavigate}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className} onClick={onNavigate}>
      {children}
    </a>
  );
}

function StrokeIcon({ d, className }: { d: string; className: string }) {
  return (
    <svg className={className} aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={d} />
    </svg>
  );
}

/** Entrée de méga-menu desktop (icône + libellé + description). */
function MegaLink({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  return (
    <NavAnchor
      href={item.href}
      onNavigate={onNavigate}
      className="group -mx-2 flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-gray-50"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600/10 text-brand-600 transition-colors group-hover:bg-brand-600/15">
        <StrokeIcon d={item.icon} className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold text-gray-900 transition-colors group-hover:text-brand-600">{item.label}</div>
        <div className="mt-0.5 text-xs text-gray-500">{item.desc}</div>
      </div>
    </NavAnchor>
  );
}

/** Entrée du menu mobile. */
function MobileLink({ item, onNavigate }: { item: NavItem; onNavigate: () => void }) {
  return (
    <NavAnchor
      href={item.href}
      onNavigate={onNavigate}
      className="flex items-start gap-3 rounded-lg p-2.5 transition-colors hover:bg-gray-50"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600/10 text-brand-600">
        <StrokeIcon d={item.icon} className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-tight text-gray-900">{item.label}</p>
        <p className="mt-0.5 text-[11px] leading-snug text-gray-500">{item.desc}</p>
      </div>
    </NavAnchor>
  );
}

const ARROW_RIGHT = 'M13 7l5 5m0 0l-5 5m5-5H6';
const PANEL_SCROLL = 'max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain';

interface PublicNavProps {
  signupHref?: string;
  loginHref?: string;
}

export function PublicNav({
  signupHref = `${APP_BASE}/signup`,
  loginHref = `${APP_BASE}/login`,
}: PublicNavProps) {
  const signupDesktop = useSignupHref(signupUrl('navbar', signupHref));
  const signupMobile = useSignupHref(signupUrl('navbar-mobile', signupHref));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAcc, setMobileAcc] = useState<Record<MenuId, boolean>>({
    fonctionnalites: false,
    metiers: false,
    ressources: false,
  });
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const pinned = useRef(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Partial<Record<MenuId, HTMLButtonElement | null>>>({});
  const menuRef = useRef<HTMLDialogElement>(null);
  const menuCloseRef = useRef<HTMLButtonElement>(null);

  // Menu mobile = <dialog> natif ouvert avec showModal() : page derrière inerte,
  // Échap et retour du focus sur le bouton burger gérés par le navigateur.
  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    if (mobileOpen && !menu.open) {
      menu.showModal();
      menuCloseRef.current?.focus();
    } else if (!mobileOpen && menu.open) {
      menu.close();
    }
  }, [mobileOpen]);

  function cancelHide() {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }
  function closeMenu() {
    cancelHide();
    pinned.current = false;
    setOpenMenu(null);
  }
  /** Survol : aperçu (un autre panneau ouvert se referme). */
  function previewMenu(id: MenuId) {
    cancelHide();
    if (openMenu !== id) pinned.current = false;
    setOpenMenu(id);
  }
  function scheduleHide() {
    if (pinned.current) return;
    cancelHide();
    hideTimer.current = setTimeout(() => setOpenMenu(null), 200);
  }
  /** Clic / Entrée / Espace : épingle le panneau ; second clic : le ferme. */
  function toggleMenu(id: MenuId) {
    cancelHide();
    if (openMenu === id && pinned.current) {
      closeMenu();
    } else {
      pinned.current = true;
      setOpenMenu(id);
    }
  }

  // Panneau ouvert : Échap le referme (focus rendu au bouton), clic hors de la barre aussi.
  useEffect(() => {
    if (!openMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const btn = btnRefs.current[openMenu];
      closeMenu();
      btn?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!barRef.current?.contains(e.target as Node)) closeMenu();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [openMenu]);

  useEffect(() => () => cancelHide(), []);

  /**
   * Bouton + panneau d'un méga-menu. Le panneau suit le bouton dans le DOM : Tab y entre
   * naturellement. Fonction de rendu (pas un composant) : le bouton n'est pas remonté à
   * chaque rendu, il garde donc le focus clavier.
   */
  function megaMenu(id: MenuId, label: ReactNode, children: ReactNode) {
    const open = openMenu === id;
    return (
      <div
        key={id}
        onMouseEnter={() => previewMenu(id)}
        onMouseLeave={scheduleHide}
        onBlur={(e) => {
          // Le focus quitte le bouton et le panneau : on referme.
          const next = e.relatedTarget as Node | null;
          if (open && next && !e.currentTarget.contains(next)) closeMenu();
        }}
      >
        <button
          ref={(el) => {
            btnRefs.current[id] = el;
          }}
          type="button"
          aria-expanded={open}
          aria-controls={`nav-${id}`}
          onClick={() => toggleMenu(id)}
          className="flex items-center gap-1 text-sm font-medium text-white/70 transition-colors hover:text-white"
        >
          {label}
          <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        <div id={`nav-${id}`} hidden={!open}>
          {children}
        </div>
      </div>
    );
  }

  function categoryColumn(cat: NavCategory) {
    return (
      <>
        <h3 className="mb-1 text-base font-bold text-gray-900">{cat.title}</h3>
        <p className="mb-5 border-b border-gray-100 pb-4 text-xs text-gray-500">{cat.description}</p>
        <div className="space-y-2">
          {cat.links.map((item) => (
            <MegaLink key={item.href} item={item} onNavigate={closeMenu} />
          ))}
        </div>
      </>
    );
  }

  function toggleAcc(id: MenuId) {
    setMobileAcc((s) => ({ ...s, [id]: !s[id] }));
  }
  const closeMobile = () => setMobileOpen(false);

  function mobileAccordion(id: MenuId, label: ReactNode, children: ReactNode) {
    const open = mobileAcc[id];
    return (
      <div key={id} className="border-b border-gray-100">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`m-acc-${id}`}
          onClick={() => toggleAcc(id)}
          className="flex w-full items-center justify-between px-2 py-4 text-left"
        >
          <span className="text-base font-semibold text-gray-900">{label}</span>
          <ChevronDown aria-hidden="true" className={`h-5 w-5 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        <div
          id={`m-acc-${id}`}
          hidden={!open}
          className="mb-3 space-y-4 rounded-2xl border border-gray-100 bg-white p-3 pb-4 shadow-sm"
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <nav className="sticky top-0 z-50 bg-transparent py-2 px-4 sm:px-6 lg:px-8" id="navbar">
      <div
        ref={barRef}
        className="relative mx-auto max-w-7xl rounded-2xl border border-white/10 px-5 shadow-md backdrop-blur-xl sm:px-6 lg:px-8"
        style={{ backgroundColor: '#151515' }}
      >
        <div className="flex h-12 items-center justify-between lg:h-14">
          <a href={MARKETING_BASE} className="flex shrink-0 items-center gap-2">
            <img src="/assets/logo-batup-marketing.webp" width={116} height={72} alt="BatUp" className="h-9 w-auto" />
          </a>

          <div className="hidden items-center gap-5 whitespace-nowrap lg:flex xl:gap-7">
            {/* Nouveauté : page connecteur IA sur batup.fr */}
            <a
              href={`${W}/connecteur-ia-chatgpt-claude`}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[rgba(169,174,247,0.45)] px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              style={{ background: 'linear-gradient(135deg, rgba(139,111,232,0.35), rgba(83,104,238,0.25))' }}
            >
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A9AEF7] opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#8B91F2]" /></span>
              Nouveauté
            </a>

            {/* Fonctionnalités : méga-menu pleine largeur de la barre */}
            {megaMenu(
              'fonctionnalites',
              'Fonctionnalités',
              <div className="absolute left-0 right-0 top-full z-50 px-0 pt-2">
                <div className={`rounded-2xl border border-gray-100 bg-white px-6 py-8 shadow-2xl ${PANEL_SCROLL}`}>
                  <div className="grid grid-cols-3 gap-10 whitespace-normal">
                    {FONCTIONNALITES.map((cat, i) => (
                      <div key={cat.title}>
                        {categoryColumn(cat)}
                        {i === 0 && (
                          <a
                            href={`${W}/assistant-ia-eva`}
                            onClick={closeMenu}
                            className="group/eva relative mt-6 block overflow-hidden rounded-2xl border border-white/15 p-5 transition-all hover:shadow-2xl"
                            style={{ background: 'linear-gradient(160deg, #15091F 0%, #1F1442 45%, #2A1A5C 100%)' }}
                          >
                            <div
                              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full blur-3xl"
                              style={{ background: 'radial-gradient(circle, rgba(255,205,185,0.40) 0%, rgba(224,179,240,0.20) 50%, transparent 75%)' }}
                            />
                            <div className="relative mb-3 flex items-start gap-3">
                              <div
                                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
                                style={{ background: 'linear-gradient(135deg, #7076F1, #5368EE)' }}
                              >
                                <StrokeIcon d="M13 10V3L4 14h7v7l9-11h-7z" className="h-5 w-5" />
                              </div>
                              <div className="min-w-0">
                                <div className="mb-1 flex items-center gap-1.5">
                                  <span
                                    className="inline-flex items-center justify-center rounded-full px-1.5 py-0.5 text-[9px] font-extrabold text-gray-900"
                                    style={{ background: 'linear-gradient(135deg, #FFD1E0 0%, #E7FBBC 40%, #BFC6F4 100%)' }}
                                  >
                                    EXCLU
                                  </span>
                                  <p className="text-[10px] font-semibold uppercase tracking-wider text-white/55">Nouveauté · Eva</p>
                                </div>
                                <p className="text-sm font-extrabold leading-tight text-white">L’assistante virtuelle de BatUp pour le bâtiment</p>
                                <p className="mt-0.5 text-[11px] text-white/55">Devis vocaux, relances auto, recherche en 1 question.</p>
                              </div>
                            </div>
                            <span
                              className="relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white transition-all group-hover/eva:gap-2"
                              style={{ background: 'linear-gradient(135deg, #7076F1, #5368EE)' }}
                            >
                              Découvrir Eva
                              <StrokeIcon d={ARROW_RIGHT} className="h-3 w-3" />
                            </span>
                          </a>
                        )}
                        {i === FONCTIONNALITES.length - 1 && (
                          <a
                            href={`${W}/demander-une-demo`}
                            onClick={closeMenu}
                            className="group/cta relative mt-6 block overflow-hidden rounded-2xl p-5 transition-shadow hover:shadow-xl"
                            style={{ backgroundColor: '#151515' }}
                          >
                            <div
                              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl"
                              style={{ background: 'radial-gradient(circle, rgba(112,118,241,0.45) 0%, transparent 70%)' }}
                            />
                            <div className="relative mb-3">
                              <p className="text-sm font-semibold leading-tight text-white">Découvrez le logiciel BatUp en live</p>
                              <p className="mt-0.5 text-[11px] text-white/60">Démo personnalisée avec un expert du BTP, en 20&nbsp;minutes.</p>
                            </div>
                            <span className="relative inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors group-hover/cta:bg-white/15">
                              Demander une démo
                            </span>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex justify-center border-t border-gray-100 pt-5">
                    <a
                      href={`${W}/fonctionnalites`}
                      onClick={closeMenu}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-all hover:gap-2"
                    >
                      Voir toutes les fonctionnalités
                      <StrokeIcon d={ARROW_RIGHT} className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Pour qui ? : méga-menu pleine largeur de la barre */}
            {megaMenu(
              'metiers',
              <>Pour qui&nbsp;?</>,
              <div className="absolute left-0 right-0 top-full z-50 pt-2">
                <div className={`rounded-2xl border border-gray-100 bg-white px-6 py-8 shadow-2xl ${PANEL_SCROLL}`}>
                  <div className="grid grid-cols-3 gap-10 whitespace-normal">
                    {METIERS.map((cat, i) => (
                      <div key={cat.title}>
                        {categoryColumn(cat)}
                        {i === 0 && (
                          <div className="relative mt-6 block overflow-hidden rounded-2xl p-5" style={{ backgroundColor: '#151515' }}>
                            <div
                              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl"
                              style={{ background: 'radial-gradient(circle, rgba(112,118,241,0.45) 0%, transparent 70%)' }}
                            />
                            <div className="relative">
                              {/* Note : même libellé que www (site, src/data/googleReviews.ts). */}
                              <p className="mb-1 text-sm font-semibold leading-tight text-white">5/5 sur Google</p>
                              <p className="mb-2.5 text-[11px] text-white/60">Conçu par un pro du BTP, pour les pros du BTP.</p>
                              <a
                                href={`${W}/#temoignages`}
                                onClick={closeMenu}
                                className="relative inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/15"
                              >
                                Voir les témoignages
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Ressources : 4 entrées + 2 secondaires + card outil le plus utilisé */}
            {megaMenu(
              'ressources',
              'Ressources',
              <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2">
                <div className={`w-[820px] max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white px-5 py-6 shadow-2xl ${PANEL_SCROLL}`}>
                  <div className="grid grid-cols-2 gap-6 whitespace-normal">
                    <div className="space-y-1">
                      {RESSOURCES_MAIN.map((item) => (
                        <NavAnchor
                          key={item.href}
                          href={item.href}
                          onNavigate={closeMenu}
                          className="group flex items-start gap-4 rounded-xl p-4 transition-colors hover:bg-gray-50"
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ background: ICON_BG }}>
                            <StrokeIcon d={item.icon} className="h-5 w-5 text-brand-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-base font-semibold text-gray-900 transition-colors group-hover:text-brand-600">{item.label}</div>
                            <div className="mt-0.5 text-sm text-gray-500">{item.desc}</div>
                          </div>
                        </NavAnchor>
                      ))}
                    </div>

                    <div className="flex flex-col gap-2">
                      {RESSOURCES_SECONDARY.map((item) => (
                        <a
                          key={item.href}
                          href={item.href}
                          onClick={closeMenu}
                          className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-gray-50"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ background: ICON_BG }}>
                            <StrokeIcon d={item.icon} className="h-4 w-4 text-brand-600" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold leading-tight text-gray-900 transition-colors group-hover:text-brand-600">
                              {item.label}
                            </div>
                            <div className="mt-0.5 truncate text-[11px] leading-tight text-gray-500">{item.desc}</div>
                          </div>
                        </a>
                      ))}

                      {/* Card Outil le plus utilisé */}
                      <Link
                        href="/calculateur-taux-horaire-btp"
                        className="group/featured relative mt-1 block overflow-hidden rounded-xl border border-brand-600/20 p-4 transition-all hover:border-brand-600/40 hover:shadow-lg"
                        style={{ background: 'linear-gradient(135deg, #FFFFFF 0%, #F5F3FF 60%, #EFFDDA 100%)' }}
                        onClick={closeMenu}
                      >
                        <div
                          className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full blur-3xl"
                          style={{ background: 'radial-gradient(circle, rgba(231,251,188,0.85) 0%, transparent 70%)' }}
                        />
                        <div
                          className="pointer-events-none absolute -bottom-8 -left-8 h-24 w-24 rounded-full blur-3xl"
                          style={{ background: 'radial-gradient(circle, rgba(191,198,244,0.8) 0%, transparent 70%)' }}
                        />
                        <div className="relative flex items-start gap-3">
                          <div
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                            style={{ background: 'linear-gradient(135deg, #BFC6F4, #5368EE)' }}
                          >
                            <StrokeIcon d={RESSOURCES_MAIN[1].icon} className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="inline-block text-[9px] font-bold uppercase leading-none tracking-wider text-brand-600">
                              Outil le plus utilisé
                            </span>
                            <p className="mt-1 text-sm font-bold leading-tight text-gray-900">Calculateur taux horaire BTP</p>
                            <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 transition-all group-hover/featured:gap-2">
                              Essayer
                              <StrokeIcon d="M17 8l4 4m0 0l-4 4m4-4H3" className="h-3 w-3" />
                            </span>
                          </div>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {SIMPLE_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`text-sm font-medium text-white/70 transition-colors hover:text-white ${
                  link.href.endsWith('/demander-une-demo') ? 'hidden 2xl:inline' : ''
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="hidden shrink-0 items-center gap-3 whitespace-nowrap lg:flex">
            <a
              href={loginHref}
              className="hidden text-sm font-medium text-white/70 transition-colors hover:text-white xl:inline"
            >
              Se connecter
            </a>
            <a
              href={signupDesktop}
              className="inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#7076F1]/25 xl:px-5"
              style={{ background: SIGNUP_GRADIENT }}
            >
              Essayer gratuitement
            </a>
          </div>

          <button
            type="button"
            className="rounded-lg p-2 text-white transition-colors hover:bg-white/10 lg:hidden"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Menu mobile : <dialog> modal (toujours rendu, ouvert par showModal) */}
      <dialog
        ref={menuRef}
        id="mobile-menu"
        aria-label="Menu"
        onClose={closeMobile}
        className="m-0 h-full max-h-none w-full max-w-none bg-transparent p-0"
      >
        <div className="flex h-full flex-col overflow-x-hidden">
          <div
            className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-4"
            style={{ backgroundColor: '#151515' }}
          >
            <a href={MARKETING_BASE} onClick={closeMobile}>
              <img src="/assets/logo-batup-marketing.webp" width={116} height={72} alt="BatUp" className="h-8 w-auto" />
            </a>
            <button
              ref={menuCloseRef}
              type="button"
              className="rounded-lg p-2 text-white hover:bg-white/10"
              aria-label="Fermer le menu"
              onClick={closeMobile}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="flex-1 space-y-1 overflow-y-auto bg-white px-4 py-4 pb-24">
            <a
              href={`${W}/connecteur-ia-chatgpt-claude`}
              className="mb-3 flex items-center gap-2 rounded-xl border border-[rgba(83,104,238,0.25)] px-3 py-3 text-base font-semibold text-gray-900"
              style={{ background: 'linear-gradient(135deg, #F1EEFD, #E8EAFD)' }}
              onClick={closeMobile}
            >
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A9AEF7] opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#5368EE]" /></span>
              Nouveauté : ChatGPT, Claude, Gemini
            </a>

            {mobileAccordion(
              'fonctionnalites',
              'Fonctionnalités',
              <>
              {FONCTIONNALITES.map((cat) => (
                <div key={cat.title}>
                  <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">{cat.title}</p>
                  <div className="space-y-1">
                    {cat.links.map((item) => (
                      <MobileLink key={item.href} item={item} onNavigate={closeMobile} />
                    ))}
                  </div>
                </div>
              ))}
              <a
                href={`${W}/fonctionnalites`}
                onClick={closeMobile}
                className="flex items-center justify-center gap-1.5 rounded-lg p-2.5 text-sm font-semibold text-brand-600 transition-colors hover:bg-gray-50"
              >
                Voir toutes les fonctionnalités
                <StrokeIcon d={ARROW_RIGHT} className="h-4 w-4" />
              </a>
            </>
            )}

            {mobileAccordion(
              'metiers',
              <>Pour qui&nbsp;?</>,
              <>
              {METIERS.map((cat) => (
                <div key={cat.title}>
                  <p className="mb-2 px-2 text-[11px] font-bold uppercase tracking-wider text-gray-400">{cat.title}</p>
                  <div className="space-y-1">
                    {cat.links.map((item) => (
                      <MobileLink key={item.href} item={item} onNavigate={closeMobile} />
                    ))}
                  </div>
                </div>
              ))}
            </>
            )}

            {mobileAccordion(
              'ressources',
              'Ressources',
              <>
              <div className="space-y-1">
                {[...RESSOURCES_MAIN, ...RESSOURCES_SECONDARY].map((item) => (
                  <MobileLink key={item.href} item={item} onNavigate={closeMobile} />
                ))}
              </div>
            </>
            )}

            <div className="pt-3">
              {SIMPLE_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="block rounded-lg px-2 py-3 text-base font-semibold text-gray-900 hover:bg-gray-50"
                  onClick={closeMobile}
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="mt-3 flex flex-col gap-3 border-t border-gray-100 pt-5">
              <a
                href={loginHref}
                className="inline-flex w-full items-center justify-center rounded-full border-2 border-gray-900 bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition-all hover:bg-gray-50"
                onClick={closeMobile}
              >
                Se connecter
              </a>
              <a
                href={signupMobile}
                className="inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold text-white"
                style={{ background: SIGNUP_GRADIENT }}
                onClick={closeMobile}
              >
                S'inscrire gratuitement
              </a>
            </div>
          </div>
        </div>
      </dialog>
    </nav>
  );
}
