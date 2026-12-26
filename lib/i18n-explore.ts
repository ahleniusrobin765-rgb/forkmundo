/** Texts for the explore page, its top 10 lists and its collections. Slugs are part of page addresses: keep them stable. */
import { sectionPath, type Category, type Locale } from "./i18n";

export type TopId =
  | "popular"
  | "saved"
  | "fastest"
  | "protein"
  | "light"
  | "veggieProtein"
  | "fewIngredients"
  | "slow";
export type CollectionId =
  | "christmas"
  | "quick"
  | "streetFood"
  | "curries"
  | "soups"
  | "noodles"
  | "rice"
  | "sharing"
  | "vegan"
  | "glutenFree";

export type ListText = {
  slug: string;
  /** Page heading and <title>. */
  title: string;
  /** Shorter name for tiles and links. */
  short: string;
  description: string;
};

type ExploreDict = {
  nav: string;
  title: string;
  intro: string;
  topTitle: string;
  topText: string;
  worldTitle: string;
  worldText: string;
  collectionsTitle: string;
  collectionsText: string;
  categoriesTitle: string;
  seeList: string;
  moreLists: string;
  otherCountries: string;
  allRecipes: string;
  recipesFrom: (from: string) => string;
  placeIntro: (n: number, from: string) => string;
  /** The home page's way in. */
  homeTitle: string;
  homeLink: string;
  units: { protein: (n: number) => string; kcal: (n: number) => string; ingredients: (n: number) => string; saves: (n: number) => string };
  categories: Record<Category, ListText>;
  tops: Record<TopId, ListText>;
  collections: Record<CollectionId, ListText>;
};

