import { PublicToolLayout } from '@/components/PublicToolLayout';
import { AnnuaireFacturationSearch } from '@/components/AnnuaireFacturationSearch';
import { annuaireFacturationCopy } from '@/content/annuaire-facturation-copy';
import { annuaireFacturationFAQ } from '@/content/annuaire-facturation-faq';
import { APP_BASE, siteOrigin } from '@/lib/urls';

export default function AnnuaireFacturationElectronique() {
  const base = siteOrigin();
  const canonicalUrl = `${base}${annuaireFacturationCopy.seo.canonicalPath}`;
  return (
    <PublicToolLayout
      seo={{
        title: annuaireFacturationCopy.seo.title,
        description: annuaireFacturationCopy.seo.description,
        canonicalUrl,
      }}
      webApplicationName={annuaireFacturationCopy.webApplication.name}
      webApplicationDescription={annuaireFacturationCopy.webApplication.description}
      breadcrumb={[
        { name: 'Accueil', url: base + '/' },
        { name: 'Annuaire de la facturation électronique', url: canonicalUrl },
      ]}
      heroH1={annuaireFacturationCopy.hero.h1}
      heroLede={annuaireFacturationCopy.hero.lede}
      signupHref={`${APP_BASE}/signup?source=annuaire-facturation-electronique&cta=annuaire-facturation-electronique`}
      ctaBannerTitle={annuaireFacturationCopy.ctaBanner.title}
      ctaBannerSubtitle={annuaireFacturationCopy.ctaBanner.subtitle}
      methodology={annuaireFacturationCopy.methodology}
      faqItems={annuaireFacturationFAQ}
    >
      <AnnuaireFacturationSearch />
    </PublicToolLayout>
  );
}
