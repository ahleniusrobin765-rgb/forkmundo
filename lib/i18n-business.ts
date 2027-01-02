/** Texts for cook profiles, business pages and the page that presents them to businesses. */
import type { BusinessButton, BusinessKind } from "./business";
import type { Locale } from "./i18n";

type Item = { title: string; text: string };

export type BusinessDict = {
  profile: {
    follow: string;
    following: string;
    followed: (name: string) => string;
    share: string;
    copied: string;
    recipes: (n: number) => string;
    countries: (n: number) => string;
    all: string;
    filter: string;
    countryFilter: string;
    more: (n: number) => string;
  };
  followed: { title: string; text: string; news: (n: number) => string };
  cooks: { businesses: string; people: string; joinTitle: string; joinText: string; joinCook: string; joinBusiness: string };
  badge: string;
  kinds: Record<BusinessKind, string>;
  buttons: Record<BusinessButton, string>;
  /** Commercial content has to be recognisable as such. */
  ad: string;
  from: (name: string) => string;
  productsOf: (name: string) => string;
  seeAll: (name: string) => string;
  off: (percent: number) => string;
  code: (code: string) => string;
  was: string;
  landing: {
    seo: { title: string; description: string };
    title: string;
    lead: string;
    start: string;
    exampleTitle: string;
    exampleNote: string;
    example: { about: string; place: string; products: { name: string; detail: string; price: number; oldPrice?: number; code?: string }[] };
    getTitle: string;
    get: Item[];
    howTitle: string;
    how: Item[];
    faqTitle: string;
    faq: Item[];
  };
};

const en: BusinessDict = {
  profile: {
    follow: "Follow",
    following: "Following",
    followed: (n) => `You follow ${n}. You find them under Saved.`,
    share: "Share",
    copied: "Link copied",
    recipes: (n) => (n === 1 ? "recipe" : "recipes"),
    countries: (n) => (n === 1 ? "country" : "countries"),
    all: "All",
    filter: "Show a category",
    countryFilter: "Show a country",
    more: (n) => `Show ${n} more`,
  },
  followed: { title: "Cooks you follow", text: "Kept in this browser only.", news: (n) => `${n} new` },
  cooks: {
    businesses: "Food businesses",
    people: "Recipe writers",
    joinTitle: "Your kitchen belongs here too",
    joinText: "Make a free profile and share your recipes. Do you sell food? Then your products get a place as well.",
    joinCook: "Create a profile",
    joinBusiness: "For businesses",
  },
  badge: "Business",
  kinds: { producer: "Food producer", restaurant: "Restaurant", shop: "Food shop", caterer: "Catering", other: "Food business" },
  buttons: { shop: "Visit the shop", order: "Order food", book: "Book a table", visit: "Visit the website" },
  ad: "Ad",
  from: (n) => `From ${n}`,
  productsOf: (n) => `On the shelf at ${n}`,
  seeAll: (n) => `More from ${n}`,
  off: (p) => `${p}% off`,
  code: (c) => `Code ${c}`,
  was: "Before",
  landing: {
    seo: {
      title: "A free page for your food business",
      description: "Producers, restaurants, food shops and caterers get a free page on Forkmundo, with products, prices, recipes and a button to their own website.",
    },
    title: "A free page for your food business",
    lead: "Show what you make, what it costs and how to cook with it. Customers buy, order or book on your own website.",
    start: "Create your page",
    exampleTitle: "What visitors see",
    exampleNote: "An example with a made-up business.",
    example: {
      about: "Small olive grove, early harvest. We press the same day we pick and bottle everything ourselves.",
      place: "Jaén, Spain",
      products: [
        { name: "Early harvest olive oil", detail: "Extra virgin, 500 ml", price: 14, oldPrice: 18 },
        { name: "Green olives", detail: "With thyme and garlic, 350 g", price: 6.5 },
        { name: "Lemon olive oil", detail: "For fish and salads, 250 ml", price: 9.5, code: "LEMON10" },
      ],
    },
    getTitle: "What is on your page",
    get: [
      { title: "A shelf for twelve products", text: "Or dishes from your menu. Each has a photo, a price and its own link, and can show a sale price or a discount code." },
      { title: "One clear button", text: "Shop, order, book or visit: you choose what it says, and it leads straight to you." },
      { title: "Recipes that carry your name", text: "Show how your products are used. They appear on the recipe page too, next to the dish." },
      { title: "Readers in four languages", text: "The page opens in English, Spanish, French and German. Your own texts stay as you wrote them." },
    ],
    howTitle: "How to start",
    how: [
      { title: "Make an account", text: "An email address is enough. Choose your page’s address and add a logo and a banner." },
      { title: "Fill the shelf", text: "Write a few lines about the business and add your products. You see the page while you write." },
      { title: "Send it to us", text: "We read every page before it is shown. You can change it later, and the old version stays up while we look at the new one." },
    ],
    faqTitle: "Good to know",
    faq: [
      { title: "What does it cost?", text: "Nothing. The page is free and we take no share of what you sell." },
      { title: "Can customers pay on Forkmundo?", text: "No. Your button and your products open your own website, where you handle orders, payment and delivery as usual." },
      { title: "Will people see that it is advertising?", text: "Yes. Your page says that you are a business, and products on recipe pages are marked as advertising." },
      { title: "Where can people find us?", text: "On the page with cooks and food businesses, in search engines, and on the recipes you publish." },
      { title: "Can we remove the page?", text: "Yes, at any time, with one button in the studio." },
    ],
  },
};

