import { PublicToolLayout } from '@/components/PublicToolLayout';
import { PenalitesRetardCalculator } from '@/components/PenalitesRetardCalculator';
import { penalitesRetardCopy } from '@/content/penalites-retard-copy';
import { penalitesRetardFAQ } from '@/content/penalites-retard-faq';
import { APP_BASE, siteOrigin } from '@/lib/urls';

export default function CalculateurPenalitesRetard() {
  const base = siteOrigin();
  const canonicalUrl = `${base}${penalitesRetardCopy.seo.canonicalPath}`;
  return (
    <PublicToolLayout
      seo={{
        title: penalitesRetardCopy.seo.title,
        description: penalitesRetardCopy.seo.description,
        canonicalUrl,
      }}
      webApplicationName={penalitesRetardCopy.webApplication.name}
      webApplicationDescription={penalitesRetardCopy.webApplication.description}
      breadcrumb={[
        { name: 'Accueil', url: base + '/' },
        { name: 'Calculateur de pénalités de retard', url: canonicalUrl },
      ]}
      heroH1={penalitesRetardCopy.hero.h1}
      heroLede={penalitesRetardCopy.hero.lede}
      signupHref={`${APP_BASE}/signup?source=calculateur-penalites-de-retard`}
      ctaBannerTitle={penalitesRetardCopy.ctaBanner.title}
      ctaBannerSubtitle={penalitesRetardCopy.ctaBanner.subtitle}
      methodology={penalitesRetardCopy.methodology}
      faqItems={penalitesRetardFAQ}
    >
      <PenalitesRetardCalculator />
    </PublicToolLayout>
  );
}
