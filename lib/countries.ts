/**
 * Countries and regions for the "Around the world" part of the explore page.
 *
 * A recipe's place is read from its English cuisine text ("Italian", "Indian-inspired", "Mexican (Tex Mex)"),
 * so nothing has to be filled in when a recipe is written. A cuisine that names no country here ("Middle Eastern")
 * is placed in a region only, and one that names neither ("International") is left out.
 * Slugs come from the names below, so changing a name changes the page's address.
 */
import { locales, type Locale } from "./i18n";

export const regions = ["europe", "asia", "mena", "africa", "americas", "oceania"] as const;
export type Region = (typeof regions)[number];

export type Place = {
  id: string;
  region: Region;
  name: Record<Locale, string>;
  /** "from Italy" in each language, for titles such as "Recipes from Italy". */
  from: Record<Locale, string>;
};

/**
 * id, region, English cuisine words, then the name in en, es, fr, de.
 * "Name|from …" gives the "from" form where it is not simply from / de / de / aus + name.
 */
type Row = [string, Region, string, string, string, string, string];
const rows: Row[] = [
  ["italy", "europe", "italian|sicilian|roman", "Italy", "Italia", "Italie|d’Italie", "Italien"],
  ["france", "europe", "french|provencal", "France", "Francia", "France", "Frankreich"],
  ["spain", "europe", "spanish|basque|catalan", "Spain", "España", "Espagne|d’Espagne", "Spanien"],
  ["portugal", "europe", "portuguese", "Portugal", "Portugal", "Portugal|du Portugal", "Portugal"],
  ["greece", "europe", "greek", "Greece", "Grecia", "Grèce", "Griechenland"],
  ["united-kingdom", "europe", "british|english|scottish|welsh", "United Kingdom|from the United Kingdom", "Reino Unido|del Reino Unido", "Royaume-Uni|du Royaume-Uni", "Großbritannien"],
  ["ireland", "europe", "irish", "Ireland", "Irlanda", "Irlande|d’Irlande", "Irland"],
  ["germany", "europe", "german|bavarian|swabian", "Germany", "Alemania", "Allemagne|d’Allemagne", "Deutschland"],
  ["austria", "europe", "austrian|viennese", "Austria", "Austria", "Autriche|d’Autriche", "Österreich"],
  ["switzerland", "europe", "swiss", "Switzerland", "Suiza", "Suisse", "Schweiz|aus der Schweiz"],
  ["belgium", "europe", "belgian", "Belgium", "Bélgica", "Belgique", "Belgien"],
  ["netherlands", "europe", "dutch", "Netherlands|from the Netherlands", "Países Bajos|de los Países Bajos", "Pays-Bas|des Pays-Bas", "Niederlande|aus den Niederlanden"],
  ["sweden", "europe", "swedish", "Sweden", "Suecia", "Suède", "Schweden"],
  ["norway", "europe", "norwegian", "Norway", "Noruega", "Norvège", "Norwegen"],
  ["denmark", "europe", "danish", "Denmark", "Dinamarca", "Danemark|du Danemark", "Dänemark"],
  ["finland", "europe", "finnish", "Finland", "Finlandia", "Finlande", "Finnland"],
  ["iceland", "europe", "icelandic", "Iceland", "Islandia", "Islande|d’Islande", "Island"],
  ["poland", "europe", "polish", "Poland", "Polonia", "Pologne", "Polen"],
  ["czechia", "europe", "czech", "Czechia", "Chequia", "Tchéquie", "Tschechien"],
  ["hungary", "europe", "hungarian", "Hungary", "Hungría", "Hongrie", "Ungarn"],
  ["romania", "europe", "romanian", "Romania", "Rumanía", "Roumanie", "Rumänien"],
  ["bulgaria", "europe", "bulgarian", "Bulgaria", "Bulgaria", "Bulgarie", "Bulgarien"],
  ["croatia", "europe", "croatian", "Croatia", "Croacia", "Croatie", "Kroatien"],
  ["serbia", "europe", "serbian", "Serbia", "Serbia", "Serbie", "Serbien"],
  ["ukraine", "europe", "ukrainian", "Ukraine", "Ucrania", "Ukraine|d’Ukraine", "Ukraine|aus der Ukraine"],
  ["russia", "europe", "russian", "Russia", "Rusia", "Russie", "Russland"],
  ["georgia", "europe", "georgian", "Georgia", "Georgia", "Géorgie", "Georgien"],
  ["armenia", "europe", "armenian", "Armenia", "Armenia", "Arménie|d’Arménie", "Armenien"],
  ["azerbaijan", "europe", "azerbaijani|azeri", "Azerbaijan", "Azerbaiyán", "Azerbaïdjan|d’Azerbaïdjan", "Aserbaidschan"],
  ["slovakia", "europe", "slovak|slovakian", "Slovakia", "Eslovaquia", "Slovaquie", "Slowakei|aus der Slowakei"],
  ["slovenia", "europe", "slovenian|slovene", "Slovenia", "Eslovenia", "Slovénie", "Slowenien"],
  ["bosnia-and-herzegovina", "europe", "bosnian", "Bosnia and Herzegovina", "Bosnia y Herzegovina", "Bosnie-Herzégovine", "Bosnien und Herzegowina"],
  ["albania", "europe", "albanian", "Albania", "Albania", "Albanie|d’Albanie", "Albanien"],
  ["north-macedonia", "europe", "macedonian", "North Macedonia", "Macedonia del Norte", "Macédoine du Nord", "Nordmazedonien"],
  ["lithuania", "europe", "lithuanian", "Lithuania", "Lituania", "Lituanie", "Litauen"],
  ["latvia", "europe", "latvian", "Latvia", "Letonia", "Lettonie", "Lettland"],
  ["estonia", "europe", "estonian", "Estonia", "Estonia", "Estonie|d’Estonie", "Estland"],
  ["belarus", "europe", "belarusian", "Belarus", "Bielorrusia", "Biélorussie", "Belarus"],
  ["moldova", "europe", "moldovan", "Moldova", "Moldavia", "Moldavie", "Moldau|aus der Moldau"],
  ["malta", "europe", "maltese", "Malta", "Malta", "Malte", "Malta"],
  ["cyprus", "europe", "cypriot", "Cyprus", "Chipre", "Chypre", "Zypern"],
  ["india", "asia", "indian|goan|punjabi|bengali", "India", "India", "Inde|d’Inde", "Indien"],
  ["pakistan", "asia", "pakistani", "Pakistan", "Pakistán", "Pakistan|du Pakistan", "Pakistan"],
  ["bangladesh", "asia", "bangladeshi", "Bangladesh", "Bangladés", "Bangladesh|du Bangladesh", "Bangladesch"],
  ["sri-lanka", "asia", "sri lankan", "Sri Lanka", "Sri Lanka", "Sri Lanka|du Sri Lanka", "Sri Lanka"],
  ["nepal", "asia", "nepali|nepalese", "Nepal", "Nepal", "Népal|du Népal", "Nepal"],
  ["china", "asia", "chinese|sichuan|cantonese", "China", "China", "Chine", "China"],
  ["taiwan", "asia", "taiwanese", "Taiwan", "Taiwán", "Taïwan", "Taiwan"],
  ["japan", "asia", "japanese", "Japan", "Japón", "Japon|du Japon", "Japan"],
  ["south-korea", "asia", "korean", "Korea", "Corea", "Corée", "Korea"],
  ["thailand", "asia", "thai", "Thailand", "Tailandia", "Thaïlande", "Thailand"],
  ["vietnam", "asia", "vietnamese", "Vietnam", "Vietnam", "Vietnam|du Vietnam", "Vietnam"],
  ["cambodia", "asia", "cambodian|khmer", "Cambodia", "Camboya", "Cambodge|du Cambodge", "Kambodscha"],
  ["laos", "asia", "laotian|lao", "Laos", "Laos", "Laos|du Laos", "Laos"],
  ["myanmar", "asia", "burmese", "Myanmar", "Birmania", "Birmanie", "Myanmar"],
  ["indonesia", "asia", "indonesian|balinese", "Indonesia", "Indonesia", "Indonésie|d’Indonésie", "Indonesien"],
  ["malaysia", "asia", "malaysian", "Malaysia", "Malasia", "Malaisie", "Malaysia"],
  ["singapore", "asia", "singaporean|singapore", "Singapore", "Singapur", "Singapour", "Singapur"],
  ["philippines", "asia", "filipino|philippine", "Philippines|from the Philippines", "Filipinas", "Philippines|des Philippines", "Philippinen|aus den Philippinen"],
  ["uzbekistan", "asia", "uzbek", "Uzbekistan", "Uzbekistán", "Ouzbékistan|d’Ouzbékistan", "Usbekistan"],
  ["afghanistan", "asia", "afghan", "Afghanistan", "Afganistán", "Afghanistan|d’Afghanistan", "Afghanistan"],
  ["kazakhstan", "asia", "kazakh", "Kazakhstan", "Kazajistán", "Kazakhstan|du Kazakhstan", "Kasachstan"],
  ["mongolia", "asia", "mongolian", "Mongolia", "Mongolia", "Mongolie", "Mongolei|aus der Mongolei"],
  ["turkey", "mena", "turkish", "Turkey", "Turquía", "Turquie", "Türkei|aus der Türkei"],
  ["lebanon", "mena", "lebanese", "Lebanon", "Líbano|del Líbano", "Liban|du Liban", "Libanon|aus dem Libanon"],
  ["syria", "mena", "syrian", "Syria", "Siria", "Syrie", "Syrien"],
  ["israel", "mena", "israeli", "Israel", "Israel", "Israël|d’Israël", "Israel"],
  ["palestine", "mena", "palestinian", "Palestine", "Palestina", "Palestine", "Palästina"],
  ["jordan", "mena", "jordanian", "Jordan", "Jordania", "Jordanie", "Jordanien"],
  ["iran", "mena", "persian|iranian", "Iran", "Irán", "Iran|d’Iran", "Iran|aus dem Iran"],
  ["iraq", "mena", "iraqi", "Iraq", "Irak", "Irak|d’Irak", "Irak|aus dem Irak"],
  ["saudi-arabia", "mena", "saudi", "Saudi Arabia", "Arabia Saudí", "Arabie saoudite|d’Arabie saoudite", "Saudi-Arabien"],
  ["united-arab-emirates", "mena", "emirati", "United Arab Emirates|from the United Arab Emirates", "Emiratos Árabes Unidos|de los Emiratos Árabes Unidos", "Émirats arabes unis|des Émirats arabes unis", "Vereinigte Arabische Emirate|aus den Vereinigten Arabischen Emiraten"],
  ["yemen", "mena", "yemeni|yemenite", "Yemen", "Yemen", "Yémen|du Yémen", "Jemen|aus dem Jemen"],
  ["egypt", "mena", "egyptian", "Egypt", "Egipto", "Égypte|d’Égypte", "Ägypten"],
  ["morocco", "mena", "moroccan", "Morocco", "Marruecos", "Maroc|du Maroc", "Marokko"],
  ["tunisia", "mena", "tunisian", "Tunisia", "Túnez", "Tunisie", "Tunesien"],
  ["algeria", "mena", "algerian", "Algeria", "Argelia", "Algérie|d’Algérie", "Algerien"],
  ["libya", "mena", "libyan", "Libya", "Libia", "Libye", "Libyen"],
  ["ethiopia", "africa", "ethiopian", "Ethiopia", "Etiopía", "Éthiopie|d’Éthiopie", "Äthiopien"],
  ["eritrea", "africa", "eritrean", "Eritrea", "Eritrea", "Érythrée|d’Érythrée", "Eritrea"],
  ["somalia", "africa", "somali", "Somalia", "Somalia", "Somalie", "Somalia"],
  ["nigeria", "africa", "nigerian", "Nigeria", "Nigeria", "Nigeria|du Nigeria", "Nigeria"],
  ["ghana", "africa", "ghanaian", "Ghana", "Ghana", "Ghana|du Ghana", "Ghana"],
  ["senegal", "africa", "senegalese", "Senegal", "Senegal", "Sénégal|du Sénégal", "Senegal|aus dem Senegal"],
  ["ivory-coast", "africa", "ivorian", "Ivory Coast", "Costa de Marfil", "Côte d’Ivoire", "Elfenbeinküste|von der Elfenbeinküste"],
  ["mali", "africa", "malian", "Mali", "Malí", "Mali|du Mali", "Mali"],
  ["cameroon", "africa", "cameroonian", "Cameroon", "Camerún", "Cameroun|du Cameroun", "Kamerun"],
  ["kenya", "africa", "kenyan", "Kenya", "Kenia", "Kenya|du Kenya", "Kenia"],
  ["tanzania", "africa", "tanzanian|zanzibari", "Tanzania", "Tanzania", "Tanzanie", "Tansania"],
  ["uganda", "africa", "ugandan", "Uganda", "Uganda", "Ouganda|d’Ouganda", "Uganda"],
  ["mozambique", "africa", "mozambican", "Mozambique", "Mozambique", "Mozambique|du Mozambique", "Mosambik"],
  ["angola", "africa", "angolan", "Angola", "Angola", "Angola|d’Angola", "Angola"],
  ["madagascar", "africa", "malagasy", "Madagascar", "Madagascar", "Madagascar", "Madagaskar"],
  ["south-africa", "africa", "south african", "South Africa", "Sudáfrica", "Afrique du Sud|d’Afrique du Sud", "Südafrika"],
  ["united-states", "americas", "american|hawaiian|tex mex|cajun|creole", "United States|from the United States", "Estados Unidos", "États-Unis|des États-Unis", "USA|aus den USA"],
  ["canada", "americas", "canadian", "Canada", "Canadá", "Canada|du Canada", "Kanada"],
  ["mexico", "americas", "mexican", "Mexico", "México", "Mexique|du Mexique", "Mexiko"],
  ["cuba", "americas", "cuban", "Cuba", "Cuba", "Cuba", "Kuba"],
  ["jamaica", "americas", "jamaican", "Jamaica", "Jamaica", "Jamaïque", "Jamaika"],
  ["puerto-rico", "americas", "puerto rican", "Puerto Rico", "Puerto Rico", "Porto Rico", "Puerto Rico"],
  ["dominican-republic", "americas", "dominican", "Dominican Republic|from the Dominican Republic", "República Dominicana|de la República Dominicana", "République dominicaine|de République dominicaine", "Dominikanische Republik|aus der Dominikanischen Republik"],
  ["haiti", "americas", "haitian", "Haiti", "Haití", "Haïti|d’Haïti", "Haiti"],
  ["trinidad-and-tobago", "americas", "trinidadian|trinidad", "Trinidad and Tobago", "Trinidad y Tobago", "Trinité-et-Tobago", "Trinidad und Tobago"],
  ["barbados", "americas", "barbadian|bajan", "Barbados", "Barbados", "Barbade|de la Barbade", "Barbados"],
  ["guatemala", "americas", "guatemalan", "Guatemala", "Guatemala", "Guatemala|du Guatemala", "Guatemala"],
  ["el-salvador", "americas", "salvadoran|salvadorean", "El Salvador", "El Salvador", "Salvador|du Salvador", "El Salvador"],
  ["honduras", "americas", "honduran", "Honduras", "Honduras", "Honduras|du Honduras", "Honduras"],
  ["nicaragua", "americas", "nicaraguan", "Nicaragua", "Nicaragua", "Nicaragua|du Nicaragua", "Nicaragua"],
  ["costa-rica", "americas", "costa rican", "Costa Rica", "Costa Rica", "Costa Rica|du Costa Rica", "Costa Rica"],
  ["panama", "americas", "panamanian", "Panama", "Panamá", "Panama|du Panama", "Panama"],
  ["colombia", "americas", "colombian", "Colombia", "Colombia", "Colombie", "Kolumbien"],
  ["venezuela", "americas", "venezuelan", "Venezuela", "Venezuela", "Venezuela|du Venezuela", "Venezuela"],
  ["ecuador", "americas", "ecuadorian", "Ecuador", "Ecuador", "Équateur|d’Équateur", "Ecuador"],
  ["peru", "americas", "peruvian", "Peru", "Perú", "Pérou|du Pérou", "Peru"],
  ["bolivia", "americas", "bolivian", "Bolivia", "Bolivia", "Bolivie", "Bolivien"],
  ["paraguay", "americas", "paraguayan", "Paraguay", "Paraguay", "Paraguay|du Paraguay", "Paraguay"],
  ["brazil", "americas", "brazilian", "Brazil", "Brasil", "Brésil|du Brésil", "Brasilien"],
  ["chile", "americas", "chilean", "Chile", "Chile", "Chili|du Chili", "Chile"],
  ["argentina", "americas", "argentine|argentinian", "Argentina", "Argentina", "Argentine|d’Argentine", "Argentinien"],
  ["uruguay", "americas", "uruguayan", "Uruguay", "Uruguay", "Uruguay|d’Uruguay", "Uruguay"],
  ["australia", "oceania", "australian", "Australia", "Australia", "Australie|d’Australie", "Australien"],
  ["new-zealand", "oceania", "new zealand", "New Zealand", "Nueva Zelanda", "Nouvelle-Zélande", "Neuseeland"],
  ["fiji", "oceania", "fijian", "Fiji", "Fiyi", "Fidji|des Fidji", "Fidschi"],
];