const es: BusinessDict = {
  profile: {
    follow: "Seguir",
    following: "Siguiendo",
    followed: (n) => `Sigues a ${n}. Lo encontrarás en Guardadas.`,
    share: "Compartir",
    copied: "Enlace copiado",
    recipes: (n) => (n === 1 ? "receta" : "recetas"),
    countries: (n) => (n === 1 ? "país" : "países"),
    all: "Todas",
    filter: "Mostrar una categoría",
    countryFilter: "Mostrar un país",
    more: (n) => `Mostrar ${n} más`,
  },
  followed: { title: "Cocineros que sigues", text: "Se guardan solo en este navegador.", news: (n) => (n === 1 ? "1 nueva" : `${n} nuevas`) },
  cooks: {
    businesses: "Empresas de alimentación",
    people: "Autores de recetas",
    joinTitle: "Aquí también hay sitio para tu cocina",
    joinText: "Crea un perfil gratis y comparte tus recetas. ¿Vendes comida? Entonces tus productos también tienen su lugar.",
    joinCook: "Crear un perfil",
    joinBusiness: "Para empresas",
  },
  badge: "Empresa",
  kinds: { producer: "Productor", restaurant: "Restaurante", shop: "Tienda de alimentación", caterer: "Catering", other: "Empresa de alimentación" },
  buttons: { shop: "Ir a la tienda", order: "Pedir comida", book: "Reservar mesa", visit: "Visitar la web" },
  ad: "Publicidad",
  from: (n) => `De ${n}`,
  productsOf: (n) => `En el estante de ${n}`,
  seeAll: (n) => `Más de ${n}`,
  off: (p) => `${p} % menos`,
  code: (c) => `Código ${c}`,
  was: "Antes",
  landing: {
    seo: {
      title: "Página gratis para tu negocio de comida",
      description: "Productores, restaurantes, tiendas y caterings tienen una página gratis en Forkmundo, con productos, precios, recetas y un botón a su propia web.",
    },
    title: "Una página gratis para tu negocio de comida",
    lead: "Enseña lo que haces, lo que cuesta y cómo se cocina. Los clientes compran, piden o reservan en tu propia web.",
    start: "Crear tu página",
    exampleTitle: "Lo que ven los visitantes",
    exampleNote: "Ejemplo con una empresa inventada.",
    example: {
      about: "Un olivar pequeño y cosecha temprana. Prensamos el mismo día de la recogida y embotellamos todo nosotros.",
      place: "Jaén, España",
      products: [
        { name: "Aceite de cosecha temprana", detail: "Virgen extra, 500 ml", price: 14, oldPrice: 18 },
        { name: "Aceitunas verdes", detail: "Con tomillo y ajo, 350 g", price: 6.5 },
        { name: "Aceite al limón", detail: "Para pescado y ensaladas, 250 ml", price: 9.5, code: "LIMON10" },
      ],
    },
    getTitle: "Qué hay en tu página",
    get: [
      { title: "Un estante para doce productos", text: "O platos de tu carta. Cada uno con foto, precio y enlace propio, y si quieres con precio rebajado o código de descuento." },
      { title: "Un botón claro", text: "Comprar, pedir, reservar o visitar: tú eliges qué dice, y lleva directamente a ti." },
      { title: "Recetas con tu nombre", text: "Enseña cómo se usan tus productos. También aparecen en la página de la receta, junto al plato." },
      { title: "Lectores en cuatro idiomas", text: "La página se abre en inglés, español, francés y alemán. Tus textos se quedan como los escribiste." },
    ],
    howTitle: "Cómo empezar",
    how: [
      { title: "Crea una cuenta", text: "Basta con un correo electrónico. Elige la dirección de tu página y añade un logotipo y una imagen de portada." },
      { title: "Llena el estante", text: "Escribe unas líneas sobre el negocio y añade tus productos. Ves la página mientras escribes." },
      { title: "Envíanosla", text: "Leemos cada página antes de mostrarla. Puedes cambiarla después, y la versión anterior sigue visible mientras revisamos la nueva." },
    ],
    faqTitle: "Conviene saber",
    faq: [
      { title: "¿Cuánto cuesta?", text: "Nada. La página es gratis y no nos quedamos con ninguna parte de lo que vendes." },
      { title: "¿Se puede pagar en Forkmundo?", text: "No. El botón y los productos abren tu propia web, donde gestionas pedidos, pagos y entregas como siempre." },
      { title: "¿Se ve que es publicidad?", text: "Sí. Tu página indica que eres una empresa, y los productos en las recetas están marcados como publicidad." },
      { title: "¿Dónde nos encuentran?", text: "En la página de cocineros y empresas, en los buscadores y en las recetas que publiques." },
      { title: "¿En qué idioma está el editor?", text: "El estudio, donde creas la página, está en inglés por ahora. Tus textos puedes escribirlos en español." },
      { title: "¿Podemos quitar la página?", text: "Sí, cuando quieras, con un botón en el estudio." },
    ],
  },
};

