export const penalitesRetardCopy = {
  seo: {
    title: 'Calcul des pénalités de retard sur facture 2026 | Batup',
    description:
      "Calculez les pénalités de retard d'une facture impayée : taux légal 2026, BCE + 10 points, indemnité de 40 €. Client pro ou particulier. Gratuit, sans inscription.",
    canonicalPath: '/calculateur-penalites-de-retard',
  },
  webApplication: {
    name: 'Calculateur de pénalités de retard sur facture',
    description:
      "Calculateur gratuit des pénalités de retard d'une facture impayée en France : nombre de jours de retard, taux des CGV, minimum légal (3 fois le taux d'intérêt légal) ou taux BCE + 10 points, indemnité forfaitaire de 40 € entre professionnels, intérêts au taux légal pour un client particulier.",
  },
  hero: {
    h1: 'Calculateur de pénalités de retard sur facture',
    lede: "Votre client paie en retard ? Entrez le montant, la date d'échéance et le taux de vos conditions générales : vous obtenez les pénalités dues, l'indemnité de 40 € et le total à réclamer, au taux du bon semestre. Gratuit, sans inscription.",
  },
  ctaBanner: {
    title: 'Les pénalités calculées toutes seules sur chaque facture en retard',
    subtitle:
      "Dans Batup, les relances partent automatiquement, les pénalités et l'indemnité de 40 € sont calculées au bon taux, paiements partiels déduits, et la mise en demeure se prépare en PDF.",
  },
  methodology: {
    title: 'Comment se calculent les pénalités de retard',
    intro:
      "Le calcul suit l'article L441-10 du Code de commerce pour les clients professionnels et l'article 1231-6 du Code civil pour les particuliers. Les taux sont ceux publiés chaque semestre au Journal officiel et par la Banque de France.",
    blocks: [
      {
        heading: '1. La formule',
        body: "Pénalités = montant TTC impayé × taux annuel × nombre de jours de retard ÷ 365. Les jours se comptent à partir du lendemain de la date d'échéance écrite sur la facture, jusqu'au jour du paiement. Exemple : 10 000 € payés avec 30 jours de retard au taux de 8,25 % donnent 67,81 € de pénalités.",
      },
      {
        heading: '2. Le taux entre professionnels',
        body: "C'est le taux écrit dans vos conditions générales, qui ne peut pas être inférieur à 3 fois le taux d'intérêt légal (8,25 % pour une échéance au second semestre 2026). Si vos conditions ne prévoient aucun taux, c'est le taux de refinancement de la BCE du semestre majoré de 10 points (12,40 % au second semestre 2026). Les pénalités sont dues sans relance, dès le lendemain de l'échéance.",
      },
      {
        heading: '3. L’indemnité forfaitaire de 40 €',
        body: "Entre professionnels, chaque facture payée en retard donne droit en plus à une indemnité forfaitaire de 40 € pour frais de recouvrement (article D441-5 du Code de commerce). Si vos frais réels sont plus élevés, vous pouvez demander une indemnisation complémentaire sur justificatifs.",
      },
      {
        heading: '4. Le client particulier',
        body: "Avec un particulier, pas d'indemnité de 40 €. Les intérêts courent au taux légal « particuliers » (6,84 % au second semestre 2026) à partir de la mise en demeure envoyée en recommandé, pas à partir de l'échéance. Le calculateur part donc de la date de mise en demeure dans ce cas.",
      },
    ],
  },
};
