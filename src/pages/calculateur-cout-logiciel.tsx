import { PublicToolLayout } from '@/components/PublicToolLayout';
import { CoutLogicielCalculator } from '@/components/CoutLogicielCalculator';
import { coutLogicielCopy } from '@/content/cout-logiciel-copy';
import { coutLogicielFAQ } from '@/content/cout-logiciel-faq';
import { APP_BASE, siteOrigin } from '@/lib/urls';

export default function CalculateurCoutLogiciel() {
  const base = siteOrigin();
  const canonicalUrl = `${base}${coutLogicielCopy.seo.canonicalPath}`;
  return (
    <PublicToolLayout
      seo={{
        title: coutLogicielCopy.seo.title,
        description: coutLogicielCopy.seo.description,
        canonicalUrl,
      }}
      webApplicationName={coutLogicielCopy.webApplication.name}
      webApplicationDescription={coutLogicielCopy.webApplication.description}
      breadcrumb={[
        { name: 'Accueil', url: base + '/' },
        { name: 'Coût d’un logiciel de devis BTP', url: canonicalUrl },
      ]}
      heroH1={coutLogicielCopy.hero.h1}
      heroLede={coutLogicielCopy.hero.lede}
      signupHref={`${APP_BASE}/signup?source=calculateur-cout-logiciel-devis-btp&cta=calculateur-cout-logiciel-devis-btp`}
      ctaBannerTitle={coutLogicielCopy.ctaBanner.title}
      ctaBannerSubtitle={coutLogicielCopy.ctaBanner.subtitle}
      methodology={coutLogicielCopy.methodology}
      faqItems={coutLogicielFAQ}
    >
      <CoutLogicielCalculator />
    </PublicToolLayout>
  );
}