const fr: BusinessDict = {
  profile: {
    follow: "Suivre",
    following: "Suivi",
    followed: (n) => `Vous suivez ${n}. À retrouver dans vos favoris.`,
    share: "Partager",
    copied: "Lien copié",
    recipes: (n) => (n === 1 ? "recette" : "recettes"),
    countries: () => "pays",
    all: "Toutes",
    filter: "Afficher une catégorie",
    countryFilter: "Afficher un pays",
    more: (n) => `En afficher ${n} de plus`,
  },
  followed: { title: "Cuisiniers que vous suivez", text: "Enregistrés uniquement dans ce navigateur.", news: (n) => (n === 1 ? "1 nouvelle" : `${n} nouvelles`) },
  cooks: {
    businesses: "Professionnels de l’alimentation",
    people: "Auteurs de recettes",
    joinTitle: "Votre cuisine a sa place ici",
    joinText: "Créez un profil gratuit et partagez vos recettes. Vous vendez à manger ? Vos produits ont aussi leur place.",
    joinCook: "Créer un profil",
    joinBusiness: "Pour les entreprises",
  },
  badge: "Entreprise",
  kinds: { producer: "Producteur", restaurant: "Restaurant", shop: "Épicerie", caterer: "Traiteur", other: "Entreprise alimentaire" },
  buttons: { shop: "Voir la boutique", order: "Commander", book: "Réserver une table", visit: "Voir le site" },
  ad: "Publicité",
  from: (n) => `Proposé par ${n}`,
  productsOf: (n) => `En rayon chez ${n}`,
  seeAll: (n) => `Tout voir chez ${n}`,
  off: (p) => `-${p} %`,
  code: (c) => `Code ${c}`,
  was: "Avant",
  landing: {
    seo: {
      title: "Page gratuite pour votre commerce de bouche",
      description: "Producteurs, restaurants, épiceries et traiteurs ont leur page gratuite sur Forkmundo : produits, prix, recettes et un bouton vers leur propre site.",
    },
    title: "Une page gratuite pour votre commerce de bouche",
    lead: "Montrez ce que vous faites, à quel prix et comment le cuisiner. Vos clients achètent, commandent ou réservent sur votre propre site.",
    start: "Créer votre page",
    exampleTitle: "Ce que voient les visiteurs",
    exampleNote: "Exemple avec une entreprise fictive.",
    example: {
      about: "Une petite oliveraie, une récolte précoce. Nous pressons le jour même de la cueillette et mettons tout en bouteille nous-mêmes.",
      place: "Jaén, Espagne",
      products: [
        { name: "Huile d’olive de récolte précoce", detail: "Vierge extra, 500 ml", price: 14, oldPrice: 18 },
        { name: "Olives vertes", detail: "Au thym et à l’ail, 350 g", price: 6.5 },
        { name: "Huile d’olive au citron", detail: "Pour poissons et salades, 250 ml", price: 9.5, code: "CITRON10" },
      ],
    },
    getTitle: "Ce que contient votre page",
    get: [
      { title: "Un rayon de douze produits", text: "Ou des plats de votre carte. Chacun avec sa photo, son prix et son lien, et au besoin un prix promotionnel ou un code de réduction." },
      { title: "Un bouton clair", text: "Acheter, commander, réserver ou visiter : vous choisissez le texte, et il mène directement chez vous." },
      { title: "Des recettes à votre nom", text: "Montrez comment utiliser vos produits. Ils apparaissent aussi sur la page de la recette, à côté du plat." },
      { title: "Des lecteurs en quatre langues", text: "La page s’ouvre en anglais, espagnol, français et allemand. Vos textes restent tels que vous les avez écrits." },
    ],
    howTitle: "Comment commencer",
    how: [
      { title: "Créez un compte", text: "Une adresse e-mail suffit. Choisissez l’adresse de votre page, puis ajoutez un logo et une bannière." },
      { title: "Remplissez le rayon", text: "Écrivez quelques lignes sur l’entreprise et ajoutez vos produits. Vous voyez la page pendant que vous écrivez." },
      { title: "Envoyez-la-nous", text: "Nous lisons chaque page avant de l’afficher. Vous pouvez la modifier ensuite : l’ancienne version reste en ligne pendant notre relecture." },
    ],
    faqTitle: "Bon à savoir",
    faq: [
      { title: "Combien cela coûte-t-il ?", text: "Rien. La page est gratuite et nous ne prenons aucune commission sur vos ventes." },
      { title: "Peut-on payer sur Forkmundo ?", text: "Non. Le bouton et les produits ouvrent votre propre site, où vous gérez commandes, paiements et livraisons comme d’habitude." },
      { title: "Voit-on que c’est de la publicité ?", text: "Oui. Votre page indique que vous êtes une entreprise, et les produits affichés sur les recettes portent la mention Publicité." },
      { title: "Où nous trouve-t-on ?", text: "Sur la page des cuisiniers et des entreprises, dans les moteurs de recherche et sur les recettes que vous publiez." },
      { title: "Dans quelle langue est l’éditeur ?", text: "Le studio, où vous créez la page, est en anglais pour l’instant. Vous pouvez écrire vos textes en français." },
      { title: "Peut-on supprimer la page ?", text: "Oui, à tout moment, avec un bouton dans le studio." },
    ],
  },
};

