/** Texts for "Shops near you". */
import type { Locale } from "./i18n";

export type StoresDict = {
  title: string;
  intro: string;
  /** The way here from the shopping list. */
  cardText: string;
  cardButton: string;
  locate: string;
  locating: string;
  private: string;
  or: string;
  placeLabel: string;
  placePlaceholder: string;
  search: string;
  choose: string;
  here: string;
  near: (place: string) => string;
  filters: { all: string; offers: string; discount: string };
  discount: string;
  offers: string;
  directions: string;
  more: (n: number) => string;
  fewer: string;
  none: string;
  noneOfKind: string;
  errors: { denied: string; position: string; network: string; place: (q: string) => string };
  about: string;
  source: string;
};

const en: StoresDict = {
  title: "Shops near you",
  intro: "Find the supermarkets around you and go straight to this week’s offers at the big chains.",
  cardText: "See the supermarkets near you and what they have on offer.",
  cardButton: "Find shops",
  locate: "Use my location",
  locating: "Finding shops…",
  private: "Your position stays on your device. We never see it.",
  or: "or",
  placeLabel: "Town or postcode",
  placePlaceholder: "e.g. Bristol or 90210",
  search: "Search",
  choose: "Which one do you mean?",
  here: "you",
  near: (p) => `Near ${p}`,
  filters: { all: "All", offers: "With offers page", discount: "Discount stores" },
  discount: "Discount store",
  offers: "See offers",
  directions: "Directions",
  more: (n) => (n === 1 ? "1 more nearby" : `${n} more nearby`),
  fewer: "Show fewer",
  none: "We know of no supermarkets here. We cover the US, Canada, Mexico, the UK, Ireland, France, Belgium, Luxembourg, Germany, Austria, Switzerland, Spain, Australia and New Zealand.",
  noneOfKind: "None of that kind nearby.",
  errors: {
    denied: "Your browser is not sharing your location. Allow it in the browser’s settings, or type your town above.",
    position: "We could not find your position. Type your town or postcode instead.",
    network: "No connection. Check your internet and try again.",
    place: (q) => `We could not find “${q}”. Try a larger town nearby or a postcode.`,
  },
  about: "Larger chains only. Shops can have moved or closed, so check before you go a long way. Offers open on the chain’s own site and can differ between shops.",
  source: "Shop data:",
};

const es: StoresDict = {
  title: "Supermercados cerca de ti",
  intro: "Encuentra los supermercados de tu zona y ve directamente a las ofertas de la semana de las grandes cadenas.",
  cardText: "Mira qué supermercados tienes cerca y qué ofertas tienen.",
  cardButton: "Buscar supermercados",
  locate: "Usar mi ubicación",
  locating: "Buscando supermercados…",
  private: "Tu posición no sale de tu dispositivo. Nosotros nunca la vemos.",
  or: "o",
  placeLabel: "Localidad o código postal",
  placePlaceholder: "p. ej. Valencia o 28013",
  search: "Buscar",
  choose: "¿Cuál de estas es?",
  here: "ti",
  near: (p) => `Cerca de ${p}`,
  filters: { all: "Todos", offers: "Con página de ofertas", discount: "De descuento" },
  discount: "Supermercado de descuento",
  offers: "Ver ofertas",
  directions: "Cómo llegar",
  more: (n) => (n === 1 ? "1 más cerca" : `${n} más cerca`),
  fewer: "Mostrar menos",
  none: "No conocemos supermercados aquí. Cubrimos España, México, EE. UU., Canadá, Reino Unido, Irlanda, Francia, Bélgica, Luxemburgo, Alemania, Austria, Suiza, Australia y Nueva Zelanda.",
  noneOfKind: "No hay ninguno de ese tipo cerca.",
  errors: {
    denied: "Tu navegador no comparte tu ubicación. Permítelo en los ajustes del navegador o escribe tu localidad arriba.",
    position: "No hemos podido encontrar tu posición. Escribe tu localidad o código postal.",
    network: "Sin conexión. Revisa internet e inténtalo de nuevo.",
    place: (q) => `No hemos encontrado «${q}». Prueba con una localidad mayor o un código postal.`,
  },
  about: "Solo cadenas grandes. Puede que alguna tienda se haya mudado o cerrado: compruébalo antes de ir lejos. Las ofertas se abren en la web de cada cadena y pueden variar según la tienda.",
  source: "Datos de las tiendas:",
};