/**
 * Country or region id → the word in "Italian recipes", "Recetas italianas", "Recettes italiennes" and
 * "Italienische Rezepte" (en, es, fr, de), which is how people search. A place without one is called "Recipes from …".
 */
const adjectives: Record<string, [string, string, string, string]> = {
  italy: ["Italian", "italianas", "italiennes", "Italienische"],
  france: ["French", "francesas", "françaises", "Französische"],
  spain: ["Spanish", "españolas", "espagnoles", "Spanische"],
  portugal: ["Portuguese", "portuguesas", "portugaises", "Portugiesische"],
  greece: ["Greek", "griegas", "grecques", "Griechische"],
  "united-kingdom": ["British", "británicas", "britanniques", "Britische"],
  ireland: ["Irish", "irlandesas", "irlandaises", "Irische"],
  germany: ["German", "alemanas", "allemandes", "Deutsche"],
  austria: ["Austrian", "austriacas", "autrichiennes", "Österreichische"],
  switzerland: ["Swiss", "suizas", "suisses", "Schweizer"],
  belgium: ["Belgian", "belgas", "belges", "Belgische"],
  netherlands: ["Dutch", "holandesas", "néerlandaises", "Niederländische"],
  sweden: ["Swedish", "suecas", "suédoises", "Schwedische"],
  norway: ["Norwegian", "noruegas", "norvégiennes", "Norwegische"],
  denmark: ["Danish", "danesas", "danoises", "Dänische"],
  finland: ["Finnish", "finlandesas", "finlandaises", "Finnische"],
  iceland: ["Icelandic", "islandesas", "islandaises", "Isländische"],
  poland: ["Polish", "polacas", "polonaises", "Polnische"],
  czechia: ["Czech", "checas", "tchèques", "Tschechische"],
  hungary: ["Hungarian", "húngaras", "hongroises", "Ungarische"],
  romania: ["Romanian", "rumanas", "roumaines", "Rumänische"],
  bulgaria: ["Bulgarian", "búlgaras", "bulgares", "Bulgarische"],
  croatia: ["Croatian", "croatas", "croates", "Kroatische"],
  serbia: ["Serbian", "serbias", "serbes", "Serbische"],
  ukraine: ["Ukrainian", "ucranianas", "ukrainiennes", "Ukrainische"],
  russia: ["Russian", "rusas", "russes", "Russische"],
  georgia: ["Georgian", "georgianas", "géorgiennes", "Georgische"],
  armenia: ["Armenian", "armenias", "arméniennes", "Armenische"],
  azerbaijan: ["Azerbaijani", "azerbaiyanas", "azerbaïdjanaises", "Aserbaidschanische"],
  slovakia: ["Slovak", "eslovacas", "slovaques", "Slowakische"],
  slovenia: ["Slovenian", "eslovenas", "slovènes", "Slowenische"],
  "bosnia-and-herzegovina": ["Bosnian", "bosnias", "bosniennes", "Bosnische"],
  albania: ["Albanian", "albanesas", "albanaises", "Albanische"],
  "north-macedonia": ["Macedonian", "macedonias", "macédoniennes", "Mazedonische"],
  lithuania: ["Lithuanian", "lituanas", "lituaniennes", "Litauische"],
  latvia: ["Latvian", "letonas", "lettones", "Lettische"],
  estonia: ["Estonian", "estonias", "estoniennes", "Estnische"],
  belarus: ["Belarusian", "bielorrusas", "biélorusses", "Belarussische"],
  moldova: ["Moldovan", "moldavas", "moldaves", "Moldauische"],
  malta: ["Maltese", "maltesas", "maltaises", "Maltesische"],
  cyprus: ["Cypriot", "chipriotas", "chypriotes", "Zyprische"],
  india: ["Indian", "indias", "indiennes", "Indische"],
  pakistan: ["Pakistani", "pakistaníes", "pakistanaises", "Pakistanische"],
  bangladesh: ["Bangladeshi", "bangladesíes", "bangladaises", "Bangladeschische"],
  "sri-lanka": ["Sri Lankan", "esrilanquesas", "srilankaises", "Sri-lankische"],
  nepal: ["Nepalese", "nepalíes", "népalaises", "Nepalesische"],
  china: ["Chinese", "chinas", "chinoises", "Chinesische"],
  taiwan: ["Taiwanese", "taiwanesas", "taïwanaises", "Taiwanische"],
  japan: ["Japanese", "japonesas", "japonaises", "Japanische"],
  "south-korea": ["Korean", "coreanas", "coréennes", "Koreanische"],
  thailand: ["Thai", "tailandesas", "thaïlandaises", "Thailändische"],
  vietnam: ["Vietnamese", "vietnamitas", "vietnamiennes", "Vietnamesische"],
  cambodia: ["Cambodian", "camboyanas", "cambodgiennes", "Kambodschanische"],
  laos: ["Laotian", "laosianas", "laotiennes", "Laotische"],
  myanmar: ["Burmese", "birmanas", "birmanes", "Burmesische"],
  indonesia: ["Indonesian", "indonesias", "indonésiennes", "Indonesische"],
  malaysia: ["Malaysian", "malasias", "malaisiennes", "Malaysische"],
  singapore: ["Singaporean", "singapurenses", "singapouriennes", "Singapurische"],
  philippines: ["Filipino", "filipinas", "philippines", "Philippinische"],
  uzbekistan: ["Uzbek", "uzbekas", "ouzbèkes", "Usbekische"],
  afghanistan: ["Afghan", "afganas", "afghanes", "Afghanische"],
  kazakhstan: ["Kazakh", "kazajas", "kazakhes", "Kasachische"],
  mongolia: ["Mongolian", "mongolas", "mongoles", "Mongolische"],
  turkey: ["Turkish", "turcas", "turques", "Türkische"],
  lebanon: ["Lebanese", "libanesas", "libanaises", "Libanesische"],
  syria: ["Syrian", "sirias", "syriennes", "Syrische"],
  israel: ["Israeli", "israelíes", "israéliennes", "Israelische"],
  palestine: ["Palestinian", "palestinas", "palestiniennes", "Palästinensische"],
  jordan: ["Jordanian", "jordanas", "jordaniennes", "Jordanische"],
  iran: ["Persian", "persas", "iraniennes", "Persische"],
  iraq: ["Iraqi", "iraquíes", "irakiennes", "Irakische"],
  "saudi-arabia": ["Saudi", "saudíes", "saoudiennes", "Saudi-arabische"],
  yemen: ["Yemeni", "yemeníes", "yéménites", "Jemenitische"],
  egypt: ["Egyptian", "egipcias", "égyptiennes", "Ägyptische"],
  morocco: ["Moroccan", "marroquíes", "marocaines", "Marokkanische"],
  tunisia: ["Tunisian", "tunecinas", "tunisiennes", "Tunesische"],
  algeria: ["Algerian", "argelinas", "algériennes", "Algerische"],
  libya: ["Libyan", "libias", "libyennes", "Libysche"],
  ethiopia: ["Ethiopian", "etíopes", "éthiopiennes", "Äthiopische"],
  eritrea: ["Eritrean", "eritreas", "érythréennes", "Eritreische"],
  somalia: ["Somali", "somalíes", "somaliennes", "Somalische"],
  nigeria: ["Nigerian", "nigerianas", "nigérianes", "Nigerianische"],
  ghana: ["Ghanaian", "ghanesas", "ghanéennes", "Ghanaische"],
  senegal: ["Senegalese", "senegalesas", "sénégalaises", "Senegalesische"],
  "ivory-coast": ["Ivorian", "marfileñas", "ivoiriennes", "Ivorische"],
  mali: ["Malian", "malienses", "maliennes", "Malische"],
  cameroon: ["Cameroonian", "camerunesas", "camerounaises", "Kamerunische"],
  kenya: ["Kenyan", "kenianas", "kényanes", "Kenianische"],
  tanzania: ["Tanzanian", "tanzanas", "tanzaniennes", "Tansanische"],
  uganda: ["Ugandan", "ugandesas", "ougandaises", "Ugandische"],
  mozambique: ["Mozambican", "mozambiqueñas", "mozambicaines", "Mosambikanische"],
  angola: ["Angolan", "angoleñas", "angolaises", "Angolanische"],
  madagascar: ["Malagasy", "malgaches", "malgaches", "Madagassische"],
  "south-africa": ["South African", "sudafricanas", "sud-africaines", "Südafrikanische"],
  "united-states": ["American", "americanas", "américaines", "Amerikanische"],
  canada: ["Canadian", "canadienses", "canadiennes", "Kanadische"],
  mexico: ["Mexican", "mexicanas", "mexicaines", "Mexikanische"],
  cuba: ["Cuban", "cubanas", "cubaines", "Kubanische"],
  jamaica: ["Jamaican", "jamaicanas", "jamaïcaines", "Jamaikanische"],
  "puerto-rico": ["Puerto Rican", "puertorriqueñas", "portoricaines", "Puerto-ricanische"],
  "dominican-republic": ["Dominican", "dominicanas", "dominicaines", "Dominikanische"],
  haiti: ["Haitian", "haitianas", "haïtiennes", "Haitianische"],
  guatemala: ["Guatemalan", "guatemaltecas", "guatémaltèques", "Guatemaltekische"],
  "el-salvador": ["Salvadoran", "salvadoreñas", "salvadoriennes", "Salvadorianische"],
  honduras: ["Honduran", "hondureñas", "honduriennes", "Honduranische"],
  nicaragua: ["Nicaraguan", "nicaragüenses", "nicaraguayennes", "Nicaraguanische"],
  "costa-rica": ["Costa Rican", "costarricenses", "costariciennes", "Costa-ricanische"],
  panama: ["Panamanian", "panameñas", "panaméennes", "Panamaische"],
  colombia: ["Colombian", "colombianas", "colombiennes", "Kolumbianische"],
  venezuela: ["Venezuelan", "venezolanas", "vénézuéliennes", "Venezolanische"],
  ecuador: ["Ecuadorian", "ecuatorianas", "équatoriennes", "Ecuadorianische"],
  peru: ["Peruvian", "peruanas", "péruviennes", "Peruanische"],
  bolivia: ["Bolivian", "bolivianas", "boliviennes", "Bolivianische"],
  paraguay: ["Paraguayan", "paraguayas", "paraguayennes", "Paraguayische"],
  brazil: ["Brazilian", "brasileñas", "brésiliennes", "Brasilianische"],
  chile: ["Chilean", "chilenas", "chiliennes", "Chilenische"],
  argentina: ["Argentinian", "argentinas", "argentines", "Argentinische"],
  uruguay: ["Uruguayan", "uruguayas", "uruguayennes", "Uruguayische"],
  australia: ["Australian", "australianas", "australiennes", "Australische"],
  "new-zealand": ["New Zealand", "neozelandesas", "néo-zélandaises", "Neuseeländische"],
  fiji: ["Fijian", "fiyianas", "fidjiennes", "Fidschianische"],
  europe: ["European", "europeas", "européennes", "Europäische"],
  asia: ["Asian", "asiáticas", "asiatiques", "Asiatische"],
  africa: ["African", "africanas", "africaines", "Afrikanische"],
};

