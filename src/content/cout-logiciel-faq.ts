import type { FAQItem } from '@/components/FAQAccordion';

export const coutLogicielFAQ: FAQItem[] = [
  {
    question: 'Combien coûte un logiciel de devis pour le bâtiment ?',
    answer:
      'Cela dépend de la formule et du nombre d’utilisateurs. Certains logiciels ont un prix unique, d’autres ajoutent un montant par personne. Saisissez la taille de votre équipe dans le calculateur pour voir le total par mois et par an de chacun, avec la page tarifs d’où vient chaque prix.',
  },
  {
    question: 'Quelle différence entre un prix par utilisateur et un forfait d’équipe ?',
    answer:
      'Avec un prix par utilisateur, chaque nouvel accès ajoute une somme à l’abonnement. Avec un forfait d’équipe, un nombre de personnes est compris dans un prix fixe, et seuls les accès au-delà sont facturés. Pour comparer, il faut partir du nombre de personnes qui se connecteront vraiment.',
  },
  {
    question: 'Combien coûte Batup pour une équipe ?',
    answer:
      'La formule Indépendant couvre jusqu’à 3 personnes. La formule Équipe comprend 3 sièges Bureau et 10 sièges Terrain, et les sièges au-delà sont facturés à l’unité. Les montants à jour sont affichés dans le calculateur et sur la page tarifs de batup.fr.',
  },
  {
    question: 'Les prix affichés sont-ils HT ?',
    answer:
      'Oui, tous les montants sont hors taxes, tels que les éditeurs les publient. Les options (assistant IA, bibliothèques de prix supplémentaires, formation, site internet) ne sont pas comptées.',
  },
  {
    question: 'Les tarifs sont-ils à jour ?',
    answer:
      'Chaque prix porte sa date de relevé et un lien vers la page de l’éditeur. Les éditeurs peuvent modifier leurs tarifs à tout moment : vérifiez sur leur page avant de vous engager.',
  },
  {
    question: 'Pourquoi certains logiciels sont-ils « sur devis » ?',
    answer:
      'Leur éditeur ne publie pas de prix. Nous ne l’estimons pas et ne le comptons dans aucun total. Il faut demander une proposition directement à l’éditeur.',
  },
  {
    question: 'Faut-il un accès pour chaque ouvrier ?',
    answer:
      'Seulement s’il doit se connecter, par exemple pour consulter son planning, pointer ses heures ou remplir un rapport de chantier. Si seul le bureau fait les devis et les factures, comptez uniquement les personnes qui utiliseront le logiciel.',
  },
  {
    question: 'Quels critères regarder en plus du prix ?',
    answer:
      'Le prix ne dit pas tout. Comparez aussi les fonctions incluses dans la formule retenue (planning, situations de travaux, achats, pointage), la durée d’engagement, la reprise de vos données et l’aide à la prise en main. La plupart des éditeurs proposent un essai gratuit.',
  },
];
