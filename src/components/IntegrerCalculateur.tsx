import { useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import { EMBED_SLUGS } from '@/lib/embed-slugs';
import { widgetSnippet } from '@/lib/widget';
import { trackEvent } from '@/lib/analytics';

/**
 * Bloc « Intégrer ce calculateur sur votre site » des pages d'outils.
 * Affiché seulement pour les outils qui ont un shell /embed/<slug>.
 * Le code fourni : une iframe vers /embed/<slug>?site=1 + une ligne de crédit
 * avec un lien de marque vers la page de l'outil (voir src/lib/widget.ts).
 */
export function IntegrerCalculateur({ slug, titre }: { slug: string; titre: string }) {
  const [copie, setCopie] = useState(false);
  if (!EMBED_SLUGS.includes(slug)) return null;
  const code = widgetSnippet(slug, titre);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopie(true);
      trackEvent('widget_code_copie', { outil: slug });
      window.setTimeout(() => setCopie(false), 2500);
    } catch {
      setCopie(false);
    }
  };

  return (
    <section className="bg-white pb-16 lg:pb-20" aria-labelledby="integrer-titre">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600/10 text-brand-600">
              <Code2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 id="integrer-titre" className="text-xl font-bold text-gray-900 sm:text-2xl">
              Intégrez ce calculateur sur votre site
            </h2>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-600 sm:text-base">
            Fédération, association, formateur, blog du bâtiment : copiez ce code et collez-le dans
            votre page. Le calculateur s'affiche chez vous, gratuit, sans publicité ni collecte
            d'adresse e-mail, et reste à jour tout seul.
          </p>
          <pre className="mt-5 overflow-x-auto whitespace-pre-wrap break-all rounded-xl border border-gray-200 bg-white p-4 text-xs leading-relaxed text-gray-800">
            <code>{code}</code>
          </pre>
          <button
            type="button"
            onClick={copier}
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-gray-900 px-5 text-sm font-semibold text-white transition hover:bg-black"
          >
            {copie ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copie ? 'Code copié' : 'Copier le code'}
          </button>
        </div>
      </div>
    </section>
  );
}