/** Heading of a country's or region's page. */
export function placeTitle(place: Place, locale: Locale): string | null {
  const row = adjectives[place.id];
  if (!row) return null;
  const word = row[locales.indexOf(locale)];
  return { en: `${word} recipes`, es: `Recetas ${word}`, fr: `Recettes ${word}`, de: `${word} Rezepte` }[locale];
}

const FROM: Record<Locale, string> = { en: "from", es: "de", fr: "de", de: "aus" };

function names(cells: [string, string, string, string]): Pick<Place, "name" | "from"> {
  const split = (l: Locale, cell: string) => {
    const [name, from] = cell.split("|");
    return { name, from: from ?? `${FROM[l]} ${name}` };
  };
  const [en, es, fr, de] = [split("en", cells[0]), split("es", cells[1]), split("fr", cells[2]), split("de", cells[3])];
  return {
    name: { en: en.name, es: es.name, fr: fr.name, de: de.name },
    from: { en: en.from, es: es.from, fr: fr.from, de: de.from },
  };
}

export const countries: Place[] = rows.map(([id, region, , ...cells]) => ({ id, region, ...names(cells) }));

const countryIds = new Set(countries.map((c) => c.id));
export const isCountry = (id: string): boolean => countryIds.has(id);

export const regionPlaces: Record<Region, Place> = {
  europe: { id: "europe", region: "europe", ...names(["Europe", "Europa", "Europe|d’Europe", "Europa"]) },
  asia: { id: "asia", region: "asia", ...names(["Asia", "Asia", "Asie|d’Asie", "Asien"]) },
  mena: {
    id: "mena",
    region: "mena",
    ...names([
      "Middle East & North Africa|from the Middle East and North Africa",
      "Oriente Medio y norte de África",
      "Moyen-Orient et Maghreb|du Moyen-Orient et du Maghreb",
      "Naher Osten & Nordafrika|aus dem Nahen Osten und Nordafrika",
    ]),
  },
  africa: {
    id: "africa",
    region: "africa",
    ...names([
      "Sub-Saharan Africa",
      "África subsahariana|del África subsahariana",
      "Afrique subsaharienne|d’Afrique subsaharienne",
      "Subsahara-Afrika",
    ]),
  },
  americas: {
    id: "americas",
    region: "americas",
    ...names(["The Americas|from the Americas", "América", "Amériques|des Amériques", "Amerika"]),
  },
  oceania: { id: "oceania", region: "oceania", ...names(["Oceania", "Oceanía", "Océanie|d’Océanie", "Ozeanien"]) },
};