const fr: StoresDict = {
  title: "Supermarchés près de chez vous",
  intro: "Trouvez les supermarchés autour de vous et accédez directement aux promotions de la semaine des grandes enseignes.",
  cardText: "Voyez les supermarchés près de chez vous et leurs promotions.",
  cardButton: "Trouver un magasin",
  locate: "Utiliser ma position",
  locating: "Recherche des magasins…",
  private: "Votre position reste sur votre appareil. Nous ne la voyons jamais.",
  or: "ou",
  placeLabel: "Ville ou code postal",
  placePlaceholder: "p. ex. Nantes ou 69003",
  search: "Rechercher",
  choose: "Laquelle cherchez-vous ?",
  here: "vous",
  near: (p) => `Près de ${p}`,
  filters: { all: "Tous", offers: "Avec page promotions", discount: "Hard-discount" },
  discount: "Hard-discount",
  offers: "Voir les promotions",
  directions: "Itinéraire",
  more: (n) => (n === 1 ? "1 autre à proximité" : `${n} autres à proximité`),
  fewer: "Afficher moins",
  none: "Nous ne connaissons pas de supermarché ici. Nous couvrons la France, la Belgique, le Luxembourg, la Suisse, le Canada, les États-Unis, le Mexique, le Royaume-Uni, l’Irlande, l’Allemagne, l’Autriche, l’Espagne, l’Australie et la Nouvelle-Zélande.",
  noneOfKind: "Aucun magasin de ce type à proximité.",
  errors: {
    denied: "Votre navigateur ne partage pas votre position. Autorisez-la dans les réglages du navigateur ou indiquez votre ville ci-dessus.",
    position: "Impossible de trouver votre position. Indiquez plutôt votre ville ou votre code postal.",
    network: "Pas de connexion. Vérifiez internet et réessayez.",
    place: (q) => `« ${q} » est introuvable. Essayez une ville plus grande ou un code postal.`,
  },
  about: "Grandes enseignes uniquement. Un magasin peut avoir déménagé ou fermé : vérifiez avant de faire un long trajet. Les promotions s’ouvrent sur le site de l’enseigne et peuvent varier d’un magasin à l’autre.",
  source: "Données des magasins :",
};

const de: StoresDict = {
  title: "Supermärkte in deiner Nähe",
  intro: "Finde die Supermärkte in deiner Umgebung und geh direkt zu den Angeboten der Woche der großen Ketten.",
  cardText: "Sieh, welche Supermärkte in der Nähe sind und was sie im Angebot haben.",
  cardButton: "Märkte finden",
  locate: "Meinen Standort verwenden",
  locating: "Märkte werden gesucht …",
  private: "Dein Standort bleibt auf deinem Gerät. Wir sehen ihn nie.",
  or: "oder",
  placeLabel: "Ort oder Postleitzahl",
  placePlaceholder: "z. B. Leipzig oder 50667",
  search: "Suchen",
  choose: "Welchen Ort meinst du?",
  here: "dir",
  near: (p) => `In der Nähe von ${p}`,
  filters: { all: "Alle", offers: "Mit Angebotsseite", discount: "Discounter" },
  discount: "Discounter",
  offers: "Angebote ansehen",
  directions: "Route",
  more: (n) => (n === 1 ? "1 weiterer in der Nähe" : `${n} weitere in der Nähe`),
  fewer: "Weniger anzeigen",
  none: "Hier kennen wir keine Supermärkte. Wir decken Deutschland, Österreich, die Schweiz, Frankreich, Belgien, Luxemburg, Spanien, Großbritannien, Irland, die USA, Kanada, Mexiko, Australien und Neuseeland ab.",
  noneOfKind: "Davon gibt es keinen in der Nähe.",
  errors: {
    denied: "Dein Browser gibt den Standort nicht frei. Erlaube es in den Browser-Einstellungen oder gib oben deinen Ort ein.",
    position: "Wir konnten deinen Standort nicht finden. Gib stattdessen Ort oder Postleitzahl ein.",
    network: "Keine Verbindung. Prüfe dein Internet und versuch es noch einmal.",
    place: (q) => `„${q}“ haben wir nicht gefunden. Versuch einen größeren Ort in der Nähe oder eine Postleitzahl.`,
  },
  about: "Nur größere Ketten. Märkte können umgezogen oder geschlossen sein, also prüf das vor einem längeren Weg. Angebote öffnen sich auf der Seite der Kette und können je nach Markt abweichen.",
  source: "Marktdaten:",
};

const dicts: Record<Locale, StoresDict> = { en, es, fr, de };
export const storesDict = (locale: Locale): StoresDict => dicts[locale];
