/**
 * Texts for the AI tools on the recipe page ("Change with AI" and "What to drink with it").
 * Kept apart from lib/i18n.ts because these components run in the browser and need functions.
 */
import type { AdaptPreset } from "./adapt";
import type { DrinkKind } from "./drinks";
import type { Locale } from "./i18n";

export type KitchenDict = {
  changeButton: string;
  changeHint: string;
  swapHint: string;
  dialogTitle: string;
  dialogIntro: string;
  changingMine: string;
  startOver: string;
  useMine: string;
  close: string;
  quick: string;
  presets: Record<AdaptPreset, string>;
  pickTitle: string;
  swap: string;
  remove: string;
  noteLabel: string;
  notePlaceholder: string;
  submit: string;
  count: (n: number) => string;
  nothing: string;
  disclaimer: string;
  working: string[];
  workingNote: string;
  cancel: string;
  declinedTitle: string;
  tryAgain: string;
  /** Link shown with errors.limitGuest. */
  logIn: string;
  errors: { limit: string; limitGuest: string; busy: string; failed: string; unavailable: string; network: string };
  mineBadge: string;
  original: string;
  mine: string;
  whatChanged: (n: number) => string;
  changeAgain: string;
  discard: string;
  mineNote: string;
  changedTag: string;
  minutes: (n: number) => string;
  drinks: {
    title: string;
    show: string;
    all: string;
    alcoholFree: string;
    kinds: Record<DrinkKind, string>;
    zeroBadge: string;
    aiNote: string;
    /** Button that starts the AI search, and the line above it. */
    ask: string;
    askHint: string;
    loading: string;
    error: string;
    retry: string;
  };
};

