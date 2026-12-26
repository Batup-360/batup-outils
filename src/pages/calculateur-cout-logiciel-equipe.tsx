import { PublicToolLayout } from '@/components/PublicToolLayout';
import { CoutLogicielEquipeCalculator } from '@/components/CoutLogicielEquipeCalculator';
import { coutLogicielEquipeCopy } from '@/content/cout-logiciel-equipe-copy';
import { coutLogicielEquipeFAQ } from '@/content/cout-logiciel-equipe-faq';
import { APP_BASE, siteOrigin } from '@/lib/urls';

export default function CalculateurCoutLogicielEquipe() {
  const base = siteOrigin();
  const canonicalUrl = `${base}${coutLogicielEquipeCopy.seo.canonicalPath}`;
  return (
    <PublicToolLayout
      seo={{
        title: coutLogicielEquipeCopy.seo.title,
        description: coutLogicielEquipeCopy.seo.description,
        canonicalUrl,
      }}
      webApplicationName={coutLogicielEquipeCopy.webApplication.name}
      webApplicationDescription={coutLogicielEquipeCopy.webApplication.description}
      breadcrumb={[
        { name: 'Accueil', url: base + '/' },
        { name: 'Coût d’un logiciel pour l’équipe BTP', url: canonicalUrl },
      ]}
      heroH1={coutLogicielEquipeCopy.hero.h1}
      heroLede={coutLogicielEquipeCopy.hero.lede}
      signupHref={`${APP_BASE}/signup?source=calculateur-cout-logiciel-equipe-btp&cta=calculateur-cout-logiciel-equipe-btp`}
      ctaBannerTitle={coutLogicielEquipeCopy.ctaBanner.title}
      ctaBannerSubtitle={coutLogicielEquipeCopy.ctaBanner.subtitle}
      methodology={coutLogicielEquipeCopy.methodology}
      faqItems={coutLogicielEquipeFAQ}
    >
      <CoutLogicielEquipeCalculator />
    </PublicToolLayout>
  );
}
