/** Texts for the weekly meal plan: five dinners from five countries on one shopping list. */
import type { Locale } from "./i18n";
import type { BagGroup, Wish } from "./kitchen/week";

export type ReadyWeek = "vegetarian" | "quick" | "mediterranean" | "asia";

export type WeekDict = {
  /** Name in menus and on cards. */
  name: string;
  title: string;
  intro: string;
  seo: { title: string; description: string };
  map: string;
  wishes: Record<keyof Wish, string>;
  wishLabel: string;
  newWeek: string;
  swap: string;
  swapLabel: (dish: string) => string;
  keep: string;
  keepLabel: (dish: string) => string;
  noWeek: string;
  receipt: string;
  dinnersFor: string;
  fewer: string;
  more: string;
  groups: Record<BagGroup, string>;
  haveIt: string;
  total: string;
  apart: string;
  home: { title: string; text: string; onList: string };
  add: string;
  added: string;
  addedToast: string;
  send: string;
  sendText: string;
  copied: string;
  print: string;
  ready: { title: string; text: string; use: string; things: (n: number) => string; weeks: Record<ReadyWeek, string> };
  how: { title: string; text: string[] };
};

const dicts: Record<Locale, WeekDict> = {
  en: {
    name: "Weekly meal plan",
    title: "Five countries, one bag",
    intro: "Five dinners from five countries that share their ingredients. You shop once, and less ends up in the bin.",
    seo: {
      title: "Weekly meal plan with shopping list",
      description:
        "A free weekly meal plan with one shopping list: five dinners from five countries that share ingredients. Swap any dish and set how many you are.",
    },
    map: "The week on the map",
    wishes: { vegetarian: "Vegetarian", noFish: "No fish", noPork: "No pork", quick: "45 minutes or less" },
    wishLabel: "What should the week be like?",
    newWeek: "New week",
    swap: "Swap",
    swapLabel: (dish) => `Swap ${dish} for another dish`,
    keep: "Keep",
    keepLabel: (dish) => `Keep ${dish} when you ask for a new week`,
    noWeek: "There are not enough dishes for all of these wishes yet. Try taking one away.",
    receipt: "What to buy",
    dinnersFor: "Dinner for",
    fewer: "One person fewer",
    more: "One person more",
    groups: { meat: "Meat, fish and tofu", green: "Fruit and vegetables", dairy: "Dairy and eggs", dry: "Dry goods and jars" },
    haveIt: "Tap what you already have, and it is crossed off.",
    total: "Things to buy",
    apart: "Without a plan",
    home: { title: "Check at home", text: "Most kitchens have these. Tap what you are out of.", onList: "You are out of" },
    add: "Add to my shopping list",
    added: "On your shopping list",
    addedToast: "The week is on your shopping list",
    send: "Send the week",
    sendText: "Five dinners from five countries, on one shopping list:",
    copied: "Link copied",
    print: "Print",
    ready: {
      title: "Ready-made weeks",
      text: "Four weeks put together in the same way, for different tastes.",
      use: "Use this week",
      things: (n) => `${n} things to buy`,
      weeks: { vegetarian: "Vegetarian week", quick: "45-minute week", mediterranean: "Mediterranean week", asia: "A week in Asia" },
    },
    how: {
      title: "How the plan is made",
      text: [
        "Most recipes leave you with half a bunch of coriander and the rest of a jar. This plan looks at every dinner on Forkmundo that takes an hour or less and picks five that use the same things. The coriander bought for Monday is used up on Thursday.",
        "Each week has dishes from five countries, one of them with fish and at least one without meat. Fish comes early in the week, while it is fresh. A new week comes every Friday, in time for the weekend shopping, and you can change any part of it.",
        "The list leaves out what most kitchens have, such as oil, salt, flour and dried spices. They are listed for themselves at the bottom, so you can check before you go to the shop.",
      ],
    },
  },
  es: {
    name: "Menú semanal",
    title: "Cinco países, una sola compra",
    intro: "Cinco cenas de cinco países que comparten ingredientes. Compras una vez y tiras menos comida.",
    seo: {
      title: "Menú semanal con lista de la compra",
      description:
        "Un menú semanal gratis con una sola lista de la compra: cinco cenas de cinco países que comparten ingredientes. Cambia los platos y elige cuántos sois.",
    },
    map: "La semana en el mapa",
    wishes: { vegetarian: "Vegetariano", noFish: "Sin pescado", noPork: "Sin cerdo", quick: "45 minutos o menos" },
    wishLabel: "¿Cómo quieres la semana?",
    newWeek: "Otra semana",
    swap: "Cambiar",
    swapLabel: (dish) => `Cambiar ${dish} por otro plato`,
    keep: "Fijar",
    keepLabel: (dish) => `Mantener ${dish} cuando pidas otra semana`,
    noWeek: "Todavía no hay platos suficientes para todos estos deseos. Prueba a quitar uno.",
    receipt: "Qué comprar",
    dinnersFor: "Cena para",
    fewer: "Una persona menos",
    more: "Una persona más",
    groups: { meat: "Carne, pescado y tofu", green: "Fruta y verdura", dairy: "Lácteos y huevos", dry: "Despensa y conservas" },
    haveIt: "Toca lo que ya tienes y se tacha.",
    total: "Cosas por comprar",
    apart: "Sin planificar",
    home: { title: "Comprueba en casa", text: "Están en casi todas las cocinas. Toca lo que se te haya acabado.", onList: "Se ha acabado" },
    add: "Añadir a mi lista de la compra",
    added: "En tu lista de la compra",
    addedToast: "La semana está en tu lista de la compra",
    send: "Enviar la semana",
    sendText: "Cinco cenas de cinco países, con una sola compra:",
    copied: "Enlace copiado",
    print: "Imprimir",
    ready: {
      title: "Semanas ya preparadas",
      text: "Cuatro semanas hechas de la misma manera, para distintos gustos.",
      use: "Usar esta semana",
      things: (n) => `${n} cosas por comprar`,
      weeks: { vegetarian: "Semana vegetariana", quick: "Semana de 45 minutos", mediterranean: "Semana mediterránea", asia: "Una semana en Asia" },
    },
    how: {
      title: "Cómo se hace el menú",
      text: [
        "Con muchas recetas te sobra medio manojo de cilantro y el resto de un bote. Este menú mira todas las cenas de Forkmundo que se hacen en una hora o menos y elige cinco que usan las mismas cosas. El cilantro que compras para el lunes se termina el jueves.",
        "Cada semana tiene platos de cinco países, uno de ellos con pescado y al menos uno sin carne. El pescado va al principio de la semana, cuando está fresco. Cada viernes aparece una semana nueva, a tiempo para la compra del fin de semana, y puedes cambiar lo que quieras.",
        "La lista no incluye lo que hay en casi todas las cocinas, como aceite, sal, harina y especias secas. Eso aparece aparte, al final, para que lo compruebes antes de ir a comprar.",
      ],
    },
  },
  fr: {
    name: "Menu de la semaine",
    title: "Cinq pays, un seul panier",
    intro: "Cinq dîners de cinq pays qui partagent leurs ingrédients. Vous faites les courses une fois et vous jetez moins.",
    seo: {
      title: "Menu de la semaine avec liste de courses",
      description:
        "Un menu de la semaine gratuit avec une seule liste de courses : cinq dîners de cinq pays qui partagent leurs ingrédients. Changez les plats à volonté.",
    },
    map: "La semaine sur la carte",
    wishes: { vegetarian: "Végétarien", noFish: "Sans poisson", noPork: "Sans porc", quick: "45 minutes ou moins" },
    wishLabel: "Quelle semaine voulez-vous ?",
    newWeek: "Autre semaine",
    swap: "Changer",
    swapLabel: (dish) => `Remplacer ${dish} par un autre plat`,
    keep: "Garder",
    keepLabel: (dish) => `Garder ${dish} quand vous demandez une autre semaine`,
    noWeek: "Il n’y a pas encore assez de plats pour tous ces souhaits. Essayez d’en enlever un.",
    receipt: "À acheter",
    dinnersFor: "Dîner pour",
    fewer: "Une personne de moins",
    more: "Une personne de plus",
    groups: { meat: "Viande, poisson et tofu", green: "Fruits et légumes", dairy: "Crèmerie et œufs", dry: "Épicerie et conserves" },
    haveIt: "Touchez ce que vous avez déjà pour le barrer.",
    total: "Choses à acheter",
    apart: "Sans menu",
    home: { title: "À vérifier chez vous", text: "Presque toutes les cuisines en ont. Touchez ce qui vous manque.", onList: "Il vous manque" },
    add: "Ajouter à ma liste de courses",
    added: "Sur votre liste de courses",
    addedToast: "La semaine est sur votre liste de courses",
    send: "Envoyer la semaine",
    sendText: "Cinq dîners de cinq pays, avec une seule liste de courses :",
    copied: "Lien copié",
    print: "Imprimer",
    ready: {
      title: "Des semaines toutes prêtes",
      text: "Quatre semaines composées de la même façon, pour des goûts différents.",
      use: "Prendre cette semaine",
      things: (n) => `${n} choses à acheter`,
      weeks: { vegetarian: "Semaine végétarienne", quick: "Semaine en 45 minutes", mediterranean: "Semaine méditerranéenne", asia: "Une semaine en Asie" },
    },
    how: {
      title: "Comment le menu est composé",
      text: [
        "Après beaucoup de recettes, il reste une demi-botte de coriandre et un fond de bocal. Ce menu regarde tous les dîners de Forkmundo qui se préparent en une heure ou moins et en choisit cinq qui utilisent les mêmes choses. La coriandre achetée pour lundi est terminée jeudi.",
        "Chaque semaine réunit des plats de cinq pays, dont un avec du poisson et au moins un sans viande. Le poisson arrive en début de semaine, tant qu’il est frais. Une nouvelle semaine paraît chaque vendredi, à temps pour les courses du week-end, et vous pouvez tout modifier.",
        "La liste laisse de côté ce que l’on trouve dans presque toutes les cuisines, comme l’huile, le sel, la farine et les épices séchées. Ces produits sont indiqués à part, tout en bas, pour que vous puissiez vérifier avant de partir.",
      ],
    },
  },
  de: {
    name: "Wochenplan",
    title: "Fünf Länder, ein Einkauf",
    intro: "Fünf Abendessen aus fünf Ländern, die sich ihre Zutaten teilen. Du gehst einmal einkaufen und wirfst weniger weg.",
    seo: {
      title: "Wochenplan Essen mit Einkaufsliste",
      description:
        "Kostenloser Essensplan für die Woche mit einer einzigen Einkaufsliste: fünf Abendessen aus fünf Ländern, die sich Zutaten teilen. Jedes Gericht lässt sich tauschen.",
    },
    map: "Die Woche auf der Karte",
    wishes: { vegetarian: "Vegetarisch", noFish: "Ohne Fisch", noPork: "Ohne Schwein", quick: "Höchstens 45 Minuten" },
    wishLabel: "Wie soll die Woche sein?",
    newWeek: "Neue Woche",
    swap: "Tauschen",
    swapLabel: (dish) => `${dish} gegen ein anderes Gericht tauschen`,
    keep: "Bleibt",
    keepLabel: (dish) => `${dish} behalten, wenn du eine neue Woche holst`,
    noWeek: "Für alle diese Wünsche gibt es noch nicht genug Gerichte. Nimm einen davon weg.",
    receipt: "Was du einkaufst",
    dinnersFor: "Abendessen für",
    fewer: "Eine Person weniger",
    more: "Eine Person mehr",
    groups: { meat: "Fleisch, Fisch und Tofu", green: "Obst und Gemüse", dairy: "Milchprodukte und Eier", dry: "Trockenes und Konserven" },
    haveIt: "Tippe an, was du schon hast. Es wird durchgestrichen.",
    total: "Einzukaufen",
    apart: "Ohne Plan",
    home: { title: "Zu Hause nachsehen", text: "Das gibt es in fast jeder Küche. Tippe an, was dir fehlt.", onList: "Fehlt zu Hause" },
    add: "Auf meine Einkaufsliste",
    added: "Steht auf deiner Einkaufsliste",
    addedToast: "Die Woche steht auf deiner Einkaufsliste",
    send: "Woche verschicken",
    sendText: "Fünf Abendessen aus fünf Ländern mit einem einzigen Einkauf:",
    copied: "Link kopiert",
    print: "Drucken",
    ready: {
      title: "Fertige Wochen",
      text: "Vier Wochen, auf dieselbe Art zusammengestellt, für verschiedene Geschmäcker.",
      use: "Diese Woche nehmen",
      things: (n) => `${n} Dinge einkaufen`,
      weeks: { vegetarian: "Vegetarische Woche", quick: "45-Minuten-Woche", mediterranean: "Mittelmeerwoche", asia: "Eine Woche in Asien" },
    },
    how: {
      title: "So entsteht der Plan",
      text: [
        "Nach vielen Rezepten bleiben ein halbes Bund Koriander und ein angebrochenes Glas übrig. Dieser Plan sieht sich alle Abendessen auf Forkmundo an, die höchstens eine Stunde dauern, und wählt fünf, die dieselben Dinge verwenden. Der Koriander vom Montag wird am Donnerstag aufgebraucht.",
        "Jede Woche hat Gerichte aus fünf Ländern, eines davon mit Fisch und mindestens eines ohne Fleisch. Fisch kommt früh in der Woche, solange er frisch ist. Jeden Freitag erscheint eine neue Woche, rechtzeitig für den Einkauf am Wochenende, und du kannst alles daran ändern.",
        "Auf der Liste fehlt, was es in fast jeder Küche gibt, zum Beispiel Öl, Salz, Mehl und getrocknete Gewürze. Das steht extra ganz unten, damit du vor dem Einkauf nachsehen kannst.",
      ],
    },
  },
};

export const weekDict = (locale: Locale): WeekDict => dicts[locale];