const countryMatchers = rows.map(([id, , words], i) => ({ id, i, re: new RegExp(`\\b(?:${words})\\b`) }));

/** Cuisine words that place a recipe in a region without naming a country. */
const regionMatchers: [Region, RegExp][] = [
  ["mena", /\b(?:middle eastern|north african|levantine|arab|arabic|maghrebi)\b/],
  ["africa", /\b(?:west african|east african|central african|african)\b/],
  ["europe", /\b(?:european|nordic|scandinavian|mediterranean|balkan)\b/],
  ["americas", /\b(?:caribbean|latin american|south american|central american)\b/],
  ["asia", /\b(?:asian)\b/],
  ["oceania", /\b(?:polynesian|pacific)\b/],
];

const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim();

/** Where a dish comes from. When a cuisine names two countries ("Chinese-American"), the first one counts. */
export function placeOf(cuisineEn: string): { country: string | null; region: Region | null } {
  const text = plain(cuisineEn);
  // "Latin American" and the like name a region, not the United States.
  const regional = regionMatchers.find(([, re]) => re.test(text));
  let best: { at: number; i: number } | null = null;
  const forCountries = text.replace(/\b(?:latin|south|central|north) american\b/g, " ");
  for (const m of countryMatchers) {
    const at = forCountries.search(m.re);
    if (at >= 0 && (!best || at < best.at)) best = { at, i: m.i };
  }
  if (best) return { country: countries[best.i].id, region: countries[best.i].region };
  return { country: null, region: regional ? regional[0] : null };
}
