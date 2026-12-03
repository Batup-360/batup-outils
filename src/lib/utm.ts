import { useEffect, useState } from 'react';
import { APP_BASE } from './urls';

/**
 * UTM de l'arrivée → boutons d'inscription (#12).
 *
 * Le visiteur arrive sur un calculateur avec `?utm_source=facebook&utm_campaign=…`, puis clique
 * vers `app.batup.fr/signup?source=<outil>` : sans ce module, les `utm_*` étaient perdus et on ne
 * savait pas quelle campagne avait produit l'inscription. On les garde le temps de la visite
 * (sessionStorage, aucun cookie) et on les ajoute à chaque lien d'inscription, sans toucher à
 * `source` (l'outil reste la source ; l'UTM dit d'où vient le visiteur).
 */
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;
export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;

const STORAGE_KEY = 'batup_outils_utm';
const MAX_LEN = 100;

type Store = Pick<Storage, 'getItem' | 'setItem'>;

function session(): Store | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  } catch {
    return null; // stockage bloqué (navigation privée stricte)
  }
}

/**
 * UTM présents dans une query string (valeurs vides ignorées, longueur bornée). Une valeur qui
 * contient « @ » ou « ＠ » est écartée : une adresse e-mail ne doit jamais partir dans l'URL de l'ERP.
 */
export function parseUtm(search: string): Utm {
  const p = new URLSearchParams(search);
  const utm: Utm = {};
  for (const k of UTM_KEYS) {
    const v = p.get(k)?.trim().slice(0, MAX_LEN);
    if (v && !/[@＠]/.test(v)) utm[k] = v;
  }
  return utm;
}

/** À l'arrivée : garde les UTM de l'URL pour la visite. Une URL sans UTM ne les efface pas. */
export function captureUtm(search: string, store: Store | null = session()): void {
  const utm = parseUtm(search);
  if (!store || Object.keys(utm).length === 0) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(utm));
  } catch {
    /* quota ou stockage bloqué : l'attribution reste au mieux */
  }
}

export function readUtm(store: Store | null = session()): Utm {
  try {
    const raw = store?.getItem(STORAGE_KEY);
    return raw ? parseUtm(new URLSearchParams(JSON.parse(raw) as Record<string, string>).toString()) : {};
  } catch {
    return {};
  }
}

/**
 * Ajoute les UTM à un lien d'inscription ERP (`${APP_BASE}/signup…`). Tout autre lien est rendu
 * tel quel ; un paramètre déjà présent dans le lien (dont `source`) n'est jamais remplacé.
 */
export function withUtm(href: string, utm: Utm): string {
  if (!href.startsWith(`${APP_BASE}/signup`)) return href;
  const entries = Object.entries(utm).filter(([, v]) => v);
  if (entries.length === 0) return href;
  const url = new URL(href);
  for (const [k, v] of entries) if (!url.searchParams.has(k)) url.searchParams.set(k, v as string);
  return url.toString();
}

/**
 * Lien d'inscription avec les UTM de la visite. Premier rendu = lien d'origine (identique au HTML
 * pré-rendu, pas d'écart d'hydratation), puis UTM ajoutés après le montage.
 */
export function useSignupHref(href: string): string {
  const [out, setOut] = useState(href);
  useEffect(() => {
    captureUtm(window.location.search);
    setOut(withUtm(href, readUtm()));
  }, [href]);
  return out;
}
