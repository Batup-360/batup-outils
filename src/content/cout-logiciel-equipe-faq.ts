import type { FAQItem } from '@/components/FAQAccordion';

export const coutLogicielEquipeFAQ: FAQItem[] = [
  {
    question: 'Comment calculer le coût de mon logiciel de gestion pour mon équipe ?',
    answer:
      'Multipliez le prix par utilisateur et par mois par le nombre de personnes équipées (bureau et terrain), ou prenez votre forfait mensuel. Ajoutez les outils payés à part, puis multipliez par 12 pour le coût annuel. Le calculateur le fait pour vous.',
  },
  {
    question: 'Combien coûte l’offre Équipe de Batup ?',
    answer:
      'L’offre Équipe coûte 99 € HT par mois pour 13 personnes : 3 au bureau et 10 sur le terrain. Si votre équipe compte moins de 13 personnes, le prix reste 99 € HT par mois.',
  },
  {
    question: 'Et si mon équipe dépasse 13 personnes ?',
    answer:
      'Le calculateur n’affiche alors aucun prix Batup : nous consulter. Il affiche quand même votre coût actuel par mois et par an.',
  },
  {
    question: 'Pourquoi le calculateur ne montre-t-il pas d’économie ?',
    answer:
      'Parce que votre coût actuel est inférieur ou égal à 99 € HT par mois. Dans ce cas, le prix n’est pas l’argument : comparez les fonctions et le temps gagné.',
  },
  {
    question: 'Les prix sont-ils HT ?',
    answer:
      'Oui, tous les montants sont HT, ceux que vous saisissez comme celui de l’offre Équipe. Saisissez vos prix HT pour que la comparaison soit juste.',
  },
  {
    question: 'Que devient mon ancien logiciel si je change ?',
    answer:
      'La migration est gratuite : c’est une offre permanente. Les outils annexes (pointage, signature…) ne sont comptés dans l’économie que si vous cessez de les payer.',
  },
];
