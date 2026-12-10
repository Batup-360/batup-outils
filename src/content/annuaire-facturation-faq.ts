import type { FAQItem } from '@/components/FAQAccordion';

export const annuaireFacturationFAQ: FAQItem[] = [
  {
    question: 'Qu’est-ce que l’annuaire de la facturation électronique ?',
    answer:
      'C’est le répertoire qui indique, pour chaque entreprise concernée par la réforme, à quelle adresse électronique envoyer ses factures et par quelle plateforme elle les reçoit. Les plateformes agréées s’en servent pour acheminer les factures au bon destinataire.',
  },
  {
    question: 'Comment savoir si mon client est inscrit dans l’annuaire ?',
    answer:
      'Saisissez son numéro SIREN ou son nom dans l’outil ci-dessus. S’il est inscrit, vous voyez ses adresses de facturation actives. Vous pouvez aussi consulter l’annuaire officiel sur facturation.chorus-pro.gouv.fr/annuaire.',
  },
  {
    question: 'Où trouver le numéro SIREN d’une entreprise ?',
    answer:
      'Le SIREN correspond aux 9 premiers chiffres du SIRET. Il figure en principe sur les devis, les factures et les documents commerciaux de l’entreprise. Vous pouvez aussi la chercher par son nom dans l’outil.',
  },
  {
    question: 'Que faire si mon client n’apparaît pas dans l’annuaire ?',
    answer:
      'Il n’a probablement pas encore choisi de plateforme agréée, ou son inscription est trop récente pour être visible. Vérifiez d’abord le SIREN, consultez l’annuaire officiel, puis demandez à votre client quelle plateforme il a retenue.',
  },
  {
    question: 'Que signifie une adresse qui commence par 0225 ?',
    answer:
      '0225 est le code qui identifie le format d’adresse de la facturation électronique française. Il est suivi du SIREN de l’entreprise, parfois complété par un suffixe quand elle a plusieurs adresses, par exemple par établissement ou par service.',
  },
  {
    question: 'Depuis quand faut-il pouvoir recevoir des factures électroniques ?',
    answer:
      'Depuis le 1er septembre 2026, toutes les entreprises assujetties à la TVA établies en France doivent pouvoir recevoir des factures électroniques. Elles doivent pour cela avoir choisi une plateforme agréée.',
  },
  {
    question: 'Quand les TPE et PME devront-elles émettre des factures électroniques ?',
    answer:
      'Les TPE et PME, dont les artisans du bâtiment, devront émettre leurs factures au format électronique à partir du 1er septembre 2027, pour leurs ventes à d’autres entreprises assujetties à la TVA en France. Les grandes entreprises et les ETI y sont tenues depuis le 1er septembre 2026.',
  },
  {
    question: 'Cet outil est-il gratuit ? Mes recherches sont-elles enregistrées ?',
    answer:
      'L’outil est gratuit et sans inscription. La recherche part directement de votre navigateur vers l’API Recherche d’entreprises et vers Super PDP, plateforme agréée. Nous ne conservons pas les noms ni les numéros recherchés. L’outil sert à vérifier une entreprise à la fois.',
  },
];
