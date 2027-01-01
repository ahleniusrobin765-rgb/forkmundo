/**
 * The dinner party menus: three courses from one country, and when to do what so that they are ready in turn. Everything
 * is counted in minutes from the moment the first course is on the table. Server only: the page sends the browser the
 * words of its own language. `npm run validate` checks that nobody has to do two things at the same time.
 */
import type { Locale } from "./i18n";
import type { Unit } from "./recipes";

export type Words = Record<Locale, string>;

/** What is done to one of the courses, and when. */
export type PlanStep = {
  /** 0 is the starter, 1 the main course and 2 the dessert. */
  course: number;
  /** First and last step of the recipe that it covers, counted from 1. Null for what the recipe does not say. */
  steps: [number, number] | null;
  /** Null: the day before. */
  at: number | null;
  /** Minutes with something to do, and after that minutes when it looks after itself. */
  work: number;
  alone: number;
  text: Words;
};

export type Course = {
  /** The recipe's id. */
  recipe: string;
  /** How many steps the recipe had when the plan was written. With another number the plan does not show its words. */
  steps: number;
  /** When it is on the table. */
  serve: number;
  /** Baked or built in one piece: buy for the whole recipe, however few are coming. */
  whole?: boolean;
  /** How many it is enough for as part of this menu, where the recipe says something else. */
  servings?: number;
  /** Shorter than the recipe's title. */
  name: Words;
};

export type Side = { course: number; qty: number; unit: Unit | null; name: Words };

export type Evening = {
  /** The country, as in lib/countries.ts. */
  id: string;
  /** The drawings in assets/cities and assets/patterns. */
  city: string;
  slug: Words;
  courses: [Course, Course, Course];
  /** Served with it, but not in the recipe. Amounts per person. */
  sides: Side[];
  plan: PlanStep[];
  look: {
    /** From high up down to the horizon. */
    sky: [string, string, string];
    /** Shape of the photos, in a box of 1 by 1. */
    window: string;
  };
};

const words = (en: string, es: string, fr: string, de: string): Words => ({ en, es, fr, de });
const everywhere = (name: string): Words => words(name, name, name, name);

/** On the day. `steps` is "2" or "2-4", or "" for something the recipe does not say. */
function on(course: number, steps: string, at: number, work: number, alone: number, ...text: [string, string, string, string]): PlanStep {
  return { course, steps: range(steps), at, work, alone, text: words(...text) };
}

/** The day before. */
function before(course: number, steps: string, work: number, ...text: [string, string, string, string]): PlanStep {
  return { course, steps: range(steps), at: null, work, alone: 0, text: words(...text) };
}

function range(steps: string): [number, number] | null {
  if (!steps) return null;
  const [from, to = from] = steps.split("-").map(Number);
  return [from, to];
}

