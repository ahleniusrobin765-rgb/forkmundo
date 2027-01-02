export const SITE_NAME = "Forkmundo";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://forkmundo.com").replace(/\/$/, "");
/**
 * Search engines are kept out until this is "true" (set it in Vercel once forkmundo.com is live),
 * so test deployments such as forkmundo.vercel.app never get indexed.
 */
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const locales = ["en", "es", "fr", "de"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Localized first path segment for each kind of page. */
export const sections = {
  recipes: { en: "recipes", es: "recetas", fr: "recettes", de: "rezepte" },
  saved: { en: "saved", es: "guardadas", fr: "favoris", de: "merkliste" },
  shopping: { en: "shopping-list", es: "lista-de-la-compra", fr: "liste-de-courses", de: "einkaufsliste" },
  /** Shops near the visitor (see lib/stores.ts). */
  stores: { en: "shops-near-me", es: "supermercados-cerca", fr: "supermarches-proches", de: "supermaerkte-in-der-naehe" },
  about: { en: "about", es: "sobre-nosotros", fr: "a-propos", de: "ueber-uns" },
  privacy: { en: "privacy", es: "privacidad", fr: "confidentialite", de: "datenschutz" },
  /** What a food business gets here, and how to start (components/BusinessPage.tsx). */
  business: { en: "for-businesses", es: "para-empresas", fr: "pour-les-entreprises", de: "fuer-unternehmen" },
  cooks: { en: "cooks", es: "cocineros", fr: "cuisiniers", de: "koeche" },
  search: { en: "search", es: "buscar", fr: "recherche", de: "suche" },
  blog: { en: "blog", es: "blog", fr: "blog", de: "blog" },
  explore: { en: "explore", es: "explorar", fr: "explorer", de: "entdecken" },
  /** The four tools (see lib/tools.ts). */
  fridge: { en: "what-can-i-cook", es: "que-cocino-hoy", fr: "que-cuisiner-ce-soir", de: "was-koche-ich-heute" },
  week: { en: "weekly-meal-plan", es: "menu-semanal", fr: "menu-de-la-semaine", de: "wochenplan" },
  match: { en: "dinner-match", es: "match-de-cena", fr: "match-du-diner", de: "dinner-match" },
  evenings: { en: "dinner-party-menus", es: "cenas-con-amigos", fr: "menus-pour-recevoir", de: "3-gaenge-menues" },
  /** The cooking path and its guides (see lib/path). */
  learn: { en: "learn-to-cook", es: "aprender-a-cocinar", fr: "apprendre-a-cuisiner", de: "kochen-lernen" },
} as const satisfies Record<string, Record<Locale, string>>;

export type SectionKey = keyof typeof sections;

export function sectionKeyFor(locale: Locale, segment: string): SectionKey | null {
  for (const key of Object.keys(sections) as SectionKey[]) {
    if (sections[key][locale] === segment) return key;
  }
  return null;
}

export function sectionPath(locale: Locale, key: SectionKey): string {
  return `/${locale}/${sections[key][locale]}`;
}

export const htmlLang: Record<Locale, string> = { en: "en", es: "es", fr: "fr", de: "de" };
export const ogLocale: Record<Locale, string> = { en: "en_US", es: "es_ES", fr: "fr_FR", de: "de_DE" };
export const languageNames: Record<Locale, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
};

export const categories = [
  "pasta",
  "chicken",
  "meat",
  "fish",
  "vegetarian",
  "breakfast",
  "baking",
  "sides",
] as const;
export type Category = (typeof categories)[number];

type Dict = {
  tagline: string;
  metaDescription: string;
  skipToContent: string;
  nav: { recipes: string; saved: string; studio: string; search: string; blog: string };
  home: {
    dish: string;
    dishCta: string;
    heroTitle: string;
    heroText: string;
    heroCta: string;
    latest: string;
    quick: string;
    promiseTitle: string;
    promises: { title: string; text: string }[];
  };
  recipes: { title: string; intro: string; all: string; count: (n: number) => string; empty: string };
  categories: Record<Category, string>;
  recipe: {
    prep: string;
    cook: string;
    total: string;
    servings: string;
    ingredients: string;
    steps: string;
    tips: string;
    nutrition: string;
    perServing: string;
    kcal: string;
    protein: string;
    carbs: string;
    fat: string;
    save: string;
    saved: string;
    print: string;
    share: string;
    linkCopied: string;
    cookMode: string;
    cookModeOn: string;
    metric: string;
    us: string;
    step: (n: number) => string;
    minutes: (n: number) => string;
    breadcrumbHome: string;
    more: string;
    by: string;
  };
  saved: { title: string; intro: string; empty: string };
  shopping: { title: string; intro: string };
  search: {
    title: string;
    intro: string;
    placeholder: string;
    button: string;
    results: (n: number, q: string) => string;
    empty: (q: string) => string;
    partial: (q: string) => string;
    /** Under the field while typing. */
    suggestions: string;
    seeAll: (n: number, q: string) => string;
    browse: string;
    loading: string;
    error: string;
  };
  cooks: {
    title: string;
    intro: string;
    empty: string;
    recipesBy: (name: string) => string;
    editor: string;
    since: (year: string) => string;
    noRecipes: string;
  };
  blog: {
    title: string;
    intro: string;
    /** Shown when there are no posts in this language yet. */
    empty: string;
    englishLink: string;
    readTime: (min: number) => string;
    date: (iso: string) => string;
    latest: string;
    all: string;
    otherPosts: string;
  };
  about: { title: string; body: string[] };
  privacy: { title: string; body: string[] };
  notFound: { title: string; text: string; cta: string };
  footer: { made: string; privacy: string; about: string; language: string };
};