const dicts: Record<Locale, ExploreDict> = {
  en: {
    nav: "Explore",
    title: "Explore recipes",
    intro: "Top 10 lists, kitchens from around the world and ideas for every occasion.",
    topTitle: "Top 10 lists",
    topText: "Ranked from every recipe on Forkmundo.",
    worldTitle: "Around the world",
    worldText: "Pick a country and see what people cook there.",
    collectionsTitle: "What are you in the mood for?",
    collectionsText: "Recipes that belong together.",
    categoriesTitle: "By category",
    seeList: "See the top 10",
    moreLists: "More to explore",
    otherCountries: "More kitchens nearby",
    allRecipes: "All recipes",
    recipesFrom: (from) => `Recipes ${from}`,
    placeIntro: (n, from) => `${n} ${n === 1 ? "recipe" : "recipes"} ${from}, with clear steps and exact measurements.`,
    homeTitle: "Not sure what to cook?",
    homeLink: "Explore everything",
    units: {
      protein: (n) => `${n} g protein`,
      kcal: (n) => `${n} kcal`,
      ingredients: (n) => `${n} ingredients`,
      saves: (n) => `${n} ${n === 1 ? "save" : "saves"}`,
    },
    categories: {
      pasta: { slug: "pasta-recipes", title: "Pasta recipes", short: "Pasta", description: "Pasta for weeknights and weekends, from quick sauces to baked dishes." },
      chicken: { slug: "chicken-recipes", title: "Chicken recipes", short: "Chicken", description: "Chicken dinners from kitchens around the world: roasted, fried, stewed and grilled." },
      meat: { slug: "meat-recipes", title: "Meat recipes", short: "Meat", description: "Beef, pork and lamb, from quick pans to slow roasts and stews." },
      fish: { slug: "fish-and-seafood-recipes", title: "Fish and seafood recipes", short: "Fish & seafood", description: "Fish, prawns and shellfish, cooked on the stove, in the oven or in a stew." },
      vegetarian: { slug: "vegetarian-recipes", title: "Vegetarian recipes", short: "Vegetarian", description: "Meat-free main dishes with plenty of flavour." },
      breakfast: { slug: "breakfast-recipes", title: "Breakfast recipes", short: "Breakfast", description: "Sweet and savoury breakfasts and brunch dishes from around the world." },
      baking: { slug: "baking-recipes", title: "Baking recipes", short: "Baking", description: "Breads, cakes, cookies and pastries, with exact measurements." },
      sides: { slug: "side-dish-recipes", title: "Side dish recipes", short: "Side dishes", description: "Potatoes, vegetables, salads and breads to serve with dinner." },
    },
    tops: {
      popular: { slug: "popular-this-week", title: "Top 10 most popular recipes this week", short: "Popular this week", description: "What visitors opened, cooked and saved most over the last seven days." },
      saved: { slug: "most-saved", title: "Top 10 most saved recipes", short: "Most saved", description: "The recipes visitors save to cook again." },
      fastest: { slug: "fastest-dinners", title: "Top 10 fastest dinners", short: "Fastest dinners", description: "The quickest dinners on Forkmundo, from chopping board to table." },
      protein: { slug: "high-protein-dinners", title: "Top 10 high-protein dinners", short: "High protein", description: "The dinners with the most protein per serving." },
      light: { slug: "low-calorie-dinners", title: "Top 10 low-calorie dinners", short: "Low calorie", description: "Dinners with the fewest calories per serving and at least 20 g of protein." },
      veggieProtein: { slug: "vegetarian-high-protein", title: "Top 10 high-protein vegetarian recipes", short: "Vegetarian protein", description: "The meat-free recipes with the most protein per serving." },
      fewIngredients: { slug: "fewest-ingredients", title: "Top 10 dinners with the fewest ingredients", short: "Fewest ingredients", description: "Short shopping lists, full plates." },
      slow: { slug: "slow-cooked", title: "Top 10 slow-cooked dinners", short: "Slow-cooked", description: "Braises, stews and roasts that spend the longest on the stove or in the oven." },
    },
    collections: {
      christmas: { slug: "christmas", title: "Christmas recipes from around the world", short: "Christmas", description: "Roasts, breads, sides and cookies from Christmas tables around the world." },
      quick: { slug: "30-minute-recipes", title: "Recipes ready in 30 minutes", short: "30 minutes or less", description: "On the table in half an hour or less, everything included." },
      streetFood: { slug: "street-food", title: "Street food recipes", short: "Street food", description: "Skewers, wraps, tacos and snacks from the world’s food stalls." },
      curries: { slug: "curries", title: "Curry recipes", short: "Curries", description: "Curries from India, Thailand, Japan and beyond." },
      soups: { slug: "soups-and-stews", title: "Soup and stew recipes", short: "Soups & stews", description: "Warm bowls, from quick broths to slow stews." },
      noodles: { slug: "noodles", title: "Noodle recipes", short: "Noodles", description: "Stir-fried, in broth or tossed in sauce." },
      rice: { slug: "rice-dishes", title: "Rice dishes", short: "Rice dishes", description: "Fried, baked, stirred or crisp at the bottom of the pan." },
      sharing: { slug: "small-plates", title: "Small plates and dips to share", short: "Small plates", description: "Tapas, mezze, dips and rolls for the middle of the table." },
      vegan: { slug: "vegan", title: "Vegan recipes", short: "Vegan", description: "No meat, fish, eggs or dairy." },
      glutenFree: { slug: "gluten-free", title: "Gluten-free recipes", short: "Gluten-free", description: "Recipes written without gluten. Always check the labels on sauces and spice mixes." },
    },
  },
  es: {
    nav: "Explorar",
    title: "Explorar recetas",
    intro: "Listas top 10, cocinas de todo el mundo e ideas para cada ocasión.",
    topTitle: "Listas top 10",
    topText: "Ordenadas entre todas las recetas de Forkmundo.",
    worldTitle: "Por el mundo",
    worldText: "Elige un país y descubre qué se cocina allí.",
    collectionsTitle: "¿Qué te apetece?",
    collectionsText: "Recetas que van juntas.",
    categoriesTitle: "Por categoría",
    seeList: "Ver el top 10",
    moreLists: "Más para explorar",
    otherCountries: "Más cocinas cercanas",
    allRecipes: "Todas las recetas",
    recipesFrom: (from) => `Recetas ${from}`,
    placeIntro: (n, from) => `${n} ${n === 1 ? "receta" : "recetas"} ${from}, con pasos claros y cantidades exactas.`,
    homeTitle: "¿No sabes qué cocinar?",
    homeLink: "Explorar todo",
    units: {
      protein: (n) => `${n} g de proteína`,
      kcal: (n) => `${n} kcal`,
      ingredients: (n) => `${n} ingredientes`,
      saves: (n) => (n === 1 ? "Guardada 1 vez" : `Guardada ${n} veces`),
    },
    categories: {
      pasta: { slug: "recetas-de-pasta", title: "Recetas de pasta", short: "Pasta", description: "Pasta para diario y para el fin de semana, de salsas rápidas a platos al horno." },
      chicken: { slug: "recetas-de-pollo", title: "Recetas de pollo", short: "Pollo", description: "Cenas con pollo de cocinas de todo el mundo: asado, frito, guisado y a la parrilla." },
      meat: { slug: "recetas-de-carne", title: "Recetas de carne", short: "Carne", description: "Ternera, cerdo y cordero, de salteados rápidos a asados y guisos lentos." },
      fish: { slug: "recetas-de-pescado-y-marisco", title: "Recetas de pescado y marisco", short: "Pescado y marisco", description: "Pescado, gambas y marisco en la sartén, al horno o en guiso." },
      vegetarian: { slug: "recetas-vegetarianas", title: "Recetas vegetarianas", short: "Vegetarianas", description: "Platos principales sin carne y con mucho sabor." },
      breakfast: { slug: "recetas-de-desayuno", title: "Recetas de desayuno", short: "Desayuno", description: "Desayunos y brunch dulces y salados de todo el mundo." },
      baking: { slug: "recetas-de-reposteria", title: "Recetas de repostería y pan", short: "Repostería", description: "Panes, bizcochos, galletas y masas, con cantidades exactas." },
      sides: { slug: "recetas-de-guarniciones", title: "Recetas de guarniciones", short: "Guarniciones", description: "Patatas, verduras, ensaladas y panes para acompañar la cena." },
    },
    tops: {
      popular: { slug: "populares-esta-semana", title: "Top 10 de recetas más populares de la semana", short: "Populares esta semana", description: "Lo que más se ha abierto, cocinado y guardado en los últimos siete días." },
      saved: { slug: "mas-guardadas", title: "Top 10 de recetas más guardadas", short: "Más guardadas", description: "Las recetas que se guardan para volver a cocinarlas." },
      fastest: { slug: "cenas-mas-rapidas", title: "Top 10 de cenas más rápidas", short: "Cenas más rápidas", description: "Las cenas más rápidas de Forkmundo, de la tabla de cortar a la mesa." },
      protein: { slug: "cenas-ricas-en-proteinas", title: "Top 10 de cenas ricas en proteínas", short: "Ricas en proteínas", description: "Las cenas con más proteína por ración." },
      light: { slug: "cenas-bajas-en-calorias", title: "Top 10 de cenas bajas en calorías", short: "Bajas en calorías", description: "Las cenas con menos calorías por ración y al menos 20 g de proteína." },
      veggieProtein: { slug: "vegetarianas-con-proteinas", title: "Top 10 de recetas vegetarianas ricas en proteínas", short: "Proteína vegetariana", description: "Las recetas sin carne con más proteína por ración." },
      fewIngredients: { slug: "con-pocos-ingredientes", title: "Top 10 de cenas con menos ingredientes", short: "Pocos ingredientes", description: "Lista de la compra corta, plato lleno." },
      slow: { slug: "a-fuego-lento", title: "Top 10 de cenas a fuego lento", short: "A fuego lento", description: "Guisos, estofados y asados que pasan más tiempo al fuego o en el horno." },
    },
    collections: {
      christmas: { slug: "navidad", title: "Recetas de Navidad de todo el mundo", short: "Navidad", description: "Asados, panes, guarniciones y dulces de las mesas navideñas de todo el mundo." },
      quick: { slug: "recetas-en-30-minutos", title: "Recetas listas en 30 minutos", short: "30 minutos o menos", description: "En la mesa en media hora o menos, todo incluido." },
      streetFood: { slug: "comida-callejera", title: "Recetas de comida callejera", short: "Comida callejera", description: "Brochetas, wraps, tacos y bocados de los puestos de todo el mundo." },
      curries: { slug: "curris", title: "Recetas de curri", short: "Curris", description: "Curris de la India, Tailandia, Japón y más allá." },
      soups: { slug: "sopas-y-guisos", title: "Recetas de sopas y guisos", short: "Sopas y guisos", description: "Platos de cuchara, de caldos rápidos a guisos lentos." },
      noodles: { slug: "fideos", title: "Recetas de fideos asiáticos", short: "Fideos", description: "Salteados, en caldo o con salsa." },
      rice: { slug: "arroces", title: "Recetas de arroz", short: "Arroces", description: "Frito, al horno, meloso o crujiente en el fondo de la olla." },
      sharing: { slug: "para-picar", title: "Platos para picar y compartir", short: "Para picar", description: "Tapas, mezze, cremas para untar y rollitos para el centro de la mesa." },
      vegan: { slug: "veganas", title: "Recetas veganas", short: "Veganas", description: "Sin carne, pescado, huevo ni lácteos." },
      glutenFree: { slug: "sin-gluten", title: "Recetas sin gluten", short: "Sin gluten", description: "Recetas escritas sin gluten. Revisa siempre las etiquetas de salsas y mezclas de especias." },
    },
  },
  fr: {
    nav: "Explorer",
    title: "Explorer les recettes",
    intro: "Des top 10, des cuisines du monde entier et des idées pour chaque occasion.",
    topTitle: "Les top 10",
    topText: "Classés parmi toutes les recettes de Forkmundo.",
    worldTitle: "Autour du monde",
    worldText: "Choisissez un pays et découvrez ce qu’on y cuisine.",
    collectionsTitle: "De quoi avez-vous envie ?",
    collectionsText: "Des recettes qui vont bien ensemble.",
    categoriesTitle: "Par catégorie",
    seeList: "Voir le top 10",
    moreLists: "À explorer aussi",
    otherCountries: "D’autres cuisines voisines",
    allRecipes: "Toutes les recettes",
    recipesFrom: (from) => `Recettes ${from}`,
    placeIntro: (n, from) => `${n} ${n === 1 ? "recette" : "recettes"} ${from}, avec des étapes claires et des quantités précises.`,
    homeTitle: "Une panne d’inspiration ?",
    homeLink: "Tout explorer",
    units: {
      protein: (n) => `${n} g de protéines`,
      kcal: (n) => `${n} kcal`,
      ingredients: (n) => `${n} ingrédients`,
      saves: (n) => `Enregistrée ${n} fois`,
    },
    categories: {
      pasta: { slug: "recettes-de-pates", title: "Recettes de pâtes", short: "Pâtes", description: "Des pâtes pour la semaine et le week-end, des sauces rapides aux plats gratinés." },
      chicken: { slug: "recettes-de-poulet", title: "Recettes de poulet", short: "Poulet", description: "Des dîners au poulet du monde entier : rôti, frit, mijoté ou grillé." },
      meat: { slug: "recettes-de-viande", title: "Recettes de viande", short: "Viande", description: "Bœuf, porc et agneau, de la poêlée rapide au rôti et au ragoût mijoté." },
      fish: { slug: "recettes-de-poisson", title: "Recettes de poisson et fruits de mer", short: "Poisson et fruits de mer", description: "Poissons, crevettes et fruits de mer, à la poêle, au four ou mijotés." },
      vegetarian: { slug: "recettes-vegetariennes", title: "Recettes végétariennes", short: "Végétarien", description: "Des plats principaux sans viande et pleins de saveurs." },
      breakfast: { slug: "recettes-de-petit-dejeuner", title: "Recettes de petit-déjeuner", short: "Petit-déjeuner", description: "Petits-déjeuners et brunchs sucrés ou salés du monde entier." },
      baking: { slug: "recettes-de-patisserie", title: "Recettes de pâtisserie et de pain", short: "Pâtisserie", description: "Pains, gâteaux, biscuits et viennoiseries, avec des quantités précises." },
      sides: { slug: "recettes-d-accompagnements", title: "Recettes d’accompagnements", short: "Accompagnements", description: "Pommes de terre, légumes, salades et pains à servir au dîner." },
    },
    tops: {
      popular: { slug: "populaires-cette-semaine", title: "Top 10 des recettes les plus populaires de la semaine", short: "Populaires cette semaine", description: "Les recettes les plus ouvertes, cuisinées et enregistrées ces sept derniers jours." },
      saved: { slug: "les-plus-enregistrees", title: "Top 10 des recettes les plus enregistrées", short: "Les plus enregistrées", description: "Les recettes que l’on garde pour les refaire." },
      fastest: { slug: "diners-les-plus-rapides", title: "Top 10 des dîners les plus rapides", short: "Dîners express", description: "Les dîners les plus rapides de Forkmundo, de la planche à découper à la table." },
      protein: { slug: "diners-riches-en-proteines", title: "Top 10 des dîners riches en protéines", short: "Riches en protéines", description: "Les dîners qui apportent le plus de protéines par part." },
      light: { slug: "diners-peu-caloriques", title: "Top 10 des dîners peu caloriques", short: "Peu caloriques", description: "Les dîners les moins caloriques par part, avec au moins 20 g de protéines." },
      veggieProtein: { slug: "vegetarien-riche-en-proteines", title: "Top 10 des recettes végétariennes riches en protéines", short: "Protéines végétariennes", description: "Les recettes sans viande qui apportent le plus de protéines par part." },
      fewIngredients: { slug: "peu-d-ingredients", title: "Top 10 des dîners avec le moins d’ingrédients", short: "Peu d’ingrédients", description: "Une courte liste de courses, une assiette bien remplie." },
      slow: { slug: "plats-mijotes", title: "Top 10 des plats mijotés", short: "Plats mijotés", description: "Les ragoûts, braisés et rôtis qui cuisent le plus longtemps." },
    },
    collections: {
      christmas: { slug: "noel", title: "Recettes de Noël du monde entier", short: "Noël", description: "Rôtis, pains, accompagnements et biscuits des tables de Noël du monde entier." },
      quick: { slug: "recettes-en-30-minutes", title: "Recettes prêtes en 30 minutes", short: "30 minutes ou moins", description: "À table en une demi-heure ou moins, tout compris." },
      streetFood: { slug: "street-food", title: "Recettes de street food", short: "Street food", description: "Brochettes, wraps, tacos et en-cas des stands du monde entier." },
      curries: { slug: "currys", title: "Recettes de curry", short: "Currys", description: "Des currys d’Inde, de Thaïlande, du Japon et d’ailleurs." },
      soups: { slug: "soupes-et-ragouts", title: "Recettes de soupes et de ragoûts", short: "Soupes et ragoûts", description: "Des bols réconfortants, du bouillon rapide au ragoût mijoté." },
      noodles: { slug: "nouilles", title: "Recettes de nouilles", short: "Nouilles", description: "Sautées, en bouillon ou enrobées de sauce." },
      rice: { slug: "plats-de-riz", title: "Recettes de riz", short: "Plats de riz", description: "Sauté, au four, crémeux ou croustillant au fond de la casserole." },
      sharing: { slug: "a-partager", title: "Petites assiettes et tartinades à partager", short: "À partager", description: "Tapas, mezzés, tartinades et rouleaux à poser au milieu de la table." },
      vegan: { slug: "vegan", title: "Recettes véganes", short: "Véganes", description: "Sans viande, poisson, œufs ni produits laitiers." },
      glutenFree: { slug: "sans-gluten", title: "Recettes sans gluten", short: "Sans gluten", description: "Des recettes écrites sans gluten. Vérifiez toujours les étiquettes des sauces et des mélanges d’épices." },
    },
  },
  de: {
    nav: "Entdecken",
    title: "Rezepte entdecken",
    intro: "Top-10-Listen, Küchen aus aller Welt und Ideen für jeden Anlass.",
    topTitle: "Top-10-Listen",
    topText: "Ausgewählt aus allen Rezepten auf Forkmundo.",
    worldTitle: "Rund um die Welt",
    worldText: "Wähle ein Land und sieh, was dort gekocht wird.",
    collectionsTitle: "Worauf hast du Lust?",
    collectionsText: "Rezepte, die zusammengehören.",
    categoriesTitle: "Nach Kategorie",
    seeList: "Zur Top 10",
    moreLists: "Mehr entdecken",
    otherCountries: "Weitere Küchen in der Nähe",
    allRecipes: "Alle Rezepte",
    recipesFrom: (from) => `Rezepte ${from}`,
    placeIntro: (n, from) => `${n} ${n === 1 ? "Rezept" : "Rezepte"} ${from}, mit klaren Schritten und genauen Mengen.`,
    homeTitle: "Keine Idee, was du kochen sollst?",
    homeLink: "Alles entdecken",
    units: {
      protein: (n) => `${n} g Eiweiß`,
      kcal: (n) => `${n} kcal`,
      ingredients: (n) => `${n} Zutaten`,
      saves: (n) => `${n}-mal gemerkt`,
    },
    categories: {
      pasta: { slug: "pasta-rezepte", title: "Pasta-Rezepte", short: "Pasta", description: "Pasta für Alltag und Wochenende, von schnellen Saucen bis zum Auflauf." },
      chicken: { slug: "haehnchen-rezepte", title: "Hähnchen-Rezepte", short: "Hähnchen", description: "Abendessen mit Hähnchen aus aller Welt: gebraten, frittiert, geschmort und gegrillt." },
      meat: { slug: "fleisch-rezepte", title: "Fleisch-Rezepte", short: "Fleisch", description: "Rind, Schwein und Lamm, von der schnellen Pfanne bis zum Schmorbraten." },
      fish: { slug: "fisch-rezepte", title: "Rezepte mit Fisch und Meeresfrüchten", short: "Fisch & Meeresfrüchte", description: "Fisch, Garnelen und Meeresfrüchte aus Pfanne, Ofen und Topf." },
      vegetarian: { slug: "vegetarische-rezepte", title: "Vegetarische Rezepte", short: "Vegetarisch", description: "Fleischlose Hauptgerichte mit viel Geschmack." },
      breakfast: { slug: "fruehstuecksrezepte", title: "Frühstücksrezepte", short: "Frühstück", description: "Süße und herzhafte Ideen für Frühstück und Brunch aus aller Welt." },
      baking: { slug: "backrezepte", title: "Backrezepte", short: "Backen", description: "Brote, Kuchen, Kekse und Gebäck mit genauen Mengen." },
      sides: { slug: "beilagen-rezepte", title: "Beilagen-Rezepte", short: "Beilagen", description: "Kartoffeln, Gemüse, Salate und Brote, die zum Abendessen passen." },
    },
    tops: {
      popular: { slug: "beliebt-diese-woche", title: "Top 10: die beliebtesten Rezepte der Woche", short: "Beliebt diese Woche", description: "Was in den letzten sieben Tagen am meisten geöffnet, gekocht und gemerkt wurde." },
      saved: { slug: "am-haeufigsten-gemerkt", title: "Top 10: die am häufigsten gemerkten Rezepte", short: "Am häufigsten gemerkt", description: "Die Rezepte, die man sich merkt, um sie wieder zu kochen." },
      fastest: { slug: "schnellste-abendessen", title: "Top 10: die schnellsten Abendessen", short: "Schnellste Abendessen", description: "Die schnellsten Abendessen auf Forkmundo, vom Schneidebrett bis auf den Tisch." },
      protein: { slug: "eiweissreiche-abendessen", title: "Top 10: eiweißreiche Abendessen", short: "Eiweißreich", description: "Die Abendessen mit dem meisten Eiweiß pro Portion." },
      light: { slug: "kalorienarme-abendessen", title: "Top 10: kalorienarme Abendessen", short: "Kalorienarm", description: "Die Abendessen mit den wenigsten Kalorien pro Portion und mindestens 20 g Eiweiß." },
      veggieProtein: { slug: "vegetarisch-eiweissreich", title: "Top 10: eiweißreiche vegetarische Rezepte", short: "Vegetarisches Eiweiß", description: "Die fleischlosen Rezepte mit dem meisten Eiweiß pro Portion." },
      fewIngredients: { slug: "wenige-zutaten", title: "Top 10: Abendessen mit den wenigsten Zutaten", short: "Wenige Zutaten", description: "Kurze Einkaufsliste, voller Teller." },
      slow: { slug: "schmorgerichte", title: "Top 10: Abendessen, die lange schmoren", short: "Lange geschmort", description: "Schmorgerichte, Eintöpfe und Braten, die am längsten auf dem Herd oder im Ofen garen." },
    },
    collections: {
      christmas: { slug: "weihnachten", title: "Weihnachtsrezepte aus aller Welt", short: "Weihnachten", description: "Braten, Brote, Beilagen und Plätzchen von Weihnachtstischen aus aller Welt." },
      quick: { slug: "rezepte-in-30-minuten", title: "Rezepte in 30 Minuten", short: "30 Minuten oder weniger", description: "In einer halben Stunde oder weniger auf dem Tisch, alles inklusive." },
      streetFood: { slug: "streetfood", title: "Streetfood-Rezepte", short: "Streetfood", description: "Spieße, Wraps, Tacos und Snacks von den Essensständen der Welt." },
      curries: { slug: "currys", title: "Curry-Rezepte", short: "Currys", description: "Currys aus Indien, Thailand, Japan und darüber hinaus." },
      soups: { slug: "suppen-und-eintoepfe", title: "Rezepte für Suppen und Eintöpfe", short: "Suppen & Eintöpfe", description: "Warme Schüsseln, von der schnellen Brühe bis zum langsamen Eintopf." },
      noodles: { slug: "asia-nudeln", title: "Rezepte für asiatische Nudeln", short: "Asia-Nudeln", description: "Gebraten, in Brühe oder in Sauce geschwenkt." },
      rice: { slug: "reisgerichte", title: "Reisgerichte", short: "Reisgerichte", description: "Gebraten, gebacken, cremig gerührt oder knusprig vom Topfboden." },
      sharing: { slug: "kleine-gerichte", title: "Kleine Gerichte und Dips zum Teilen", short: "Zum Teilen", description: "Tapas, Mezze, Dips und Röllchen für die Tischmitte." },
      vegan: { slug: "vegan", title: "Vegane Rezepte", short: "Vegan", description: "Ohne Fleisch, Fisch, Eier und Milchprodukte." },
      glutenFree: { slug: "glutenfrei", title: "Glutenfreie Rezepte", short: "Glutenfrei", description: "Rezepte ohne Gluten. Prüfe bei Saucen und Gewürzmischungen immer das Etikett." },
    },
  },
};

export const exploreDict = (locale: Locale): ExploreDict => dicts[locale];

/** A category's own page, e.g. /en/explore/chicken-recipes. */
export const categoryHref = (locale: Locale, category: Category): string =>
  `${sectionPath(locale, "explore")}/${dicts[locale].categories[category].slug}`;
