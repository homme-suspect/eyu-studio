// Contenu de la démo : un snack FICTIF. Pour un vrai client, on ne change que ce fichier
// (nom, plats, prix, photos, promos) : l'écran se redessine tout seul.
window.MENU = {
  version: "2026-12-22b", // à changer à chaque modification : les télés se mettent à jour toutes seules
  enseigne: { nom: "Anatolia", sous: "Grill", horaires: "7j/7 · 11h30 – 23h" },
  mentions: "Prix nets TTC, service compris",

  // Écran 1
  kebabs: {
    titre: "Kebabs",
    tags: [["Menu", "+ frites + boisson 33 cl"], ["Au choix", "pain turc ou galette"]],
    plats: [
      { nom: "Kebab", desc: "Viande grillée à la broche, salade, tomates, oignons", seul: 7.0, menu: 9.9, photo: "kebab", star: "Le plus demandé", chaud: true },
      { nom: "Kebab poulet", desc: "Poulet mariné grillé à la broche, salade, tomates, oignons", seul: 7.0, menu: 9.9, photo: "kebab-poulet", chaud: true },
      { nom: "Kebab Adana", desc: "Brochette d'agneau épicée grillée au charbon, oignons au sumac", seul: 8.0, menu: 10.9, photo: "kebab-adana", star: "Épicé", chaud: true },
    ],
    sauces: { titre: "Sauces", photo: "sauces", note: "Fromage + 1 €" },
    defile: ["Viande grillée à la broche", "Pain turc ou galette", "Sur place ou à emporter", "Supplément fromage + 1 €", "Tickets restaurant acceptés"],
  },
  sauces: ["Blanche", "Algérienne", "Samouraï", "Harissa", "Biggy", "Andalouse", "Barbecue", "Curry", "Ketchup", "Mayonnaise"],

  // Écran 2
  tacos: {
    titre: "Tacos",
    desc: "Galette grillée, frites, sauce fromagère maison",
    photo: "tacos",
    tailles: [
      { t: "M", v: "1 viande", prix: 7.5 },
      { t: "L", v: "2 viandes", prix: 9.5 },
      { t: "XL", v: "3 viandes", prix: 12.0 },
    ],
    menu: "Menu + 2,90 €",
    viandes: ["Kebab", "Poulet mariné", "Cordon bleu", "Tenders", "Viande hachée", "Merguez"],
  },
  aCote: {
    titre: "À côté",
    vedettes: [
      { nom: "Assiette kebab", desc: "Viande, frites, salade, pain", prix: 12.5, photo: "assiette" },
      { nom: "Burger", desc: "Double cheese · menu 10,90 €", prix: 8.0, photo: "burger", star: "Nouveau" },
    ],
    petits: [
      { nom: "Tenders x6", desc: "Croustillants", prix: 6.5, photo: "tenders" },
      { nom: "Frites", desc: "Grande portion 4 €", prix: 3.0, photo: "frites" },
      { nom: "Boissons 33 cl", desc: "Bien fraîches", prix: 2.0, photo: "boissons" },
      { nom: "Tiramisu maison", desc: "Le dessert du chef", prix: 3.5, photo: "tiramisu" },
    ],
  },

  // Écran 3 : promos qui défilent. « heures » = n'apparaît qu'à ces heures (programmation).
  affiche: [
    { id: "menu", fond: "#c8321d", encre: "#fff4e2", sur: "Menu kebab", titre: ["Le", "combo"], texte: "Kebab + frites + boisson", prix: 9.9, photo: "menu-kebab" },
    { id: "adana", fond: "#1c1411", encre: "#fff4e2", accent: "#f08a24", sur: "Nouveau · ça pique", titre: ["Kebab", "Adana"], texte: "Brochette d'agneau épicée, grillée au charbon", prix: 8.0, photo: "kebab-adana", braises: true },
    { id: "broche", fond: "#7a2a1c", encre: "#fff4e2", accent: "#f2b23e", sur: "Grillée sous vos yeux", titre: ["La", "broche"], texte: "Viande marinée maison, tranchée minute", photo: "broche", braises: true },
    { id: "midi", fond: "#f08a24", encre: "#1c1411", sur: "Midi express · 11h30 – 14h", titre: ["Menu", "du midi"], texte: "Kebab ou galette + frites + boisson", prix: 8.9, photo: "galette", heures: [11, 14] },
    { id: "tacos", fond: "#2f5d34", encre: "#fff4e2", sur: "Pour les grosses faims", titre: ["Tacos", "XL"], texte: "3 viandes, frites, sauce fromagère", prix: 12.0, photo: "tacos" },
    { id: "soir", fond: "#23253a", encre: "#fff4e2", accent: "#f2b23e", sur: "Le soir dès 19h", titre: ["Menu", "duo"], texte: "2 menus achetés = la boisson 1,5 L offerte", photo: "kebab-poulet", heures: [19, 24] },
    { id: "dessert", fond: "#efe1c8", encre: "#1c1411", accent: "#c8321d", sur: "Fait maison", titre: ["Le", "tiramisu"], texte: "Pour finir en douceur", prix: 3.5, photo: "tiramisu" },
  ],
};