const dicts: Record<Locale, Dict> = {
  en: {
    tagline: "Everyday recipes from around the world",
    skipToContent: "Skip to content",
    metaDescription:
      "Tested everyday recipes from around the world: quick dinners, one-pan meals, vegetarian favourites and easy baking, in metric or US measurements.",
    nav: { recipes: "Recipes", saved: "Saved", studio: "Studio", search: "Search", blog: "Blog" },
    home: {
      dish: "Dish of the day",
      dishCta: "See the recipe",
      heroTitle: "Easy recipes for any night of the week",
      heroText:
        "Clear, reliable recipes for real kitchens. Scale the servings, switch between metric and US cups, and cook step by step.",
      heroCta: "Browse all recipes",
      latest: "New recipes",
      quick: "Ready in 30 minutes or less",
      promiseTitle: "How we write our recipes",
      promises: [
        { title: "Straight to the recipe", text: "No life stories. Ingredients and steps come first." },
        { title: "Your measurements", text: "Grams and millilitres, or cups and ounces. One tap." },
        { title: "Made for the stove", text: "Cook mode keeps your screen on and shows one step at a time." },
      ],
    },
    recipes: {
      title: "All recipes",
      intro: "Dinners, breakfasts, sides and bakes. Pick a category or browse everything.",
      all: "All",
      count: (n) => `${n} ${n === 1 ? "recipe" : "recipes"}`,
      empty: "No recipes in this category yet.",
    },
    categories: {
      pasta: "Pasta",
      chicken: "Chicken",
      meat: "Meat",
      fish: "Fish & seafood",
      vegetarian: "Vegetarian",
      breakfast: "Breakfast",
      baking: "Baking",
      sides: "Sides",
    },
    recipe: {
      prep: "Prep",
      cook: "Cook",
      total: "Total",
      servings: "Servings",
      ingredients: "Ingredients",
      steps: "Method",
      tips: "Tips and swaps",
      nutrition: "Nutrition",
      perServing: "per serving, approximate",
      kcal: "Calories",
      protein: "Protein",
      carbs: "Carbs",
      fat: "Fat",
      save: "Save",
      saved: "Saved",
      print: "Print",
      share: "Share",
      linkCopied: "Link copied",
      cookMode: "Cook mode",
      cookModeOn: "Cook mode on",
      metric: "Metric",
      us: "US",
      step: (n) => `Step ${n}`,
      minutes: (n) => (n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}` : `${n} min`),
      breadcrumbHome: "Home",
      more: "You might also like",
      by: "By",
    },
    saved: {
      title: "Saved recipes",
      intro: "Recipes you save are kept on this device.",
      empty: "Nothing saved yet. Tap Save on any recipe to keep it here.",
    },
    shopping: {
      title: "Shopping list",
      intro: "Add recipes and the list adds up the ingredients for you, sorted by store section. Kept on this device.",
    },
    search: {
      title: "Search recipes",
      intro: "Search by dish, ingredient or cuisine.",
      placeholder: "Search recipes, e.g. chicken, pasta, curry",
      button: "Search",
      results: (n, q) => `${n} ${n === 1 ? "result" : "results"} for “${q}”`,
      empty: (q) => `No recipes match “${q}”. Try a single ingredient or a shorter word.`,
      partial: (q) => `No recipe matches all of “${q}”. These match part of it:`,
      suggestions: "Suggestions",
      seeAll: (n, q) => `See all ${n} results for “${q}”`,
      browse: "Or browse a category",
      loading: "Searching…",
      error: "Search is not working right now. Please try again.",
    },
    cooks: { title: "Cooks", intro: "The people writing recipes on Forkmundo.", empty: "No cooks have published recipes yet.", recipesBy: (n) => `Recipes by ${n}`, editor: "Forkmundo editor", since: (y) => `Cooking on Forkmundo since ${y}`, noRecipes: "No recipes here yet. Check back soon." },
    blog: {
      title: "Blog",
      intro: "Kitchen know-how, ingredient guides and ideas for what to cook next.",
      empty: "No posts in English yet.",
      englishLink: "",
      readTime: (n) => `${n} min read`,
      date: (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
      latest: "From the blog",
      all: "All posts",
      otherPosts: "More from the blog",
    },
    about: {
      title: "About Forkmundo",
      body: [
        "Forkmundo is a small, independent recipe site for everyday cooking. We write and test every recipe ourselves, in English, Spanish, French and German.",
        "Our rules are simple: the recipe comes first, measurements are exact, and every step says what you should see, smell or hear before you move on.",
      ],
    },
    privacy: {
      title: "Privacy",
      body: [
        "Forkmundo does not use advertising or tracking cookies and you do not need an account.",
        "Saved recipes, your shopping list, your unit preference and what you choose in the fridge, the week plan, the dinner match, the dinner party menus and the dishes you tick off in “Learn to cook” are stored only in your own browser (local storage). To sort the shopping list into store sections, or when you change it with AI, the item names (never who you are) are sent to our AI provider, Anthropic.",
        "“Shops near you” asks your browser for your position only when you tap the button. Your browser works out the distances itself: your position is not sent to us or stored. From us it only loads the list of shops for the area of roughly 100 by 100 kilometres that you are in. A town you type in is remembered in your own browser. Links to offers and directions open on the chain’s site and on Google Maps, where their own privacy rules apply.",
        "We may use privacy-friendly, cookie-free visitor statistics that count page views, and dishes cooked in “Learn to cook”, without identifying you. For our “most popular” lists we also count how often each recipe is opened, cooked and saved. To count each visitor only once a day we use a one-way code made from the network address; it changes every day, is deleted after a few days and is never linked to the counts.",
        "Forkmundo accounts are optional. If you create one to write recipes, we store your email address, your profile and your recipes in our database (Supabase, EU). Your login is kept in your browser’s local storage, not in a cookie. If you make a page for a business, its name, text, products and links are stored in the same place and are public once we have approved them. Which cooks you follow is stored only in your own browser.",
        "If you show us what you have cooked, we store your first name, stars, cooking time, tip and photo in our database (Supabase, EU) and show them on the page of the recipe once we have looked at them. The photo is saved without where and when it was taken. A random code in your browser lets you change it or take it back on the same page, and then it is deleted. We store only a one-way version of that code. To prevent abuse we count how much is sent per network address, in the same way as the AI requests below.",
        "When you use “Change with AI” on a recipe, the recipe and what you asked for are sent to our AI provider, Anthropic, to write your version. Your version is saved only in your own browser. To prevent abuse we count AI requests: per network address if you are not logged in (3 a day), stored only as a one-way code that changes every day and is deleted after a few days, or per account if you are logged in (5 a day).",
        "On the fridge page you can also show a photo of your fridge or say what you have. The photo is made smaller in your browser, which removes where and when it was taken, and is sent to Anthropic to find the foods in it. We do not keep it. Your voice is turned into text by your browser, and some browsers use a service from their own maker for that, such as Google or Apple. The sound never reaches us. Photos are counted like other AI requests: 10 a day if you are not logged in, 40 if you are.",
      ],
    },
    notFound: {
      title: "Page not found",
      text: "This page doesn't exist, or it has moved.",
      cta: "Go to all recipes",
    },
    footer: { made: "Everyday recipes from around the world.", privacy: "Privacy", about: "About", language: "Language" },
  },
  es: {
    tagline: "Recetas de diario de todo el mundo",
    skipToContent: "Saltar al contenido",
    metaDescription:
      "Recetas probadas de todo el mundo para el día a día: cenas rápidas, platos en una sola bandeja, opciones vegetarianas y repostería fácil, con pasos claros.",
    nav: { recipes: "Recetas", saved: "Guardadas", studio: "Estudio", search: "Buscar", blog: "Blog" },
    home: {
      dish: "Plato del día",
      dishCta: "Ver la receta",
      heroTitle: "Recetas fáciles para cualquier día de la semana",
      heroText:
        "Recetas claras y fiables para cocinas de verdad. Ajusta las raciones y cocina paso a paso.",
      heroCta: "Ver todas las recetas",
      latest: "Recetas nuevas",
      quick: "Listas en 30 minutos o menos",
      promiseTitle: "Cómo escribimos nuestras recetas",
      promises: [
        { title: "Directo a la receta", text: "Sin historias largas. Primero los ingredientes y los pasos." },
        { title: "Medidas exactas", text: "Gramos y mililitros, y las raciones que necesites." },
        { title: "Pensado para cocinar", text: "El modo cocina mantiene la pantalla encendida y muestra un paso cada vez." },
      ],
    },
    recipes: {
      title: "Todas las recetas",
      intro: "Cenas, desayunos, guarniciones y repostería. Elige una categoría o míralas todas.",
      all: "Todas",
      count: (n) => `${n} ${n === 1 ? "receta" : "recetas"}`,
      empty: "Todavía no hay recetas en esta categoría.",
    },
    categories: {
      pasta: "Pasta",
      chicken: "Pollo",
      meat: "Carne",
      fish: "Pescado y marisco",
      vegetarian: "Vegetariano",
      breakfast: "Desayuno",
      baking: "Repostería",
      sides: "Guarniciones",
    },
    recipe: {
      prep: "Preparación",
      cook: "Cocción",
      total: "Total",
      servings: "Raciones",
      ingredients: "Ingredientes",
      steps: "Elaboración",
      tips: "Consejos y variantes",
      nutrition: "Información nutricional",
      perServing: "por ración, aproximada",
      kcal: "Calorías",
      protein: "Proteínas",
      carbs: "Hidratos",
      fat: "Grasas",
      save: "Guardar",
      saved: "Guardada",
      print: "Imprimir",
      share: "Compartir",
      linkCopied: "Enlace copiado",
      cookMode: "Modo cocina",
      cookModeOn: "Modo cocina activado",
      metric: "Métrico",
      us: "EE. UU.",
      step: (n) => `Paso ${n}`,
      minutes: (n) => (n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}` : `${n} min`),
      breadcrumbHome: "Inicio",
      more: "También te puede gustar",
      by: "Por",
    },
    saved: {
      title: "Recetas guardadas",
      intro: "Las recetas que guardas se quedan en este dispositivo.",
      empty: "Aún no has guardado nada. Pulsa Guardar en cualquier receta para tenerla aquí.",
    },
    shopping: {
      title: "Lista de la compra",
      intro: "Añade recetas y la lista suma los ingredientes por ti, ordenados por secciones del súper. Se guarda en este dispositivo.",
    },
    search: {
      title: "Buscar recetas",
      intro: "Busca por plato, ingrediente o tipo de cocina.",
      placeholder: "Busca recetas, p. ej. pollo, pasta, curry",
      button: "Buscar",
      results: (n, q) => `${n} ${n === 1 ? "resultado" : "resultados"} para «${q}»`,
      empty: (q) => `Ninguna receta coincide con «${q}». Prueba con un solo ingrediente o una palabra más corta.`,
      partial: (q) => `Ninguna receta coincide con todo «${q}». Estas coinciden en parte:`,
      suggestions: "Sugerencias",
      seeAll: (n, q) => `Ver los ${n} resultados para «${q}»`,
      browse: "O explora una categoría",
      loading: "Buscando…",
      error: "La búsqueda no funciona en este momento. Inténtalo de nuevo.",
    },
    cooks: { title: "Cocineros", intro: "Las personas que escriben recetas en Forkmundo.", empty: "Todavía ningún cocinero ha publicado recetas.", recipesBy: (n) => `Recetas de ${n}`, editor: "Editor de Forkmundo", since: (y) => `Cocina en Forkmundo desde ${y}`, noRecipes: "Todavía no hay recetas aquí. Vuelve pronto." },
    blog: {
      title: "Blog",
      intro: "Trucos de cocina, guías de ingredientes e ideas para lo próximo que vas a cocinar.",
      empty: "Todavía no hay artículos en español.",
      englishLink: "Ver el blog en inglés",
      readTime: (n) => `${n} min de lectura`,
      date: (d) => new Date(d).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
      latest: "Del blog",
      all: "Todos los artículos",
      otherPosts: "Más del blog",
    },
    about: {
      title: "Sobre Forkmundo",
      body: [
        "Forkmundo es una web de recetas pequeña e independiente para la cocina de cada día. Escribimos y probamos cada receta en inglés, español, francés y alemán.",
        "Nuestras reglas son sencillas: la receta va primero, las cantidades son exactas y cada paso te dice qué deberías ver, oler u oír antes de seguir.",
      ],
    },
    privacy: {
      title: "Privacidad",
      body: [
        "Forkmundo no utiliza cookies publicitarias ni de seguimiento y no necesitas una cuenta.",
        "Las recetas guardadas, tu lista de la compra y lo que eliges en la nevera, el menú semanal, el match de cena, las cenas con amigos y los platos que marcas en «Aprender a cocinar» se almacenan solo en tu navegador (almacenamiento local). Para ordenar la lista por secciones, o cuando la cambias con IA, los nombres de los productos (nunca quién eres) se envían a nuestro proveedor de IA, Anthropic.",
        "«Supermercados cerca de ti» solo pide tu posición al navegador cuando pulsas el botón. Tu navegador calcula las distancias: tu posición no se nos envía ni se guarda. De nosotros solo descarga la lista de tiendas de la zona de unos 100 por 100 kilómetros en la que estás. Si escribes una localidad, se recuerda en tu propio navegador. Los enlaces a ofertas y a cómo llegar se abren en la web de la cadena y en Google Maps, con sus propias normas de privacidad.",
        "Podemos usar estadísticas de visitas sin cookies que cuentan páginas vistas, y platos cocinados en «Aprender a cocinar», sin identificarte. Para nuestras listas de recetas populares también contamos cuántas veces se abre, se cocina y se guarda cada receta. Para contar a cada visitante una sola vez al día usamos un código irreversible creado a partir de la dirección de red, que cambia cada día, se borra a los pocos días y nunca se vincula a los recuentos.",
        "Las cuentas de Forkmundo son opcionales. Si creas una para escribir recetas, guardamos tu correo, tu perfil y tus recetas en nuestra base de datos (Supabase, UE). Tu sesión se guarda en el almacenamiento local de tu navegador, no en una cookie. Si creas una página para una empresa, su nombre, textos, productos y enlaces se guardan en el mismo sitio y son públicos cuando los hemos aprobado. A qué cocineros sigues se guarda solo en tu propio navegador.",
        "Si nos enseñas lo que has cocinado, guardamos tu nombre, tus estrellas, el tiempo, tu consejo y tu foto en nuestra base de datos (Supabase, UE) y los mostramos en la página de la receta después de revisarlos. La foto se guarda sin el lugar ni la fecha en que se hizo. Un código aleatorio en tu navegador te permite cambiarlo o retirarlo en la misma página, y entonces se borra. De ese código solo guardamos una versión irreversible. Para evitar abusos contamos cuánto se envía por dirección de red, igual que con las peticiones a la IA de más abajo.",
        "Cuando usas «Cambiar con IA» en una receta, la receta y lo que pides se envían a nuestro proveedor de IA, Anthropic, para escribir tu versión. Tu versión se guarda solo en tu navegador. Para evitar abusos contamos las peticiones a la IA: por dirección de red si no has iniciado sesión (3 al día), guardada solo como un código irreversible que cambia cada día y se borra a los pocos días, o por cuenta si has iniciado sesión (5 al día).",
        "En la página de la nevera también puedes enseñar una foto de tu nevera o decir lo que tienes. La foto se reduce en tu navegador, sin el lugar ni la fecha en que se hizo, y se envía a Anthropic para reconocer los alimentos. No la guardamos. Tu navegador convierte tu voz en texto, y algunos navegadores usan para ello un servicio de su propio fabricante, como Google o Apple. El sonido nunca nos llega. Las fotos se cuentan como las demás peticiones a la IA: 10 al día si no has iniciado sesión, 40 si lo has hecho.",
      ],
    },
    notFound: {
      title: "Página no encontrada",
      text: "Esta página no existe o se ha movido.",
      cta: "Ver todas las recetas",
    },
    footer: { made: "Recetas de diario de todo el mundo.", privacy: "Privacidad", about: "Nosotros", language: "Idioma" },
  },
  fr: {
    tagline: "Des recettes du quotidien venues du monde entier",
    skipToContent: "Aller au contenu",
    metaDescription:
      "Recettes du quotidien testées, venues du monde entier : dîners rapides, plats sur une plaque, idées végétariennes et pâtisserie facile, étape par étape.",
    nav: { recipes: "Recettes", saved: "Favoris", studio: "Studio", search: "Rechercher", blog: "Blog" },
    home: {
      dish: "Plat du jour",
      dishCta: "Voir la recette",
      heroTitle: "Des recettes faciles pour tous les soirs de la semaine",
      heroText:
        "Des recettes claires et fiables pour de vraies cuisines. Ajustez le nombre de parts et cuisinez étape par étape.",
      heroCta: "Voir toutes les recettes",
      latest: "Nouvelles recettes",
      quick: "Prêtes en 30 minutes ou moins",
      promiseTitle: "Notre façon d’écrire les recettes",
      promises: [
        { title: "Directement à la recette", text: "Pas de longs récits. Les ingrédients et les étapes d’abord." },
        { title: "Des mesures précises", text: "Grammes et millilitres, pour le nombre de parts qu’il vous faut." },
        { title: "Pensé pour les fourneaux", text: "Le mode cuisine garde l’écran allumé et affiche une étape à la fois." },
      ],
    },
    recipes: {
      title: "Toutes les recettes",
      intro: "Dîners, petits-déjeuners, accompagnements et pâtisseries. Choisissez une catégorie ou parcourez tout.",
      all: "Toutes",
      count: (n) => `${n} ${n === 1 ? "recette" : "recettes"}`,
      empty: "Pas encore de recette dans cette catégorie.",
    },
    categories: {
      pasta: "Pâtes",
      chicken: "Poulet",
      meat: "Viande",
      fish: "Poissons et fruits de mer",
      vegetarian: "Végétarien",
      breakfast: "Petit-déjeuner",
      baking: "Pâtisserie",
      sides: "Accompagnements",
    },
    recipe: {
      prep: "Préparation",
      cook: "Cuisson",
      total: "Total",
      servings: "Parts",
      ingredients: "Ingrédients",
      steps: "Préparation pas à pas",
      tips: "Astuces et variantes",
      nutrition: "Valeurs nutritionnelles",
      perServing: "par part, approximatives",
      kcal: "Calories",
      protein: "Protéines",
      carbs: "Glucides",
      fat: "Lipides",
      save: "Enregistrer",
      saved: "Enregistrée",
      print: "Imprimer",
      share: "Partager",
      linkCopied: "Lien copié",
      cookMode: "Mode cuisine",
      cookModeOn: "Mode cuisine activé",
      metric: "Métrique",
      us: "US",
      step: (n) => `Étape ${n}`,
      minutes: (n) => (n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}` : `${n} min`),
      breadcrumbHome: "Accueil",
      more: "Vous aimerez aussi",
      by: "Par",
    },
    saved: {
      title: "Recettes favorites",
      intro: "Vos recettes favorites sont conservées sur cet appareil.",
      empty: "Rien pour l’instant. Touchez Enregistrer sur une recette pour la retrouver ici.",
    },
    shopping: {
      title: "Liste de courses",
      intro: "Ajoutez des recettes : la liste additionne les ingrédients pour vous, triés par rayon. Elle reste sur cet appareil.",
    },
    search: {
      title: "Rechercher une recette",
      intro: "Cherchez par plat, ingrédient ou cuisine.",
      placeholder: "Rechercher, par ex. poulet, pâtes, curry",
      button: "Rechercher",
      results: (n, q) => `${n} ${n === 1 ? "résultat" : "résultats"} pour « ${q} »`,
      empty: (q) => `Aucune recette ne correspond à « ${q} ». Essayez un seul ingrédient ou un mot plus court.`,
      partial: (q) => `Aucune recette ne correspond à tout « ${q} ». Celles-ci y correspondent en partie :`,
      suggestions: "Suggestions",
      seeAll: (n, q) => `Voir les ${n} résultats pour « ${q} »`,
      browse: "Ou parcourez une catégorie",
      loading: "Recherche en cours…",
      error: "La recherche ne fonctionne pas pour le moment. Veuillez réessayer.",
    },
    cooks: { title: "Cuisiniers", intro: "Les personnes qui écrivent des recettes sur Forkmundo.", empty: "Aucun cuisinier n’a encore publié de recette.", recipesBy: (n) => `Recettes de ${n}`, editor: "Éditeur Forkmundo", since: (y) => `Cuisine sur Forkmundo depuis ${y}`, noRecipes: "Pas encore de recettes ici. Revenez bientôt." },
    blog: {
      title: "Blog",
      intro: "Astuces de cuisine, guides des ingrédients et idées pour vos prochains repas.",
      empty: "Pas encore d’article en français.",
      englishLink: "Voir le blog en anglais",
      readTime: (n) => `${n} min de lecture`,
      date: (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
      latest: "Sur le blog",
      all: "Tous les articles",
      otherPosts: "À lire aussi",
    },
    about: {
      title: "À propos de Forkmundo",
      body: [
        "Forkmundo est un petit site de recettes indépendant pour la cuisine de tous les jours. Nous écrivons et testons chaque recette en anglais, espagnol, français et allemand.",
        "Nos règles sont simples : la recette d’abord, des quantités précises, et chaque étape vous dit ce que vous devez voir, sentir ou entendre avant de continuer.",
      ],
    },
    privacy: {
      title: "Confidentialité",
      body: [
        "Forkmundo n’utilise pas de cookies publicitaires ni de traçage, et aucun compte n’est nécessaire.",
        "Vos recettes favorites, votre liste de courses et ce que vous choisissez dans le frigo, le menu de la semaine, le match du dîner, les menus pour recevoir et les plats cochés dans « Apprendre à cuisiner » sont enregistrés uniquement dans votre navigateur (stockage local). Pour trier la liste par rayon, ou quand vous la modifiez avec l’IA, les noms des articles (jamais votre identité) sont envoyés à notre fournisseur d’IA, Anthropic.",
        "« Supermarchés près de chez vous » ne demande votre position au navigateur que lorsque vous touchez le bouton. Votre navigateur calcule lui-même les distances : votre position ne nous est pas envoyée et n’est pas enregistrée. Il télécharge seulement chez nous la liste des magasins de la zone d’environ 100 kilomètres sur 100 où vous êtes. Une ville que vous saisissez est gardée dans votre propre navigateur. Les liens vers les promotions et les itinéraires s’ouvrent sur le site de l’enseigne et sur Google Maps, selon leurs propres règles de confidentialité.",
        "Nous pouvons utiliser des statistiques de visite sans cookies, qui comptent les pages vues, et les plats cuisinés dans « Apprendre à cuisiner », sans vous identifier. Pour nos listes de recettes populaires, nous comptons aussi combien de fois chaque recette est ouverte, cuisinée et enregistrée. Pour ne compter chaque visiteur qu’une fois par jour, nous utilisons un code irréversible créé à partir de l’adresse réseau ; il change chaque jour, est supprimé au bout de quelques jours et n’est jamais associé aux totaux.",
        "Les comptes Forkmundo sont facultatifs. Si vous en créez un pour écrire des recettes, nous enregistrons votre adresse e-mail, votre profil et vos recettes dans notre base de données (Supabase, UE). Votre connexion est conservée dans le stockage local de votre navigateur, pas dans un cookie. Si vous créez une page pour une entreprise, son nom, ses textes, ses produits et ses liens sont enregistrés au même endroit et deviennent publics une fois approuvés par nos soins. Les cuisiniers que vous suivez ne sont enregistrés que dans votre propre navigateur.",
        "Si vous nous montrez ce que vous avez cuisiné, nous enregistrons votre prénom, vos étoiles, le temps, votre conseil et votre photo dans notre base de données (Supabase, UE) et les affichons sur la page de la recette après les avoir regardés. La photo est enregistrée sans le lieu ni la date de la prise de vue. Un code aléatoire dans votre navigateur vous permet de tout modifier ou retirer sur la même page, et tout est alors supprimé. Nous ne gardons de ce code qu’une version irréversible. Pour éviter les abus, nous comptons les envois par adresse réseau, comme pour les demandes à l’IA ci-dessous.",
        "Lorsque vous utilisez « Modifier avec l’IA » sur une recette, la recette et votre demande sont envoyées à notre fournisseur d’IA, Anthropic, pour rédiger votre version. Votre version est enregistrée uniquement dans votre navigateur. Pour éviter les abus, nous comptons les demandes à l’IA : par adresse réseau si vous n’êtes pas connecté (3 par jour), conservée seulement sous forme de code irréversible qui change chaque jour et est supprimé au bout de quelques jours, ou par compte si vous êtes connecté (5 par jour).",
        "Sur la page du frigo, vous pouvez aussi montrer une photo de votre frigo ou dire ce que vous avez. La photo est réduite dans votre navigateur, sans le lieu ni la date de la prise de vue, puis envoyée à Anthropic pour y reconnaître les aliments. Nous ne la conservons pas. Votre navigateur transforme votre voix en texte, et certains utilisent pour cela un service de leur éditeur, comme Google ou Apple. Le son ne nous parvient jamais. Les photos sont comptées comme les autres demandes à l’IA : 10 par jour sans connexion, 40 si vous êtes connecté.",
      ],
    },
    notFound: {
      title: "Page introuvable",
      text: "Cette page n’existe pas ou a été déplacée.",
      cta: "Voir toutes les recettes",
    },
    footer: {
      made: "Des recettes du quotidien venues du monde entier.",
      privacy: "Confidentialité",
      about: "À propos",
      language: "Langue",
    },
  },
  de: {
    tagline: "Alltagsrezepte aus aller Welt",
    skipToContent: "Zum Inhalt springen",
    metaDescription:
      "Erprobte Alltagsrezepte aus aller Welt: schnelle Abendessen, Gerichte vom Blech, vegetarische Lieblinge und einfaches Backen, mit klaren Schritten.",
    nav: { recipes: "Rezepte", saved: "Merkliste", studio: "Studio", search: "Suchen", blog: "Blog" },
    home: {
      dish: "Gericht des Tages",
      dishCta: "Zum Rezept",
      heroTitle: "Einfache Rezepte für jeden Tag der Woche",
      heroText:
        "Klare, verlässliche Rezepte für echte Küchen. Portionen anpassen und Schritt für Schritt kochen.",
      heroCta: "Alle Rezepte ansehen",
      latest: "Neue Rezepte",
      quick: "In 30 Minuten oder weniger fertig",
      promiseTitle: "So schreiben wir unsere Rezepte",
      promises: [
        { title: "Direkt zum Rezept", text: "Keine langen Geschichten. Zutaten und Schritte zuerst." },
        { title: "Genaue Mengen", text: "Gramm und Milliliter, für so viele Portionen, wie du brauchst." },
        { title: "Für den Herd gemacht", text: "Der Kochmodus hält den Bildschirm an und zeigt einen Schritt nach dem anderen." },
      ],
    },
    recipes: {
      title: "Alle Rezepte",
      intro: "Abendessen, Frühstück, Beilagen und Gebäck. Wähle eine Kategorie oder stöbere durch alles.",
      all: "Alle",
      count: (n) => `${n} ${n === 1 ? "Rezept" : "Rezepte"}`,
      empty: "In dieser Kategorie gibt es noch keine Rezepte.",
    },
    categories: {
      pasta: "Pasta",
      chicken: "Hähnchen",
      meat: "Fleisch",
      fish: "Fisch & Meeresfrüchte",
      vegetarian: "Vegetarisch",
      breakfast: "Frühstück",
      baking: "Backen",
      sides: "Beilagen",
    },
    recipe: {
      prep: "Vorbereitung",
      cook: "Garzeit",
      total: "Gesamt",
      servings: "Portionen",
      ingredients: "Zutaten",
      steps: "Zubereitung",
      tips: "Tipps und Varianten",
      nutrition: "Nährwerte",
      perServing: "pro Portion, ungefähr",
      kcal: "Kalorien",
      protein: "Eiweiß",
      carbs: "Kohlenhydrate",
      fat: "Fett",
      save: "Merken",
      saved: "Gemerkt",
      print: "Drucken",
      share: "Teilen",
      linkCopied: "Link kopiert",
      cookMode: "Kochmodus",
      cookModeOn: "Kochmodus an",
      metric: "Metrisch",
      us: "US",
      step: (n) => `Schritt ${n}`,
      minutes: (n) => (n >= 60 ? `${Math.floor(n / 60)} Std.${n % 60 ? ` ${n % 60} Min.` : ""}` : `${n} Min.`),
      breadcrumbHome: "Start",
      more: "Das könnte dir auch schmecken",
      by: "Von",
    },
    saved: {
      title: "Merkliste",
      intro: "Gemerkte Rezepte werden auf diesem Gerät gespeichert.",
      empty: "Noch nichts gemerkt. Tippe bei einem Rezept auf Merken, um es hier zu speichern.",
    },
    shopping: {
      title: "Einkaufsliste",
      intro: "Füge Rezepte hinzu und die Liste rechnet die Zutaten für dich zusammen, sortiert nach Abteilungen. Sie bleibt auf diesem Gerät.",
    },
    search: {
      title: "Rezepte suchen",
      intro: "Suche nach Gericht, Zutat oder Küche.",
      placeholder: "Rezepte suchen, z. B. Hähnchen, Pasta, Curry",
      button: "Suchen",
      results: (n, q) => `${n} ${n === 1 ? "Ergebnis" : "Ergebnisse"} für „${q}“`,
      empty: (q) => `Keine Rezepte zu „${q}“ gefunden. Versuch es mit einer einzelnen Zutat oder einem kürzeren Wort.`,
      partial: (q) => `Kein Rezept passt zu allem in „${q}“. Diese passen teilweise:`,
      suggestions: "Vorschläge",
      seeAll: (n, q) => `Alle ${n} Ergebnisse für „${q}“ ansehen`,
      browse: "Oder nach Kategorie stöbern",
      loading: "Suche läuft…",
      error: "Die Suche funktioniert gerade nicht. Bitte versuch es noch einmal.",
    },
    cooks: { title: "Köche", intro: "Die Menschen, die auf Forkmundo Rezepte schreiben.", empty: "Noch hat niemand Rezepte veröffentlicht.", recipesBy: (n) => `Rezepte von ${n}`, editor: "Forkmundo-Redaktion", since: (y) => `Kocht auf Forkmundo seit ${y}`, noRecipes: "Hier gibt es noch keine Rezepte. Schau bald wieder vorbei." },
    blog: {
      title: "Blog",
      intro: "Küchenwissen, Zutaten-Guides und Ideen für das, was du als Nächstes kochst.",
      empty: "Noch keine Beiträge auf Deutsch.",
      englishLink: "Zum englischen Blog",
      readTime: (n) => `${n} Min. Lesezeit`,
      date: (d) => new Date(d).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }),
      latest: "Aus dem Blog",
      all: "Alle Beiträge",
      otherPosts: "Mehr aus dem Blog",
    },
    about: {
      title: "Über Forkmundo",
      body: [
        "Forkmundo ist eine kleine, unabhängige Rezeptseite für die Alltagsküche. Wir schreiben und testen jedes Rezept selbst, auf Englisch, Spanisch, Französisch und Deutsch.",
        "Unsere Regeln sind einfach: Das Rezept kommt zuerst, die Mengen sind genau, und jeder Schritt sagt dir, was du sehen, riechen oder hören solltest, bevor es weitergeht.",
      ],
    },
    privacy: {
      title: "Datenschutz",
      body: [
        "Forkmundo verwendet keine Werbe- oder Tracking-Cookies, und du brauchst kein Konto.",
        "Gemerkte Rezepte, deine Einkaufsliste und was du im Kühlschrank, im Wochenplan, im Dinner-Match, bei den 3-Gänge-Menüs und bei „Kochen lernen“ auswählst, werden nur in deinem eigenen Browser (lokaler Speicher) gespeichert. Zum Sortieren der Liste nach Abteilungen oder wenn du sie mit KI anpasst, werden die Artikelnamen (nie, wer du bist) an unseren KI-Anbieter Anthropic gesendet.",
        "„Supermärkte in deiner Nähe“ fragt deinen Browser nur nach dem Standort, wenn du auf den Knopf tippst. Die Entfernungen rechnet dein Browser selbst aus: Dein Standort wird weder an uns gesendet noch gespeichert. Von uns lädt er nur die Liste der Märkte für das Gebiet von etwa 100 mal 100 Kilometern, in dem du bist. Ein Ort, den du eintippst, wird in deinem eigenen Browser gemerkt. Links zu Angeboten und Routen öffnen sich auf der Seite der Kette und bei Google Maps, wo deren eigene Datenschutzregeln gelten.",
        "Wir nutzen eventuell datenschutzfreundliche Besucherstatistiken ohne Cookies, die Seitenaufrufe und gekochte Gerichte bei „Kochen lernen“ zählen, ohne dich zu identifizieren. Für unsere Beliebtheitslisten zählen wir außerdem, wie oft jedes Rezept geöffnet, gekocht und gemerkt wird. Damit jeder Besuch nur einmal am Tag zählt, nutzen wir einen nicht umkehrbaren Code aus der Netzwerkadresse; er ändert sich täglich, wird nach wenigen Tagen gelöscht und nie mit den Zahlen verknüpft.",
        "Ein Forkmundo-Konto ist freiwillig. Wenn du eines anlegst, um Rezepte zu schreiben, speichern wir deine E-Mail-Adresse, dein Profil und deine Rezepte in unserer Datenbank (Supabase, EU). Deine Anmeldung wird im lokalen Speicher deines Browsers abgelegt, nicht in einem Cookie. Wenn du eine Seite für ein Unternehmen erstellst, werden Name, Texte, Produkte und Links am selben Ort gespeichert und sind öffentlich, sobald wir sie freigegeben haben. Welchen Köchen du folgst, wird nur in deinem eigenen Browser gespeichert.",
        "Wenn du uns zeigst, was du gekocht hast, speichern wir deinen Vornamen, deine Sterne, die Zeit, deinen Tipp und dein Foto in unserer Datenbank (Supabase, EU) und zeigen sie auf der Seite des Rezepts, nachdem wir sie angesehen haben. Das Foto wird ohne Ort und Zeitpunkt der Aufnahme gespeichert. Mit einem zufälligen Code in deinem Browser kannst du alles auf derselben Seite ändern oder zurücknehmen, dann wird es gelöscht. Von diesem Code speichern wir nur eine nicht umkehrbare Form. Um Missbrauch zu verhindern, zählen wir, wie viel pro Netzwerkadresse geschickt wird, genau wie bei den KI-Anfragen weiter unten.",
        "Wenn du bei einem Rezept „Mit KI anpassen“ nutzt, werden das Rezept und dein Wunsch an unseren KI-Anbieter Anthropic gesendet, um deine Version zu schreiben. Deine Version wird nur in deinem Browser gespeichert. Um Missbrauch zu verhindern, zählen wir KI-Anfragen: ohne Anmeldung pro Netzwerkadresse (3 pro Tag), gespeichert nur als nicht umkehrbarer Code, der sich täglich ändert und nach wenigen Tagen gelöscht wird, mit Anmeldung pro Konto (5 pro Tag).",
        "Auf der Kühlschrank-Seite kannst du auch ein Foto von deinem Kühlschrank zeigen oder sagen, was du da hast. Das Foto wird in deinem Browser verkleinert, ohne Ort und Zeit der Aufnahme, und an Anthropic gesendet, um die Lebensmittel darauf zu erkennen. Wir behalten es nicht. Dein Browser macht aus deiner Stimme Text, und manche Browser nutzen dafür einen Dienst ihres Herstellers, zum Beispiel Google oder Apple. Der Ton kommt nie bei uns an. Fotos zählen wir wie andere KI-Anfragen: 10 pro Tag ohne Anmeldung, 40 mit Anmeldung.",
      ],
    },
    notFound: {
      title: "Seite nicht gefunden",
      text: "Diese Seite gibt es nicht, oder sie ist umgezogen.",
      cta: "Zu allen Rezepten",
    },
    footer: { made: "Alltagsrezepte aus aller Welt.", privacy: "Datenschutz", about: "Über uns", language: "Sprache" },
  },
};

export function getDict(locale: Locale): Dict {
  return dicts[locale];
}

export type { Dict };