const en: KitchenDict = {
  changeButton: "Change with AI",
  changeHint: "Make it vegan, gluten-free or kid-friendly, or swap what you’re missing.",
  swapHint: "Missing an ingredient? Swap it with AI",
  dialogTitle: "Make this recipe yours",
  dialogIntro: "Choose what you’d like to change. The AI rewrites the ingredients, amounts and steps just for you.",
  changingMine: "You’re changing your own version.",
  startOver: "Start from the original instead",
  useMine: "Change my version instead",
  close: "Close",
  quick: "Quick changes",
  presets: {
    vegetarian: "Vegetarian",
    vegan: "Vegan",
    glutenFree: "Gluten-free",
    dairyFree: "Dairy-free",
    spicier: "Spicier",
    milder: "Milder",
    kids: "Kid-friendly",
    lighter: "Lighter",
    moreProtein: "More protein",
    quicker: "Quicker",
    fewerDishes: "Fewer dishes",
  },
  pickTitle: "Swap or leave out",
  swap: "Swap",
  remove: "Leave out",
  noteLabel: "Anything else?",
  notePlaceholder: "For example: I only have chicken thighs, and no white wine",
  submit: "Rewrite the recipe",
  count: (n) => (n === 1 ? "1 change" : `${n} changes`),
  nothing: "Pick a change above, or write what you’d like.",
  disclaimer: "AI can make mistakes. If you cook for someone with allergies, check every label yourself.",
  working: [
    "Reading the recipe…",
    "Choosing the swaps…",
    "Adjusting the amounts…",
    "Rewriting the steps…",
    "Tasting and seasoning…",
    "Plating up…",
  ],
  workingNote: "This usually takes about half a minute.",
  cancel: "Cancel",
  declinedTitle: "That change didn’t work",
  tryAgain: "Try something else",
  logIn: "Log in",
  errors: {
    limit: "You’ve used today’s AI changes. Come back tomorrow for more.",
    limitGuest: "You’ve used your 3 free AI changes for today. Log in to get 5 a day.",
    busy: "The AI kitchen is very busy right now. Please try again in a minute.",
    failed: "Something went wrong while rewriting the recipe. Please try again.",
    unavailable: "AI changes aren’t available right now.",
    network: "No connection. Check your internet and try again.",
  },
  mineBadge: "Your version",
  original: "Original",
  mine: "Your version",
  whatChanged: (n) => `What changed (${n})`,
  changeAgain: "Change again",
  discard: "Delete my version",
  mineNote: "Written by AI just for you and saved on this device only.",
  changedTag: "changed",
  minutes: (n) => (n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}` : `${n} min`),
  drinks: {
    title: "What to drink with it",
    show: "Show",
    all: "All drinks",
    alcoholFree: "Alcohol-free",
    kinds: {
      redWine: "Red wine",
      whiteWine: "White wine",
      roseWine: "Rosé",
      sparkling: "Sparkling",
      beer: "Beer",
      cider: "Cider",
      cocktail: "Cocktail",
      spirit: "Spirit",
      soft: "Soft drink",
      tea: "Tea",
      coffee: "Coffee",
    },
    zeroBadge: "Alcohol-free",
    aiNote: "Suggested by AI",
    ask: "Suggest drinks to go with it",
    askHint: "Want something to go with this dish? Get four ideas, with and without alcohol.",
    loading: "Finding drinks that go with this…",
    error: "Drink ideas aren’t available right now.",
    retry: "Try again",
  },
};

const es: KitchenDict = {
  changeButton: "Cambiar con IA",
  changeHint: "Hazla vegana, sin gluten o para niños, o cambia lo que te falte.",
  swapHint: "¿Te falta algún ingrediente? Cámbialo con IA",
  dialogTitle: "Haz tuya esta receta",
  dialogIntro: "Elige qué quieres cambiar. La IA reescribe los ingredientes, las cantidades y los pasos solo para ti.",
  changingMine: "Estás cambiando tu propia versión.",
  startOver: "Empezar desde la receta original",
  useMine: "Cambiar mi versión",
  close: "Cerrar",
  quick: "Cambios rápidos",
  presets: {
    vegetarian: "Vegetariana",
    vegan: "Vegana",
    glutenFree: "Sin gluten",
    dairyFree: "Sin lácteos",
    spicier: "Más picante",
    milder: "Menos picante",
    kids: "Para niños",
    lighter: "Más ligera",
    moreProtein: "Más proteína",
    quicker: "Más rápida",
    fewerDishes: "Menos cacharros",
  },
  pickTitle: "Cambiar o quitar",
  swap: "Cambiar",
  remove: "Quitar",
  noteLabel: "¿Algo más?",
  notePlaceholder: "Por ejemplo: solo tengo contramuslos de pollo y no tengo vino blanco",
  submit: "Reescribir la receta",
  count: (n) => (n === 1 ? "1 cambio" : `${n} cambios`),
  nothing: "Elige un cambio o escribe lo que quieres.",
  disclaimer: "La IA puede equivocarse. Si cocinas para alguien con alergias, revisa tú mismo cada etiqueta.",
  working: [
    "Leyendo la receta…",
    "Eligiendo los cambios…",
    "Ajustando las cantidades…",
    "Reescribiendo los pasos…",
    "Probando y sazonando…",
    "Emplatando…",
  ],
  workingNote: "Suele tardar alrededor de medio minuto.",
  cancel: "Cancelar",
  declinedTitle: "Ese cambio no ha funcionado",
  tryAgain: "Probar otra cosa",
  logIn: "Iniciar sesión",
  errors: {
    limit: "Ya has usado los cambios con IA de hoy. Vuelve mañana para hacer más.",
    limitGuest: "Ya has usado tus 3 cambios con IA gratis de hoy. Inicia sesión para tener 5 al día.",
    busy: "La cocina de la IA está muy ocupada ahora mismo. Inténtalo de nuevo en un minuto.",
    failed: "Algo ha fallado al reescribir la receta. Inténtalo de nuevo.",
    unavailable: "Los cambios con IA no están disponibles ahora mismo.",
    network: "Sin conexión. Comprueba tu internet e inténtalo de nuevo.",
  },
  mineBadge: "Tu versión",
  original: "Original",
  mine: "Tu versión",
  whatChanged: (n) => `Qué ha cambiado (${n})`,
  changeAgain: "Cambiar de nuevo",
  discard: "Borrar mi versión",
  mineNote: "Escrita por IA solo para ti y guardada solo en este dispositivo.",
  changedTag: "cambiado",
  minutes: (n) => (n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}` : `${n} min`),
  drinks: {
    title: "Qué beber con este plato",
    show: "Mostrar",
    all: "Todas",
    alcoholFree: "Sin alcohol",
    kinds: {
      redWine: "Vino tinto",
      whiteWine: "Vino blanco",
      roseWine: "Rosado",
      sparkling: "Espumoso",
      beer: "Cerveza",
      cider: "Sidra",
      cocktail: "Cóctel",
      spirit: "Destilado",
      soft: "Refresco",
      tea: "Té",
      coffee: "Café",
    },
    zeroBadge: "Sin alcohol",
    aiNote: "Sugerencias de la IA",
    ask: "Sugerir bebidas",
    askHint: "¿Te apetece algo para acompañar? Te damos cuatro ideas, con y sin alcohol.",
    loading: "Buscando bebidas que acompañen…",
    error: "Las ideas de bebidas no están disponibles ahora mismo.",
    retry: "Reintentar",
  },
};