const de: BusinessDict = {
  profile: {
    follow: "Folgen",
    following: "Gefolgt",
    followed: (n) => `Du folgst ${n}. Du findest das Profil auf deiner Merkliste.`,
    share: "Teilen",
    copied: "Link kopiert",
    recipes: (n) => (n === 1 ? "Rezept" : "Rezepte"),
    countries: (n) => (n === 1 ? "Land" : "Länder"),
    all: "Alle",
    filter: "Eine Kategorie zeigen",
    countryFilter: "Ein Land zeigen",
    more: (n) => `${n} weitere anzeigen`,
  },
  followed: { title: "Köche, denen du folgst", text: "Nur in diesem Browser gespeichert.", news: (n) => `${n} neu` },
  cooks: {
    businesses: "Lebensmittelbetriebe",
    people: "Rezeptautoren",
    joinTitle: "Auch deine Küche gehört hierher",
    joinText: "Erstelle ein kostenloses Profil und teile deine Rezepte. Du verkaufst Essen? Dann bekommen auch deine Produkte einen Platz.",
    joinCook: "Profil erstellen",
    joinBusiness: "Für Unternehmen",
  },
  badge: "Unternehmen",
  kinds: { producer: "Erzeuger", restaurant: "Restaurant", shop: "Feinkostladen", caterer: "Catering", other: "Lebensmittelbetrieb" },
  buttons: { shop: "Zum Shop", order: "Essen bestellen", book: "Tisch reservieren", visit: "Zur Website" },
  ad: "Anzeige",
  from: (n) => `Von ${n}`,
  productsOf: (n) => `Im Regal bei ${n}`,
  seeAll: (n) => `Mehr von ${n}`,
  off: (p) => `${p} % Rabatt`,
  code: (c) => `Code ${c}`,
  was: "Vorher",
  landing: {
    seo: {
      title: "Kostenlose Seite für dein Food-Unternehmen",
      description: "Erzeuger, Restaurants, Feinkostläden und Caterer bekommen auf Forkmundo eine kostenlose Seite mit Produkten, Preisen, Rezepten und Link zur eigenen Website.",
    },
    title: "Eine kostenlose Seite für dein Food-Unternehmen",
    lead: "Zeig, was du machst, was es kostet und wie man damit kocht. Gekauft, bestellt oder reserviert wird auf deiner eigenen Website.",
    start: "Seite erstellen",
    exampleTitle: "Das sehen Besucher",
    exampleNote: "Ein Beispiel mit einem erfundenen Unternehmen.",
    example: {
      about: "Ein kleiner Olivenhain, frühe Ernte. Wir pressen am Tag der Ernte und füllen alles selbst ab.",
      place: "Jaén, Spanien",
      products: [
        { name: "Olivenöl aus früher Ernte", detail: "Nativ extra, 500 ml", price: 14, oldPrice: 18 },
        { name: "Grüne Oliven", detail: "Mit Thymian und Knoblauch, 350 g", price: 6.5 },
        { name: "Olivenöl mit Zitrone", detail: "Für Fisch und Salat, 250 ml", price: 9.5, code: "ZITRONE10" },
      ],
    },
    getTitle: "Das steht auf deiner Seite",
    get: [
      { title: "Ein Regal für zwölf Produkte", text: "Oder Gerichte von deiner Karte. Jedes mit Foto, Preis und eigenem Link, auf Wunsch mit Angebotspreis oder Rabattcode." },
      { title: "Ein klarer Button", text: "Einkaufen, bestellen, reservieren oder ansehen: Du wählst den Text, und er führt direkt zu dir." },
      { title: "Rezepte mit deinem Namen", text: "Zeig, wie man deine Produkte verwendet. Sie erscheinen auch auf der Rezeptseite, neben dem Gericht." },
      { title: "Leser in vier Sprachen", text: "Die Seite öffnet sich auf Englisch, Spanisch, Französisch und Deutsch. Deine Texte bleiben so, wie du sie geschrieben hast." },
    ],
    howTitle: "So fängst du an",
    how: [
      { title: "Konto erstellen", text: "Eine E-Mail-Adresse genügt. Wähle die Adresse deiner Seite und füge Logo und Titelbild hinzu." },
      { title: "Regal füllen", text: "Schreib ein paar Zeilen über das Unternehmen und füge deine Produkte hinzu. Du siehst die Seite, während du schreibst." },
      { title: "An uns schicken", text: "Wir lesen jede Seite, bevor sie erscheint. Du kannst sie später ändern, und die alte Version bleibt online, während wir die neue prüfen." },
    ],
    faqTitle: "Gut zu wissen",
    faq: [
      { title: "Was kostet das?", text: "Nichts. Die Seite ist kostenlos, und wir nehmen keine Provision." },
      { title: "Kann man auf Forkmundo bezahlen?", text: "Nein. Der Button und die Produkte öffnen deine eigene Website. Bestellung, Zahlung und Lieferung regelst du wie gewohnt." },
      { title: "Ist zu erkennen, dass es Werbung ist?", text: "Ja. Deine Seite zeigt, dass du ein Unternehmen bist, und Produkte auf Rezeptseiten sind als Anzeige gekennzeichnet." },
      { title: "Wo findet man uns?", text: "Auf der Seite mit Köchen und Unternehmen, in Suchmaschinen und bei den Rezepten, die du veröffentlichst." },
      { title: "In welcher Sprache ist der Editor?", text: "Das Studio, in dem du die Seite erstellst, ist vorerst auf Englisch. Deine Texte kannst du auf Deutsch schreiben." },
      { title: "Können wir die Seite löschen?", text: "Ja, jederzeit, mit einem Button im Studio." },
    ],
  },
};

const dicts: Record<Locale, BusinessDict> = { en, es, fr, de };
export const businessDict = (locale: Locale): BusinessDict => dicts[locale];