export const evenings: Evening[] = [
  {
    id: "italy",
    city: "rome",
    slug: words("italian", "cena-italiana", "repas-italien", "italienisch"),
    courses: [
      { recipe: "sicilian-sweet-and-sour-caponata", steps: 6, serve: 0, name: everywhere("Caponata") },
      { recipe: "milanese-osso-buco", steps: 5, serve: 40, name: words("Osso buco", "Ossobuco", "Osso buco", "Osso Buco") },
      { recipe: "classic-italian-tiramisu", steps: 6, serve: 90, whole: true, name: words("Tiramisu", "Tiramisú", "Tiramisu", "Tiramisu") },
    ],
    sides: [
      { course: 0, qty: 0.25, unit: null, name: words("loaf of crusty bread", "barra de pan rústico", "pain de campagne", "Weißbrot") },
      { course: 1, qty: 60, unit: "g", name: words("quick-cook polenta", "polenta instantánea", "polenta précuite", "Instant-Polenta") },
    ],
    plan: [
      before(2, "1-5", 35, "Make the tiramisu and leave it in the fridge overnight", "Prepara el tiramisú y déjalo en la nevera toda la noche", "Préparez le tiramisu et laissez-le une nuit au frais", "Tiramisu zubereiten und über Nacht kalt stellen"),
      on(0, "1", -245, 10, 30, "Dice the aubergines and salt them", "Corta las berenjenas en dados y sálalas", "Coupez les aubergines en dés et salez-les", "Auberginen würfeln und salzen"),
      on(0, "2", -205, 20, 0, "Pat them dry and fry them in two batches", "Sécalas y fríelas en dos tandas", "Séchez-les et faites-les dorer en deux fois", "Trocken tupfen und in zwei Portionen braten"),
      on(0, "3-4", -185, 12, 8, "Soften onion and celery, then add olives, capers and tomatoes", "Ablanda la cebolla y el apio y añade aceitunas, alcaparras y tomate", "Faites fondre oignon et céleri, puis ajoutez olives, câpres et tomates", "Zwiebel und Sellerie dünsten, dann Oliven, Kapern und Tomaten dazu"),
      on(0, "5-6", -165, 8, 60, "Stir in vinegar, sugar and basil, then leave it to cool", "Añade vinagre, azúcar y albahaca y deja enfriar", "Ajoutez vinaigre, sucre et basilic, puis laissez refroidir", "Essig, Zucker und Basilikum einrühren, dann abkühlen lassen"),
      on(1, "1", -150, 15, 0, "Chop the vegetables, then season and flour the shanks", "Pica las verduras, salpimienta la carne y pásala por harina", "Hachez les légumes, puis assaisonnez et farinez les jarrets", "Gemüse würfeln, Beinscheiben würzen und mehlieren"),
      on(1, "2", -135, 8, 0, "Brown the shanks on both sides", "Dora la carne por los dos lados", "Faites dorer les jarrets des deux côtés", "Beinscheiben von beiden Seiten anbraten"),
      on(1, "3", -127, 8, 0, "Soften the vegetables in the same pot", "Sofríe las verduras en la misma cazuela", "Faites suer les légumes dans la même cocotte", "Gemüse im selben Topf anschwitzen"),
      on(1, "4", -119, 6, 125, "Pour in wine, tomatoes and stock and let it braise", "Vierte vino, tomate y caldo y deja que se haga a fuego lento", "Versez vin, tomates et bouillon et laissez mijoter", "Mit Wein, Tomaten und Brühe aufgießen und schmoren lassen"),
      on(0, "", -12, 6, 0, "Taste the caponata and slice the bread", "Prueba la caponata y corta el pan", "Goûtez la caponata et tranchez le pain", "Caponata abschmecken und Brot aufschneiden"),
      on(1, "", 18, 10, 0, "Cook the polenta", "Cuece la polenta", "Faites cuire la polenta", "Polenta kochen"),
      on(1, "5", 29, 6, 0, "Mix the gremolata and scatter it over the meat", "Mezcla la gremolata y repártela sobre la carne", "Préparez la gremolata et parsemez-en la viande", "Gremolata mischen und über das Fleisch streuen"),
      on(2, "6", 84, 4, 0, "Dust the tiramisu with cocoa", "Espolvorea el tiramisú con cacao", "Saupoudrez le tiramisu de cacao", "Tiramisu mit Kakao bestäuben"),
    ],
    look: { sky: ["#4a1830", "#c4553d", "#fbc27a"], window: "M0 1V.385A.5 .385 0 0 1 1 .385V1Z" },
  },
  {
    id: "france",
    city: "paris",
    slug: words("french", "cena-francesa", "repas-francais", "franzoesisch"),
    courses: [
      { recipe: "french-gougeres-cheese-puffs", steps: 6, serve: 0, whole: true, name: everywhere("Gougères") },
      { recipe: "coq-au-vin", steps: 5, serve: 40, name: words("Coq au vin", "Coq au vin", "Coq au vin", "Coq au Vin") },
      { recipe: "french-apple-tarte-tatin", steps: 5, serve: 90, whole: true, name: words("Tarte Tatin", "Tarta Tatin", "Tarte Tatin", "Tarte Tatin") },
    ],
    sides: [{ course: 1, qty: 0.25, unit: null, name: words("baguette", "baguette", "baguette", "Baguette") }],
    plan: [
      on(1, "1", -155, 15, 0, "Season the chicken and brown it in batches", "Salpimienta el pollo y dóralo por tandas", "Assaisonnez le poulet et faites-le dorer en plusieurs fois", "Hähnchen würzen und portionsweise anbraten"),
      on(1, "2", -140, 14, 0, "Fry the lardons, then the shallots and mushrooms", "Fríe el beicon y luego las chalotas y los champiñones", "Faites revenir les lardons, puis échalotes et champignons", "Speck auslassen, dann Schalotten und Champignons braten"),
      on(1, "3-4", -126, 5, 60, "Pour in wine and stock and let the chicken simmer", "Vierte vino y caldo y deja el pollo a fuego lento", "Versez vin et bouillon et laissez mijoter le poulet", "Mit Wein und Brühe aufgießen und das Hähnchen schmoren"),
      on(2, "1", -118, 20, 0, "Peel, halve and core the apples", "Pela las manzanas, pártelas por la mitad y quítales el corazón", "Épluchez les pommes, coupez-les en deux et épépinez-les", "Äpfel schälen, halbieren und entkernen"),
      on(2, "2-3", -98, 10, 0, "Make the caramel and pack the apples into it", "Haz el caramelo y coloca las manzanas bien juntas", "Faites le caramel et serrez-y les pommes", "Karamell kochen und die Äpfel dicht hineinsetzen"),
      on(2, "4", -88, 2, 14, "Let the apples cook gently in the caramel", "Deja que las manzanas se hagan despacio en el caramelo", "Laissez cuire les pommes doucement dans le caramel", "Äpfel im Karamell sanft garen"),
      on(0, "1-3", -80, 12, 5, "Boil milk and butter and beat in the flour", "Hierve la leche con la mantequilla y añade la harina", "Portez lait et beurre à ébullition, puis incorporez la farine", "Milch und Butter aufkochen und das Mehl einrühren"),
      on(0, "4-5", -62, 18, 0, "Beat in eggs and cheese and pipe small mounds", "Incorpora los huevos y el queso y forma montoncitos", "Incorporez œufs et fromage et dressez de petits choux", "Eier und Käse unterrühren und kleine Häufchen spritzen"),
      on(0, "6", -28, 1, 25, "Bake the gougères", "Hornea los gougères", "Enfournez les gougères", "Gougères backen"),
      on(1, "5", 12, 15, 0, "Warm the stew, lift out the chicken and boil down the sauce", "Calienta el guiso, saca el pollo y reduce la salsa", "Réchauffez le plat, retirez le poulet et faites réduire la sauce", "Erwärmen, Hähnchen herausheben und die Sauce einkochen"),
      on(2, "5", 28, 5, 45, "Lay the pastry over the apples, bake, then let it rest", "Cubre las manzanas con el hojaldre, hornea y deja reposar", "Posez la pâte sur les pommes, enfournez, puis laissez reposer", "Teig auf die Äpfel legen, backen und kurz ruhen lassen"),
      on(2, "", 80, 3, 0, "Turn the tart out onto a plate", "Dale la vuelta a la tarta sobre un plato", "Retournez la tarte sur un plat", "Tarte auf eine Platte stürzen"),
    ],
    look: { sky: ["#0d1740", "#36488f", "#f2a9a8"], window: "M0 1V.2C0 .06 .2 0 .5 0S1 .06 1 .2V1Z" },
  },
  {
    id: "spain",
    city: "valencia",
    slug: words("spanish", "cena-espanola", "repas-espagnol", "spanisch"),
    courses: [
      { recipe: "gambas-al-ajillo-spanish-garlic-prawns", steps: 5, serve: 0, name: words("Gambas al ajillo", "Gambas al ajillo", "Gambas al ajillo", "Gambas al Ajillo") },
      { recipe: "spanish-seafood-paella", steps: 5, serve: 55, name: words("Seafood paella", "Paella de marisco", "Paella aux fruits de mer", "Paella mit Meeresfrüchten") },
      { recipe: "basque-burnt-cheesecake", steps: 4, serve: 110, whole: true, name: words("Burnt cheesecake", "Tarta de queso vasca", "Cheesecake basque", "Baskischer Käsekuchen") },
    ],
    sides: [],
    plan: [
      before(2, "1-4", 15, "Bake the cheesecake, let it cool and chill it overnight", "Hornea la tarta de queso, deja que se enfríe y guárdala en la nevera", "Faites cuire le cheesecake et laissez-le une nuit au frais", "Käsekuchen backen, abkühlen lassen und über Nacht kalt stellen"),
      on(1, "", -75, 22, 0, "Clean the mussels, chop the vegetables and soak the saffron", "Limpia los mejillones, pica las verduras y remoja el azafrán", "Nettoyez les moules, coupez les légumes et infusez le safran", "Muscheln putzen, Gemüse schneiden und Safran einweichen"),
      on(0, "1", -50, 10, 0, "Dry the prawns and slice the garlic", "Seca las gambas y lamina el ajo", "Séchez les crevettes et émincez l’ail", "Garnelen trocken tupfen und Knoblauch in Scheiben schneiden"),
      on(1, "1-2", -34, 18, 0, "Fry squid, onion and pepper, then garlic and tomatoes", "Sofríe el calamar, la cebolla y el pimiento, luego el ajo y el tomate", "Faites revenir calamar, oignon et poivron, puis ail et tomates", "Tintenfisch, Zwiebel und Paprika braten, dann Knoblauch und Tomaten"),
      on(0, "2-5", -10, 9, 0, "Sizzle garlic and chilli in the oil, then the prawns", "Dora el ajo y la guindilla en el aceite y añade las gambas", "Faites frémir ail et piment dans l’huile, puis les crevettes", "Knoblauch und Chili im Öl brutzeln, dann die Garnelen dazu"),
      on(1, "3", 15, 6, 10, "Stir in the rice, pour over hot stock and leave it alone", "Añade el arroz, vierte el caldo caliente y no lo toques", "Ajoutez le riz, versez le bouillon chaud et n’y touchez plus", "Reis einrühren, heißen Fond angießen und nicht mehr rühren"),
      on(1, "4", 31, 3, 10, "Press in the prawns and mussels", "Coloca las gambas y los mejillones sobre el arroz", "Enfoncez les gambas et les moules dans le riz", "Garnelen und Muscheln in den Reis drücken"),
      on(1, "5", 44, 2, 7, "Turn up the heat for the crust, then let it rest", "Sube el fuego para el socarrat y deja reposar", "Montez le feu pour la croûte, puis laissez reposer", "Für die Kruste kurz stark erhitzen, dann ruhen lassen"),
      on(2, "", 47, 2, 0, "Take the cheesecake out of the fridge", "Saca la tarta de queso de la nevera", "Sortez le cheesecake du réfrigérateur", "Käsekuchen aus dem Kühlschrank nehmen"),
    ],
    look: { sky: ["#5c1526", "#df5b2c", "#ffd071"], window: "M0 1V.3H.06C.06 .12 .26 0 .5 0S.94 .12 .94 .3H1V1Z" },
  },
  {
    id: "greece",
    city: "athens",
    slug: words("greek", "cena-griega", "repas-grec", "griechisch"),
    courses: [
      { recipe: "greek-salad-horiatiki", steps: 4, serve: 0, name: words("Greek salad", "Ensalada griega", "Salade grecque", "Griechischer Salat") },
      { recipe: "greek-moussaka", steps: 5, serve: 40, whole: true, name: words("Moussaka", "Musaka", "Moussaka", "Moussaka") },
      { recipe: "greek-baklava", steps: 7, serve: 95, whole: true, name: everywhere("Baklava") },
    ],
    sides: [{ course: 0, qty: 0.25, unit: null, name: words("loaf of crusty bread", "barra de pan rústico", "pain de campagne", "Weißbrot") }],
    plan: [
      before(2, "1-7", 45, "Bake the baklava and let it soak up the syrup", "Hornea la baklava y deja que absorba el almíbar", "Faites cuire le baklava et laissez-le s’imbiber de sirop", "Baklava backen und den Sirup einziehen lassen"),
      on(1, "1", -140, 18, 25, "Slice aubergines and potatoes, brush with oil and roast", "Corta berenjenas y patatas, úntalas con aceite y ásalas", "Tranchez aubergines et pommes de terre, huilez et enfournez", "Auberginen und Kartoffeln in Scheiben ölen und rösten"),
      on(1, "2", -120, 18, 20, "Fry onion and lamb, then let the sauce simmer", "Sofríe la cebolla y el cordero y deja cocer la salsa", "Faites revenir oignon et agneau, puis laissez mijoter", "Zwiebel und Lammhack anbraten, dann köcheln lassen"),
      on(1, "3", -82, 10, 0, "Whisk the béchamel", "Prepara la bechamel", "Préparez la béchamel", "Béchamel rühren"),
      on(1, "4", -72, 10, 0, "Layer everything in the dish", "Monta las capas en la fuente", "Montez les couches dans le plat", "Alles in die Form schichten"),
      on(0, "1", -45, 4, 10, "Slice the onion and put it in cold water", "Corta la cebolla y ponla en agua fría", "Émincez l’oignon et plongez-le dans l’eau froide", "Zwiebel schneiden und in kaltes Wasser legen"),
      on(1, "5", -33, 1, 65, "Bake the moussaka, then let it rest", "Hornea la musaka y deja que repose", "Enfournez la moussaka, puis laissez-la reposer", "Moussaka backen, dann ruhen lassen"),
      on(0, "2", -30, 14, 0, "Cut tomatoes, cucumber and pepper", "Corta los tomates, el pepino y el pimiento", "Coupez tomates, concombre et poivron", "Tomaten, Gurke und Paprika schneiden"),
      on(0, "3", -13, 2, 5, "Toss with oil and vinegar", "Aliña con aceite y vinagre", "Assaisonnez d’huile et de vinaigre", "Mit Öl und Essig mischen"),
      on(0, "4", -5, 3, 0, "Lay the feta on top and sprinkle with oregano", "Pon el feta encima y espolvorea con orégano", "Posez la feta dessus et parsemez d’origan", "Feta obenauf legen und mit Oregano bestreuen"),
      on(2, "", 88, 6, 0, "Make coffee and put out the baklava", "Haz café y saca la baklava", "Préparez le café et servez le baklava", "Kaffee kochen und Baklava auf den Tisch stellen"),
    ],
    look: { sky: ["#08263f", "#1a6fa3", "#a9dbe6"], window: "M0 1V.15L.5 0L1 .15V1Z" },
  },
  {
    id: "morocco",
    city: "marrakech",
    slug: words("moroccan", "cena-marroqui", "repas-marocain", "marokkanisch"),
    courses: [
      { recipe: "moroccan-harira-soup", steps: 5, serve: 0, name: everywhere("Harira") },
      { recipe: "moroccan-chicken-tagine-with-olives-and-preserved-lemon", steps: 6, serve: 40, name: words("Chicken tagine", "Tajín de pollo", "Tajine de poulet", "Hähnchen-Tajine") },
      { recipe: "moroccan-orange-and-almond-cake", steps: 6, serve: 90, whole: true, name: words("Orange and almond cake", "Tarta de naranja y almendra", "Gâteau orange et amande", "Orangen-Mandel-Kuchen") },
    ],
    sides: [{ course: 1, qty: 75, unit: "g", name: words("couscous", "cuscús", "semoule de couscous", "Couscous") }],
    plan: [
      before(2, "1-5", 30, "Bake the orange cake, it is even better the next day", "Hornea la tarta de naranja, al día siguiente está aún más rica", "Faites cuire le gâteau à l’orange, il est encore meilleur le lendemain", "Orangenkuchen backen, am nächsten Tag schmeckt er noch besser"),
      before(1, "1", 10, "Rub the chicken with the spices and leave it in the fridge", "Frota el pollo con las especias y déjalo en la nevera", "Frottez le poulet d’épices et laissez-le au frais", "Hähnchen mit den Gewürzen einreiben und kalt stellen"),
      on(1, "2", -105, 14, 0, "Brown the chicken, skin side first", "Dora el pollo, primero por la piel", "Faites dorer le poulet, côté peau d’abord", "Hähnchen anbraten, zuerst auf der Hautseite"),
      on(1, "3", -91, 12, 0, "Soften the onions in the same pot", "Ablanda las cebollas en la misma cazuela", "Faites fondre les oignons dans la même cocotte", "Zwiebeln im selben Topf weich dünsten"),
      on(1, "4", -79, 4, 40, "Pour in the stock and let the chicken simmer", "Vierte el caldo y deja el pollo a fuego lento", "Versez le bouillon et laissez mijoter le poulet", "Mit Brühe aufgießen und das Hähnchen schmoren lassen"),
      on(0, "1-2", -73, 24, 0, "Chop and fry the vegetables, then wake up the spices", "Pica y sofríe las verduras y tuesta las especias", "Hachez et faites revenir les légumes, puis torréfiez les épices", "Gemüse hacken und anbraten, dann die Gewürze anrösten"),
      on(0, "3", -49, 4, 25, "Add lentils, chickpeas, tomatoes and stock", "Añade lentejas, garbanzos, tomate y caldo", "Ajoutez lentilles, pois chiches, tomates et bouillon", "Linsen, Kichererbsen, Tomaten und Brühe dazugeben"),
      on(0, "4", -16, 3, 6, "Stir in the noodles and half the herbs", "Añade los fideos y la mitad de las hierbas", "Ajoutez les vermicelles et la moitié des herbes", "Nudeln und die Hälfte der Kräuter einrühren"),
      on(0, "5", -6, 5, 0, "Season and ladle up, with lemon wedges on the side", "Rectifica de sal y sirve con gajos de limón", "Assaisonnez et servez avec des quartiers de citron", "Abschmecken und mit Zitronenspalten anrichten"),
      on(1, "5", 14, 4, 14, "Warm the tagine with the olives and preserved lemon", "Calienta el tajín con las aceitunas y el limón en conserva", "Réchauffez le tajine avec les olives et le citron confit", "Tajine mit Oliven und Salzzitrone erwärmen"),
      on(1, "", 19, 4, 8, "Pour boiling water over the couscous", "Vierte agua hirviendo sobre el cuscús", "Versez de l’eau bouillante sur la semoule", "Couscous mit kochendem Wasser übergießen"),
      on(1, "6", 32, 4, 0, "Fluff the couscous and scatter coriander over the tagine", "Suelta el cuscús y reparte cilantro sobre el tajín", "Égrenez la semoule et parsemez le tajine de coriandre", "Couscous auflockern und Koriander über die Tajine streuen"),
      on(2, "6", 84, 4, 0, "Dust the cake with icing sugar and toasted almonds", "Decora la tarta con azúcar glas y almendras tostadas", "Décorez le gâteau de sucre glace et d’amandes grillées", "Kuchen mit Puderzucker und gerösteten Mandeln bestreuen"),
    ],
    look: { sky: ["#0f2740", "#2f6a78", "#f4a862"], window: "M.05 1V.5C-.04 .36 .02 .17 .5 0C.98 .17 1.04 .36 .95 .5V1Z" },
  },
  {
    id: "mexico",
    city: "merida",
    slug: words("mexican", "cena-mexicana", "repas-mexicain", "mexikanisch"),
    courses: [
      { recipe: "fresh-mexican-guacamole", steps: 5, serve: 0, name: everywhere("Guacamole") },
      { recipe: "mexican-cochinita-pibil", steps: 7, serve: 35, name: words("Cochinita pibil", "Cochinita pibil", "Cochinita pibil", "Cochinita Pibil") },
      { recipe: "mexican-tres-leches-cake", steps: 5, serve: 90, whole: true, name: words("Tres leches cake", "Pastel de tres leches", "Gâteau tres leches", "Tres-Leches-Kuchen") },
    ],
    sides: [{ course: 0, qty: 50, unit: "g", name: words("tortilla chips", "totopos", "chips de tortilla", "Tortillachips") }],
    plan: [
      before(2, "1-4", 30, "Bake the cake and let it drink up the three milks overnight", "Hornea el bizcocho y deja que absorba las tres leches toda la noche", "Faites cuire le gâteau et laissez-le boire les trois laits une nuit", "Kuchen backen und über Nacht die drei Milchsorten aufsaugen lassen"),
      before(1, "1-3", 20, "Marinate the pork and pickle the red onions", "Marina el cerdo y encurte la cebolla morada", "Faites mariner le porc et confire les oignons rouges", "Schweinefleisch marinieren und rote Zwiebeln einlegen"),
      on(1, "4-5", -285, 12, 240, "Wrap the pork in leaves or foil and put it in the oven", "Envuelve el cerdo en hojas o papel de aluminio y mételo en el horno", "Enveloppez le porc de feuilles ou d’aluminium et enfournez", "Fleisch in Blätter oder Alufolie wickeln und in den Ofen geben"),
      on(2, "5", -75, 10, 0, "Whip the cream and spread it over the cake", "Monta la nata y cubre el pastel", "Montez la crème et étalez-la sur le gâteau", "Sahne schlagen und auf dem Kuchen verstreichen"),
      on(1, "6", -32, 3, 25, "Unwrap the pork, turn up the heat, then let it rest", "Destapa el cerdo, sube el horno y luego deja reposar", "Ouvrez la papillote, montez le four, puis laissez reposer", "Fleisch aufdecken, Ofen hochdrehen, dann ruhen lassen"),
      on(0, "1-5", -26, 15, 0, "Mash the avocados and fold in the rest", "Machaca los aguacates y mezcla el resto", "Écrasez les avocats et incorporez le reste", "Avocados zerdrücken und den Rest unterheben"),
      on(1, "6", 14, 8, 0, "Shred the pork with two forks", "Desmenuza el cerdo con dos tenedores", "Effilochez le porc avec deux fourchettes", "Fleisch mit zwei Gabeln zerpflücken"),
      on(1, "7", 23, 8, 0, "Warm the tortillas and put everything on the table", "Calienta las tortillas y lleva todo a la mesa", "Réchauffez les tortillas et apportez tout à table", "Tortillas erwärmen und alles auf den Tisch stellen"),
      on(2, "", 84, 4, 0, "Cut the cake into squares", "Corta el pastel en cuadrados", "Coupez le gâteau en carrés", "Kuchen in Quadrate schneiden"),
    ],
    look: { sky: ["#4a1050", "#dd3d73", "#ffc25a"], window: "M0 1V.18H.1V.12H.2V.06H.3V0H.7V.06H.8V.12H.9V.18H1V1Z" },
  },
  {
    id: "brazil",
    city: "rio",
    slug: words("brazilian", "cena-brasilena", "repas-bresilien", "brasilianisch"),
    courses: [
      { recipe: "pao-de-queijo-brazilian-cheese-bread", steps: 5, serve: 0, whole: true, name: words("Pão de queijo", "Pão de queijo", "Pão de queijo", "Pão de Queijo") },
      { recipe: "brazilian-fish-moqueca", steps: 5, serve: 45, name: words("Fish moqueca", "Moqueca de pescado", "Moqueca de poisson", "Fisch-Moqueca") },
      { recipe: "brazilian-bolo-de-cenoura", steps: 6, serve: 95, whole: true, name: words("Carrot cake with chocolate", "Bizcocho de zanahoria", "Gâteau à la carotte", "Karottenkuchen mit Schokolade") },
    ],
    sides: [{ course: 1, qty: 75, unit: "g", name: words("long grain rice", "arroz de grano largo", "riz long", "Langkornreis") }],
    plan: [
      before(2, "1-4", 20, "Bake the carrot cake and wrap it well", "Hornea el bizcocho de zanahoria y envuélvelo bien", "Faites cuire le gâteau à la carotte et emballez-le bien", "Karottenkuchen backen und gut einwickeln"),
      on(2, "5-6", -115, 10, 20, "Melt the chocolate glaze and pour it over the cake", "Derrite el glaseado de chocolate y viértelo sobre el bizcocho", "Faites fondre le glaçage au chocolat et versez-le sur le gâteau", "Schokoglasur schmelzen und über den Kuchen gießen"),
      on(0, "1-2", -98, 10, 15, "Pour hot milk over the tapioca flour", "Vierte la leche caliente sobre el almidón de yuca", "Versez le lait chaud sur la fécule de tapioca", "Heiße Milch über das Tapiokamehl gießen"),
      on(0, "3", -73, 10, 0, "Beat in the eggs and the cheese", "Incorpora los huevos y el queso", "Incorporez les œufs et le fromage", "Eier und Käse unterrühren"),
      on(0, "4", -63, 14, 0, "Roll the dough into small balls", "Forma bolitas con la masa", "Façonnez de petites boules", "Den Teig zu kleinen Kugeln rollen"),
      on(1, "", -45, 12, 0, "Slice the onion, the peppers and the tomatoes", "Corta la cebolla, los pimientos y los tomates", "Émincez l’oignon, les poivrons et les tomates", "Zwiebel, Paprika und Tomaten in Scheiben schneiden"),
      on(0, "5", -28, 1, 25, "Bake the cheese breads", "Hornea los panes de queso", "Enfournez les pains au fromage", "Käsebällchen backen"),
      on(1, "1", -22, 5, 25, "Toss the fish with lime and garlic", "Marina el pescado con lima y ajo", "Mélangez le poisson avec le citron vert et l’ail", "Fisch mit Limette und Knoblauch mischen"),
      on(1, "", 4, 3, 18, "Put the rice on", "Pon a cocer el arroz", "Lancez la cuisson du riz", "Reis aufsetzen"),
      on(1, "2", 8, 9, 0, "Soften the onion and the peppers", "Ablanda la cebolla y los pimientos", "Faites fondre l’oignon et les poivrons", "Zwiebel und Paprika weich dünsten"),
      on(1, "3-4", 17, 5, 15, "Layer tomatoes and fish and pour over the coconut milk", "Pon capas de tomate y pescado y vierte la leche de coco", "Superposez tomates et poisson, puis versez le lait de coco", "Tomaten und Fisch einschichten, Kokosmilch darübergießen"),
      on(1, "5", 38, 3, 0, "Finish with lime and coriander", "Termina con lima y cilantro", "Terminez avec du citron vert et de la coriandre", "Mit Limette und Koriander abschmecken"),
      on(2, "", 89, 4, 0, "Cut the cake and make coffee", "Corta el bizcocho y haz café", "Coupez le gâteau et préparez le café", "Kuchen anschneiden und Kaffee kochen"),
    ],
    look: { sky: ["#06343c", "#12826f", "#ffdc73"], window: "M0 1V.4C0 .12 .14 0 .46 0H1V.62C1 .88 .86 1 .54 1Z" },
  },
  {
    id: "united-kingdom",
    city: "london",
    slug: words("british", "cena-britanica", "repas-britannique", "britisch"),
    courses: [
      { recipe: "welsh-rarebit", steps: 5, serve: 0, servings: 4, name: words("Welsh rarebit", "Welsh rarebit", "Welsh rarebit", "Welsh Rarebit") },
      { recipe: "classic-british-beef-wellington", steps: 7, serve: 50, whole: true, name: words("Beef Wellington", "Solomillo Wellington", "Bœuf Wellington", "Beef Wellington") },
      { recipe: "british-sticky-toffee-pudding", steps: 7, serve: 105, whole: true, name: words("Sticky toffee pudding", "Sticky toffee pudding", "Sticky toffee pudding", "Sticky Toffee Pudding") },
    ],
    sides: [
      { course: 1, qty: 250, unit: "g", name: words("new potatoes", "patatas nuevas", "pommes de terre nouvelles", "kleine Kartoffeln") },
      { course: 1, qty: 120, unit: "g", name: words("green beans", "judías verdes", "haricots verts", "grüne Bohnen") },
    ],
    plan: [
      before(1, "1-5", 55, "Sear the beef and wrap it in mushrooms, ham and pastry", "Sella la carne y envuélvela en champiñones, jamón y hojaldre", "Saisissez le bœuf et enveloppez-le de champignons, jambon et pâte", "Rinderfilet anbraten und in Pilze, Schinken und Teig wickeln"),
      on(2, "1-4", -150, 25, 0, "Soak the dates and stir the sponge together", "Remoja los dátiles y prepara la masa", "Trempez les dattes et préparez la pâte", "Datteln einweichen und den Teig rühren"),
      on(2, "5", -125, 1, 30, "Bake the sponge", "Hornea el bizcocho", "Enfournez le gâteau", "Kuchen backen"),
      on(2, "6", -114, 8, 0, "Simmer the toffee sauce", "Cuece la salsa de toffee", "Faites frémir la sauce au caramel", "Toffeesauce köcheln"),
      on(2, "7", -93, 4, 10, "Poke holes in the sponge and pour over half the sauce", "Pincha el bizcocho y vierte la mitad de la salsa", "Piquez le gâteau et versez la moitié de la sauce", "Kuchen einstechen und mit der Hälfte der Sauce tränken"),
      on(1, "", -60, 12, 0, "Scrub the potatoes and trim the beans", "Lava las patatas y despunta las judías", "Brossez les pommes de terre et équeutez les haricots", "Kartoffeln bürsten und Bohnen putzen"),
      on(0, "1", -25, 5, 0, "Toast the bread under the grill", "Tuesta el pan bajo el gratinador", "Grillez le pain sous le gril", "Brot unter dem Grill rösten"),
      on(0, "2-3", -20, 9, 0, "Melt the Cheddar into ale and mustard", "Funde el cheddar con la cerveza y la mostaza", "Faites fondre le cheddar dans la bière et la moutarde", "Cheddar in Ale und Senf schmelzen"),
      on(0, "4-5", -11, 5, 0, "Spread it on the toast and grill until golden", "Repártelo sobre el pan y gratina hasta que se dore", "Étalez sur le pain et faites gratiner", "Auf das Brot streichen und goldbraun überbacken"),
      on(1, "6-7", -6, 5, 47, "Glaze the Wellington, bake it, then let it rest", "Pinta el Wellington con huevo, hornéalo y deja reposar", "Dorez le Wellington, enfournez-le, puis laissez reposer", "Wellington bestreichen, backen und ruhen lassen"),
      on(1, "", 18, 4, 20, "Boil the potatoes, with the beans for the last few minutes", "Cuece las patatas y añade las judías en los últimos minutos", "Faites cuire les pommes de terre, puis les haricots à la fin", "Kartoffeln kochen, die Bohnen in den letzten Minuten dazu"),
      on(2, "", 92, 6, 0, "Warm the pudding and the rest of the sauce", "Calienta el pudin y el resto de la salsa", "Réchauffez le pudding et le reste de sauce", "Pudding und restliche Sauce erwärmen"),
    ],
    look: { sky: ["#1a1838", "#5a4a80", "#eeae9c"], window: "M0 1V.2Q.04 .09 .25 .05L.5 0L.75 .05Q.96 .09 1 .2V1Z" },
  },
  {
    id: "ukraine",
    city: "kyiv",
    slug: words("ukrainian", "cena-ucraniana", "repas-ukrainien", "ukrainisch"),
    courses: [
      { recipe: "ukrainian-vegetarian-borscht", steps: 7, serve: 0, name: words("Borscht", "Borsch", "Bortsch", "Borschtsch") },
      { recipe: "chicken-kiev", steps: 6, serve: 40, name: words("Chicken Kiev", "Pollo a la Kiev", "Poulet à la Kiev", "Hähnchen Kiew") },
      { recipe: "ukrainian-syrniki-quark-pancakes", steps: 6, serve: 95, name: words("Syrniki with jam", "Syrniki con mermelada", "Syrniki à la confiture", "Syrniki mit Konfitüre") },
    ],
    sides: [{ course: 1, qty: 250, unit: "g", name: words("new potatoes", "patatas nuevas", "pommes de terre nouvelles", "kleine Kartoffeln") }],
    plan: [
      before(1, "1-4", 40, "Fill, roll and bread the chicken", "Rellena, enrolla y empana el pollo", "Farcissez, roulez et panez le poulet", "Hähnchen füllen, aufrollen und panieren"),
      before(2, "1-4", 15, "Shape the syrniki", "Da forma a los syrniki", "Façonnez les syrniki", "Syrniki formen"),
      on(0, "1", -105, 25, 0, "Chop and grate the vegetables, then soften onion and carrots", "Pica y ralla las verduras y ablanda la cebolla y la zanahoria", "Hachez et râpez les légumes, puis faites fondre oignon et carottes", "Gemüse hacken und raspeln, Zwiebel und Karotten dünsten"),
      on(0, "2", -80, 6, 0, "Stir in the beetroot, tomato purée and vinegar", "Añade la remolacha, el concentrado de tomate y el vinagre", "Ajoutez betterave, concentré de tomate et vinaigre", "Rote Bete, Tomatenmark und Essig einrühren"),
      on(0, "3", -74, 4, 20, "Pour in the stock and add the potatoes", "Vierte el caldo y añade las patatas", "Versez le bouillon et ajoutez les pommes de terre", "Brühe angießen und Kartoffeln dazugeben"),
      on(0, "4", -50, 3, 10, "Add the cabbage", "Añade el repollo", "Ajoutez le chou", "Kohl dazugeben"),
      on(0, "5", -37, 2, 5, "Stir in beans and garlic", "Incorpora las alubias y el ajo", "Ajoutez haricots et ail", "Bohnen und Knoblauch einrühren"),
      on(0, "6", -29, 3, 10, "Season with dill and let it rest", "Sazona con eneldo y deja reposar", "Assaisonnez d’aneth et laissez reposer", "Mit Dill abschmecken und ziehen lassen"),
      on(1, "", -14, 3, 22, "Put the potatoes for the main course on to boil", "Pon a cocer las patatas del plato principal", "Lancez la cuisson des pommes de terre du plat", "Kartoffeln für den Hauptgang aufsetzen"),
      on(0, "7", -6, 5, 0, "Ladle up with soured cream and rye bread", "Sirve con nata agria y pan de centeno", "Servez avec de la crème aigre et du pain de seigle", "Mit saurer Sahne und Roggenbrot anrichten"),
      on(1, "", 12, 3, 0, "Drain the potatoes and toss them in butter", "Escurre las patatas y saltéalas con mantequilla", "Égouttez les pommes de terre et enrobez-les de beurre", "Kartoffeln abgießen und in Butter schwenken"),
      on(1, "5", 15, 18, 0, "Fry the chicken in hot oil, two at a time", "Fríe el pollo en aceite caliente, de dos en dos", "Faites frire le poulet, deux morceaux à la fois", "Hähnchen in heißem Öl frittieren, je zwei Stück"),
      on(1, "6", 33, 2, 3, "Let it drain and rest", "Déjalo escurrir y reposar", "Laissez égoutter et reposer", "Abtropfen und kurz ruhen lassen"),
      on(2, "5", 76, 16, 0, "Fry the syrniki golden on both sides", "Fríe los syrniki hasta que se doren por los dos lados", "Faites dorer les syrniki des deux côtés", "Syrniki von beiden Seiten goldbraun braten"),
      on(2, "6", 92, 2, 0, "Top with soured cream and jam", "Cubre con nata agria y mermelada", "Nappez de crème aigre et de confiture", "Mit saurer Sahne und Konfitüre servieren"),
    ],
    look: { sky: ["#0c2a63", "#3f7fc4", "#ffdf7e"], window: "M0 1V.36C0 .21 .16 .17 .3 .125C.42 .085 .47 .05 .5 0C.53 .05 .58 .085 .7 .125C.84 .17 1 .21 1 .36V1Z" },
  },
];