const fr: KitchenDict = {
  changeButton: "Modifier avec l’IA",
  changeHint: "Rendez-la végane, sans gluten ou adaptée aux enfants, ou remplacez ce qui vous manque.",
  swapHint: "Il vous manque un ingrédient ? Remplacez-le avec l’IA",
  dialogTitle: "Adaptez cette recette",
  dialogIntro:
    "Choisissez ce que vous voulez changer. L’IA réécrit les ingrédients, les quantités et les étapes rien que pour vous.",
  changingMine: "Vous modifiez votre propre version.",
  startOver: "Repartir de la recette d’origine",
  useMine: "Modifier ma version",
  close: "Fermer",
  quick: "Modifications rapides",
  presets: {
    vegetarian: "Végétarienne",
    vegan: "Végane",
    glutenFree: "Sans gluten",
    dairyFree: "Sans produits laitiers",
    spicier: "Plus épicée",
    milder: "Moins épicée",
    kids: "Pour les enfants",
    lighter: "Plus légère",
    moreProtein: "Plus de protéines",
    quicker: "Plus rapide",
    fewerDishes: "Moins de vaisselle",
  },
  pickTitle: "Remplacer ou retirer",
  swap: "Remplacer",
  remove: "Retirer",
  noteLabel: "Autre chose ?",
  notePlaceholder: "Par exemple : je n’ai que des hauts de cuisse de poulet, et pas de vin blanc",
  submit: "Réécrire la recette",
  count: (n) => (n === 1 ? "1 modification" : `${n} modifications`),
  nothing: "Choisissez une modification ou écrivez ce que vous voulez.",
  disclaimer: "L’IA peut se tromper. Si vous cuisinez pour une personne allergique, vérifiez vous-même chaque étiquette.",
  working: [
    "Lecture de la recette…",
    "Choix des remplacements…",
    "Ajustement des quantités…",
    "Réécriture des étapes…",
    "On goûte, on rectifie…",
    "Dressage…",
  ],
  workingNote: "Cela prend en général une trentaine de secondes.",
  cancel: "Annuler",
  declinedTitle: "Cette modification n’a pas pu être faite",
  tryAgain: "Essayer autre chose",
  logIn: "Se connecter",
  errors: {
    limit: "Vous avez utilisé toutes vos modifications par IA du jour. Revenez demain.",
    limitGuest: "Vous avez utilisé vos 3 modifications par IA gratuites du jour. Connectez-vous pour en avoir 5 par jour.",
    busy: "La cuisine de l’IA est très occupée en ce moment. Réessayez dans une minute.",
    failed: "Un problème est survenu pendant la réécriture. Veuillez réessayer.",
    unavailable: "Les modifications par IA ne sont pas disponibles pour le moment.",
    network: "Pas de connexion. Vérifiez votre accès à Internet et réessayez.",
  },
  mineBadge: "Votre version",
  original: "Originale",
  mine: "Votre version",
  whatChanged: (n) => `Ce qui a changé (${n})`,
  changeAgain: "Modifier encore",
  discard: "Supprimer ma version",
  mineNote: "Écrite par l’IA rien que pour vous et enregistrée uniquement sur cet appareil.",
  changedTag: "modifié",
  minutes: (n) => (n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}` : `${n} min`),
  drinks: {
    title: "Que boire avec ce plat ?",
    show: "Afficher",
    all: "Toutes",
    alcoholFree: "Sans alcool",
    kinds: {
      redWine: "Vin rouge",
      whiteWine: "Vin blanc",
      roseWine: "Rosé",
      sparkling: "Effervescent",
      beer: "Bière",
      cider: "Cidre",
      cocktail: "Cocktail",
      spirit: "Spiritueux",
      soft: "Boisson fraîche",
      tea: "Thé",
      coffee: "Café",
    },
    zeroBadge: "Sans alcool",
    aiNote: "Suggestions de l’IA",
    ask: "Suggérer des boissons",
    askHint: "Envie d’un accord avec ce plat ? Recevez quatre idées, avec et sans alcool.",
    loading: "Nous cherchons les boissons idéales…",
    error: "Les idées de boissons ne sont pas disponibles pour le moment.",
    retry: "Réessayer",
  },
};

const de: KitchenDict = {
  changeButton: "Mit KI anpassen",
  changeHint: "Mach es vegan, glutenfrei oder kinderfreundlich, oder tausch aus, was dir fehlt.",
  swapHint: "Fehlt dir eine Zutat? Tausch sie mit KI aus",
  dialogTitle: "Mach das Rezept zu deinem",
  dialogIntro: "Wähle, was du ändern möchtest. Die KI schreibt Zutaten, Mengen und Schritte nur für dich um.",
  changingMine: "Du änderst deine eigene Version.",
  startOver: "Stattdessen vom Original ausgehen",
  useMine: "Meine Version ändern",
  close: "Schließen",
  quick: "Schnelle Änderungen",
  presets: {
    vegetarian: "Vegetarisch",
    vegan: "Vegan",
    glutenFree: "Glutenfrei",
    dairyFree: "Ohne Milchprodukte",
    spicier: "Schärfer",
    milder: "Milder",
    kids: "Kinderfreundlich",
    lighter: "Leichter",
    moreProtein: "Mehr Eiweiß",
    quicker: "Schneller",
    fewerDishes: "Weniger Geschirr",
  },
  pickTitle: "Austauschen oder weglassen",
  swap: "Austauschen",
  remove: "Weglassen",
  noteLabel: "Sonst noch etwas?",
  notePlaceholder: "Zum Beispiel: Ich habe nur Hähnchenschenkel und keinen Weißwein",
  submit: "Rezept umschreiben",
  count: (n) => (n === 1 ? "1 Änderung" : `${n} Änderungen`),
  nothing: "Wähle eine Änderung oder schreib, was du möchtest.",
  disclaimer: "KI kann Fehler machen. Wenn du für Menschen mit Allergien kochst, prüf jedes Etikett selbst.",
  working: [
    "Rezept wird gelesen…",
    "Zutaten werden getauscht…",
    "Mengen werden angepasst…",
    "Schritte werden umgeschrieben…",
    "Wird abgeschmeckt…",
    "Wird angerichtet…",
  ],
  workingNote: "Das dauert meist etwa eine halbe Minute.",
  cancel: "Abbrechen",
  declinedTitle: "Diese Änderung hat nicht geklappt",
  tryAgain: "Etwas anderes versuchen",
  logIn: "Anmelden",
  errors: {
    limit: "Du hast deine KI-Änderungen für heute aufgebraucht. Morgen geht es weiter.",
    limitGuest: "Du hast deine 3 kostenlosen KI-Änderungen für heute genutzt. Melde dich an, dann bekommst du 5 pro Tag.",
    busy: "Die KI-Küche ist gerade sehr beschäftigt. Versuch es in einer Minute noch einmal.",
    failed: "Beim Umschreiben ist etwas schiefgegangen. Bitte versuch es noch einmal.",
    unavailable: "KI-Änderungen sind gerade nicht verfügbar.",
    network: "Keine Verbindung. Prüf dein Internet und versuch es noch einmal.",
  },
  mineBadge: "Deine Version",
  original: "Original",
  mine: "Deine Version",
  whatChanged: (n) => `Was sich geändert hat (${n})`,
  changeAgain: "Weiter anpassen",
  discard: "Meine Version löschen",
  mineNote: "Von der KI nur für dich geschrieben und nur auf diesem Gerät gespeichert.",
  changedTag: "geändert",
  minutes: (n) => (n >= 60 ? `${Math.floor(n / 60)} Std.${n % 60 ? ` ${n % 60} Min.` : ""}` : `${n} Min.`),
  drinks: {
    title: "Was passt dazu ins Glas?",
    show: "Zeigen",
    all: "Alle",
    alcoholFree: "Alkoholfrei",
    kinds: {
      redWine: "Rotwein",
      whiteWine: "Weißwein",
      roseWine: "Rosé",
      sparkling: "Schaumwein",
      beer: "Bier",
      cider: "Cidre",
      cocktail: "Cocktail",
      spirit: "Spirituose",
      soft: "Erfrischung",
      tea: "Tee",
      coffee: "Kaffee",
    },
    zeroBadge: "Alkoholfrei",
    aiNote: "Vorschläge der KI",
    ask: "Getränke vorschlagen",
    askHint: "Lust auf etwas Passendes dazu? Du bekommst vier Ideen, mit und ohne Alkohol.",
    loading: "Wir suchen die passenden Getränke…",
    error: "Getränkeideen sind gerade nicht verfügbar.",
    retry: "Noch einmal versuchen",
  },
};

const dicts: Record<Locale, KitchenDict> = { en, es, fr, de };

export function kitchenDict(locale: Locale): KitchenDict {
  return dicts[locale];
}
