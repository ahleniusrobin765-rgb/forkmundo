/** Texts for the fridge: "What can I cook with what I have?". */
import type { Locale } from "./i18n";
import type { ShelfId } from "./kitchen/foods";

export type FridgeDict = {
  /** Name in menus and on cards. */
  name: string;
  title: string;
  intro: string;
  seo: { title: string; description: string };
  shelves: Record<ShelfId, string>;
  search: string;
  noFood: (q: string) => string;
  countedOn: string;
  note: { title: string; text: string };
  dishes: (n: number) => string;
  countries: (n: number) => string;
  empty: string;
  example: string;
  nothing: string;
  noDish: string;
  groups: [string, string, string, string];
  buy: string;
  showAll: (n: number) => string;
  seeDishes: (n: number) => string;
  close: string;
  ideas: { title: string; text: string; fill: string };
  how: { title: string; text: string[] };
};

const dicts: Record<Locale, FridgeDict> = {
  en: {
    name: "What can I cook?",
    title: "What can I cook with what I have?",
    intro: "Tick, say or photograph what you have, and watch the world light up with dinners you can make tonight.",
    seo: {
      title: "What can I cook with what I have? Fridge finder",
      description:
        "Tick, say or photograph what is in your fridge and see dinners from around the world you can make with it, starting with those that need no shopping.",
    },
    shelves: { meat: "Meat and fish", dairy: "Dairy and eggs", veg: "Vegetables", fresh: "Citrus and herbs", cupboard: "In the cupboard" },
    search: "Something else at home?",
    noFood: (q) => `We do not know “${q}” yet`,
    countedOn: "Already counted in",
    note: { title: "We count on these", text: "Oil, salt, pepper, butter, flour, sugar, stock, vinegar and dried spices" },
    dishes: (n) => (n === 1 ? "dish" : "dishes"),
    countries: (n) => (n === 1 ? "from 1 country" : `from ${n} countries`),
    empty: "Empty the fridge",
    example: "Fill it with an example",
    nothing: "Tick something and the first countries light up.",
    noDish: "No dish fits yet. Add one more thing, such as onions or garlic.",
    groups: ["Nothing to buy", "One thing to buy", "Two things to buy", "Three things to buy"],
    buy: "To buy:",
    showAll: (n) => `Show all ${n}`,
    seeDishes: (n) => (n === 1 ? "See the dish" : `See ${n} dishes`),
    close: "Close",
    ideas: {
      title: "Dinner ideas by what you have",
      text: "Common things at home, and what they become in other kitchens.",
      fill: "Fill the fridge with this",
    },
    how: {
      title: "How it works",
      text: [
        "The fridge knows the ingredients of every recipe on Forkmundo. A dish shows up when you have the thing it is built on, such as the chicken or the fish, and at most three more things are missing. Oil, salt, butter, flour, stock and dried spices are in most kitchens, so they are never counted as something to buy.",
        "You can also say what you have, or take a photo of the open fridge. The foods that are recognised get ticked, and you can tap away anything that is wrong. An AI reads the photo, which is not saved, and your browser turns speech into text, so Forkmundo never gets the sound.",
        "New recipes are added every day, so the same fridge can light up new countries next week. What you tick is kept on your own device.",
      ],
    },
  },
  es: {
    name: "¿Qué cocino hoy?",
    title: "¿Qué cocino hoy con lo que tengo?",
    intro: "Marca, di o fotografía lo que tienes y mira cómo se ilumina el mundo con cenas que puedes hacer esta noche.",
    seo: {
      title: "¿Qué cocino hoy? Recetas con lo que tienes",
      description:
        "Marca, di o fotografía lo que hay en tu nevera y descubre cenas de todo el mundo para hoy, empezando por las que no necesitan ninguna compra.",
    },
    shelves: { meat: "Carne y pescado", dairy: "Lácteos y huevos", veg: "Verduras", fresh: "Cítricos y hierbas", cupboard: "En la despensa" },
    search: "¿Tienes algo más en casa?",
    noFood: (q) => `Aún no conocemos «${q}»`,
    countedOn: "Ya contamos con ello",
    note: { title: "Contamos con esto", text: "Aceite, sal, pimienta, mantequilla, harina, azúcar, caldo, vinagre y especias secas" },
    dishes: (n) => (n === 1 ? "plato" : "platos"),
    countries: (n) => (n === 1 ? "de 1 país" : `de ${n} países`),
    empty: "Vaciar la nevera",
    example: "Llenarla con un ejemplo",
    nothing: "Marca algo y se encenderán los primeros países.",
    noDish: "Aún no hay ningún plato. Añade algo más, como cebolla o ajo.",
    groups: ["Sin comprar nada", "Falta una cosa", "Faltan dos cosas", "Faltan tres cosas"],
    buy: "Por comprar:",
    showAll: (n) => `Ver los ${n}`,
    seeDishes: (n) => (n === 1 ? "Ver el plato" : `Ver ${n} platos`),
    close: "Cerrar",
    ideas: {
      title: "Ideas de cena según lo que tengas",
      text: "Cosas que casi siempre hay en casa, y en qué se convierten en otras cocinas.",
      fill: "Llenar la nevera con esto",
    },
    how: {
      title: "Cómo funciona",
      text: [
        "La nevera conoce los ingredientes de todas las recetas de Forkmundo. Un plato aparece cuando tienes lo principal, como el pollo o el pescado, y faltan como mucho tres cosas más. El aceite, la sal, la mantequilla, la harina, el caldo y las especias secas están en casi todas las cocinas, así que nunca cuentan como compra.",
        "También puedes decir lo que tienes o hacer una foto de la nevera abierta. Los alimentos que se reconocen quedan marcados, y puedes quitar con un toque lo que no sea correcto. Una IA lee la foto, que no se guarda, y tu navegador convierte la voz en texto, así que Forkmundo nunca recibe el sonido.",
        "Cada día añadimos recetas, así que la misma nevera puede encender nuevos países la semana que viene. Lo que marcas se guarda solo en tu dispositivo.",
      ],
    },
  },
  fr: {
    name: "Que cuisiner ce soir ?",
    title: "Que cuisiner ce soir avec ce que j’ai ?",
    intro: "Cochez, dites ou photographiez ce que vous avez, et regardez le monde s’illuminer de dîners à préparer ce soir.",
    seo: {
      title: "Que cuisiner ce soir avec ce que j’ai au frigo ?",
      description:
        "Cochez, dites ou photographiez ce que vous avez au frigo et découvrez des dîners du monde entier, d’abord ceux qui ne demandent aucune course.",
    },
    shelves: { meat: "Viande et poisson", dairy: "Crèmerie et œufs", veg: "Légumes", fresh: "Agrumes et herbes", cupboard: "Dans le placard" },
    search: "Autre chose à la maison ?",
    noFood: (q) => `Nous ne connaissons pas encore « ${q} »`,
    countedOn: "Déjà compté",
    note: { title: "On compte dessus", text: "Huile, sel, poivre, beurre, farine, sucre, bouillon, vinaigre et épices séchées" },
    dishes: (n) => (n <= 1 ? "plat" : "plats"),
    countries: (n) => (n <= 1 ? `de ${n} pays` : `de ${n} pays`),
    empty: "Vider le frigo",
    example: "Le remplir avec un exemple",
    nothing: "Cochez quelque chose et les premiers pays s’allument.",
    noDish: "Aucun plat pour l’instant. Ajoutez une chose, comme des oignons ou de l’ail.",
    groups: ["Rien à acheter", "Une chose à acheter", "Deux choses à acheter", "Trois choses à acheter"],
    buy: "À acheter :",
    showAll: (n) => `Voir les ${n}`,
    seeDishes: (n) => (n <= 1 ? "Voir le plat" : `Voir les ${n} plats`),
    close: "Fermer",
    ideas: {
      title: "Des idées selon ce que vous avez",
      text: "Ce qu’on a souvent à la maison, et ce que cela devient dans d’autres cuisines.",
      fill: "Remplir le frigo avec ça",
    },
    how: {
      title: "Comment ça marche",
      text: [
        "Le frigo connaît les ingrédients de toutes les recettes de Forkmundo. Un plat apparaît quand vous avez l’élément principal, comme le poulet ou le poisson, et qu’il manque au plus trois autres choses. L’huile, le sel, le beurre, la farine, le bouillon et les épices séchées se trouvent dans presque toutes les cuisines : ils ne comptent donc jamais comme un achat.",
        "Vous pouvez aussi dire ce que vous avez, ou prendre en photo le frigo ouvert. Les aliments reconnus sont cochés, et vous retirez d’un toucher ce qui est faux. Une IA lit la photo, qui n’est pas enregistrée, et votre navigateur transforme la voix en texte : Forkmundo ne reçoit jamais le son.",
        "De nouvelles recettes arrivent chaque jour : le même frigo peut donc allumer de nouveaux pays la semaine prochaine. Ce que vous cochez reste sur votre appareil.",
      ],
    },
  },
  de: {
    name: "Was koche ich heute?",
    title: "Was koche ich heute?",
    intro: "Hak an, sag oder fotografier, was du da hast, und sieh zu, wie die Welt aufleuchtet: mit Gerichten für heute Abend.",
    seo: {
      title: "Was koche ich heute? Rezepte nach Zutaten finden",
      description:
        "Hak an, sag oder fotografier, was im Kühlschrank liegt, und entdecke Gerichte aus aller Welt. Zuerst die, für die du nichts einkaufen musst.",
    },
    shelves: { meat: "Fleisch und Fisch", dairy: "Milch und Eier", veg: "Gemüse", fresh: "Zitrus und Kräuter", cupboard: "Im Vorrat" },
    search: "Hast du noch etwas da?",
    noFood: (q) => `„${q}“ kennen wir noch nicht`,
    countedOn: "Schon eingerechnet",
    note: { title: "Damit rechnen wir", text: "Öl, Salz, Pfeffer, Butter, Mehl, Zucker, Brühe, Essig und getrocknete Gewürze" },
    dishes: (n) => (n === 1 ? "Gericht" : "Gerichte"),
    countries: (n) => (n === 1 ? "aus 1 Land" : `aus ${n} Ländern`),
    empty: "Kühlschrank leeren",
    example: "Mit einem Beispiel füllen",
    nothing: "Hak etwas an, und die ersten Länder leuchten auf.",
    noDish: "Noch passt kein Gericht. Nimm noch etwas dazu, zum Beispiel Zwiebeln oder Knoblauch.",
    groups: ["Nichts einkaufen", "Eine Sache einkaufen", "Zwei Sachen einkaufen", "Drei Sachen einkaufen"],
    buy: "Noch kaufen:",
    showAll: (n) => `Alle ${n} zeigen`,
    seeDishes: (n) => (n === 1 ? "Zum Gericht" : `${n} Gerichte ansehen`),
    close: "Schließen",
    ideas: {
      title: "Ideen nach dem, was du da hast",
      text: "Was fast immer zu Hause ist, und was andere Küchen daraus machen.",
      fill: "Kühlschrank damit füllen",
    },
    how: {
      title: "So funktioniert es",
      text: [
        "Der Kühlschrank kennt die Zutaten aller Rezepte auf Forkmundo. Ein Gericht erscheint, wenn du das Wichtigste dafür hast, zum Beispiel das Hähnchen oder den Fisch, und höchstens drei weitere Sachen fehlen. Öl, Salz, Butter, Mehl, Brühe und getrocknete Gewürze gibt es in fast jeder Küche, deshalb zählen sie nie als Einkauf.",
        "Du kannst auch sagen, was du da hast, oder den offenen Kühlschrank fotografieren. Erkannte Lebensmittel werden angehakt, und was nicht stimmt, tippst du einfach weg. Eine KI liest das Foto, das nicht gespeichert wird, und dein Browser macht aus der Sprache Text, Forkmundo bekommt den Ton also nie.",
        "Jeden Tag kommen neue Rezepte dazu, derselbe Kühlschrank kann also nächste Woche neue Länder aufleuchten lassen. Was du anhakst, bleibt auf deinem Gerät.",
      ],
    },
  },
};

export const fridgeDict = (locale: Locale): FridgeDict => dicts[locale];