/* ---------- Worked out from the plan ---------- */

export const courses = [0, 1, 2] as const;

/** Minutes of work the day before and on the day. */
export const workOf = (e: Evening) => ({
  before: e.plan.reduce((sum, s) => sum + (s.at === null ? s.work : 0), 0),
  day: e.plan.reduce((sum, s) => sum + (s.at === null ? 0 : s.work), 0),
});

/** What is wrong with a plan, for `npm run validate`: one cook, and every dish in the order of its recipe. */
export function problemsOf(e: Evening): string[] {
  const out: string[] = [];
  const day = e.plan.filter((s) => s.at !== null).map((s) => ({ ...s, at: s.at! }));
  day.forEach((s, i) => {
    const next = day[i + 1];
    if (next && s.at + s.work > next.at) out.push(`"${s.text.en}" is not finished when "${next.text.en}" begins`);
  });
  e.courses.forEach((c, course) => {
    const own = e.plan.filter((s) => s.course === course);
    const covered = new Set(own.flatMap((s) => (s.steps ? Array.from({ length: s.steps[1] - s.steps[0] + 1 }, (_, i) => s.steps![0] + i) : [])));
    for (let n = 1; n <= c.steps; n++) if (!covered.has(n)) out.push(`${c.recipe}: nothing covers step ${n}`);
    if (Math.max(...covered) > c.steps) out.push(`${c.recipe}: has no step ${Math.max(...covered)}`);
    const withSteps = own.filter((s) => s.steps);
    withSteps.forEach((s, i) => {
      const next = withSteps[i + 1];
      if (!next) return;
      if (next.steps![0] < s.steps![0]) out.push(`${c.recipe}: step ${next.steps![0]} comes after step ${s.steps![0]}`);
      // Steps of a recipe may overlap where it says "meanwhile", but not by more than the waiting.
      if (s.at !== null && next.at !== null && next.at < s.at + s.work) out.push(`${c.recipe}: "${next.text.en}" begins too early`);
    });
    for (const s of own) if (s.at !== null && s.at < c.serve && s.at + s.work + s.alone > c.serve) out.push(`${c.recipe}: "${s.text.en}" is not ready when it is served`);
  });
  return out;
}
