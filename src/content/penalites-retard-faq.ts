import type { FAQItem } from '@/components/FAQAccordion';

export const penalitesRetardFAQ: FAQItem[] = [
  {
    question: 'Comment calculer des pénalités de retard sur une facture ?',
    answer:
      "Multipliez le montant TTC impayé par le taux annuel des pénalités, puis par le nombre de jours de retard divisé par 365. Pour 10 000 € TTC payés 30 jours après l'échéance au taux de 8,25 %, cela fait 10 000 × 8,25 % × 30 ÷ 365 = 67,81 €. Entre professionnels, ajoutez l'indemnité forfaitaire de 40 €.",
  },
  {
    question: 'Quel est le taux des pénalités de retard en 2026 ?',
    answer:
      "Entre professionnels, le taux minimum est 3 fois le taux d'intérêt légal : 7,86 % pour une échéance au premier semestre 2026 (taux légal 2,62 %) et 8,25 % au second semestre (taux légal 2,75 %). Sans taux écrit dans vos conditions générales, c'est le taux BCE + 10 points : 12,15 % au premier semestre 2026 et 12,40 % au second.",
  },
  {
    question: "L'indemnité de 40 € est-elle obligatoire ?",
    answer:
      "Elle est due de plein droit entre professionnels, pour chaque facture payée en retard, même si elle n'est pas écrite sur la facture (article L441-10 du Code de commerce). Elle doit toutefois figurer parmi les mentions obligatoires de vos factures. Elle ne s'applique pas à un client particulier.",
  },
  {
    question: 'Faut-il relancer le client avant de facturer des pénalités ?',
    answer:
      "Non, entre professionnels les pénalités sont exigibles sans rappel, dès le lendemain de la date d'échéance. Avec un particulier, il faut une mise en demeure : les intérêts au taux légal ne courent qu'à partir de sa réception.",
  },
  {
    question: 'Sur quel montant se calculent les pénalités : HT ou TTC ?',
    answer:
      "Sur le montant TTC restant dû, c'est-à-dire ce que le client devait vous payer. Si le client a déjà réglé une partie, calculez sur le reste à payer, et refaites le calcul par période si les paiements partiels sont arrivés à des dates différentes.",
  },
  {
    question: 'Quel taux de pénalités écrire dans mes conditions générales ?',
    answer:
      "Vous pouvez écrire un taux fixe (par exemple 10 %) à condition qu'il reste au moins égal à 3 fois le taux d'intérêt légal, ou la formule « 3 fois le taux d'intérêt légal en vigueur », qui se met à jour seule chaque semestre. Un taux fixe trop bas devient illégal quand le taux légal remonte.",
  },
  {
    question: 'Les pénalités de retard sont-elles soumises à la TVA ?',
    answer:
      "Non. Les pénalités de retard et l'indemnité de 40 € réparent un préjudice, elles ne paient pas une prestation : elles se facturent sans TVA.",
  },
  {
    question: 'Que faire si le client ne paie toujours pas ?',
    answer:
      "Envoyez une mise en demeure en recommandé avec le montant de la facture, les pénalités et l'indemnité. Sans réponse, l'injonction de payer devant le tribunal de commerce (client pro) ou le tribunal judiciaire (particulier) est la voie la plus rapide et la moins chère. Pour une créance de moins de 5 000 €, la procédure simplifiée de recouvrement par commissaire de justice est aussi possible.",
  },
];
