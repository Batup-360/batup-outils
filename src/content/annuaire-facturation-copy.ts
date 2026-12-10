export const annuaireFacturationCopy = {
  seo: {
    title: 'Annuaire facturation électronique : recherche par SIREN | Batup',
    description:
      'Votre client est-il inscrit dans l’annuaire de la facturation électronique ? Vérifiez gratuitement par SIREN ou par nom et voyez ses adresses de facturation actives.',
    canonicalPath: '/annuaire-facturation-electronique',
  },
  webApplication: {
    name: 'Recherche dans l’annuaire de la facturation électronique',
    description:
      'Outil gratuit pour vérifier, par numéro SIREN ou nom d’entreprise, si un client est inscrit dans l’annuaire de la facturation électronique et quelles adresses de facturation sont actives.',
  },
  hero: {
    h1: 'Annuaire de la facturation électronique : votre client est-il inscrit ?',
    lede: 'Saisissez son numéro SIREN ou son nom : vous voyez s’il figure dans l’annuaire et à quelles adresses lui envoyer vos factures électroniques. Gratuit et sans inscription.',
  },
  ctaBanner: {
    title: 'Préparez vos factures électroniques avec Batup',
    subtitle:
      'Devis, factures et suivi de chantier pour le bâtiment. Batup travaille avec Super PDP, plateforme agréée. Essai de 14 jours, sans carte bancaire.',
  },
  methodology: {
    title: 'Comment fonctionne la vérification',
    intro:
      'L’annuaire de la facturation électronique recense les entreprises et les adresses auxquelles leurs factures électroniques doivent être envoyées. L’outil le consulte au moment de votre recherche.',
    blocks: [
      {
        heading: '1. Trouver le SIREN',
        body: 'Vous pouvez saisir les 9 chiffres du SIREN. Si vous ne connaissez que le nom, l’outil interroge l’API publique Recherche d’entreprises et vous propose quelques résultats : choisissez la bonne société.',
      },
      {
        heading: '2. Consulter l’annuaire',
        body: 'Le SIREN est vérifié (clé de contrôle), puis recherché dans l’annuaire via la consultation publique de Super PDP, plateforme agréée. La demande part de votre navigateur et nous ne conservons pas les numéros recherchés.',
      },
      {
        heading: '3. Lire le résultat',
        body: 'Inscrit : au moins une adresse de facturation est active. Présent sans adresse active : l’entreprise figure dans l’annuaire mais ne peut pas encore y être jointe. Aucune inscription : elle n’a probablement pas encore choisi de plateforme agréée.',
      },
      {
        heading: '4. En cas de doute',
        body: 'Les données consultées peuvent avoir un léger décalage. La référence reste la consultation officielle de l’annuaire sur facturation.chorus-pro.gouv.fr/annuaire.',
      },
    ],
  },
};
