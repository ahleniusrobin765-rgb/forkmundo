/** Texts for the dinner party menus (lib/evenings.ts). Server only: the page hands the browser `ui` in its own language. */
import type { Locale } from "./i18n";

/** Plain texts, so that they can be handed over. "{n}", "{time}" and "{people}" are filled in by the page. */
export type EveningUi = {
  plan: string;
  planText: string;
  dinnerAt: string;
  earlier: string;
  later: string;
  guests: string;
  fewer: string;
  more: string;
  you: string;
  itself: string;
  onTable: string;
  dayBefore: string;
  onTheDay: string;
  work: string;
  alone: string;
  free: string;
  courses: [string, string, string];
  served: [string, string, string];
  done: string;
  open: string;
  now: string;
  toNow: string;
  list: string;
  listFor: string;
  haveIt: string;
  home: string;
  homeText: string;
  toList: string;
  add: string;
  added: string;
  send: string;
  sendText: string;
  copied: string;
  print: string;
};

type EveningText = {
  /** "Rome", and "An evening in Rome". */
  city: string;
  title: string;
  /** The country as an adjective, in the form that `kind` needs. */
  from: string;
  intro: string;
  table: string;
  glass: string;
  music: string;
};

export type EveningsDict = {
  /** Name in menus and on cards. */
  name: string;
  title: string;
  intro: string;
  seo: { title: string; description: string };
  /** "Italian dinner party menu" */
  kind: (from: string) => string;
  seoTitle: (from: string) => string;
  seoText: (from: string, dishes: string) => string;
  work: (minutes: number) => string;
  before: (minutes: number) => string;
  nothingBefore: string;
  mood: { title: string; table: string; glass: string; music: string };
  others: string;
  all: string;
  none: string;
  how: { title: string; text: string[] };
  ui: EveningUi;
  evenings: Record<string, EveningText>;
};

const dicts: Record<Locale, EveningsDict> = {
  en: {
    name: "Dinner party menus",
    title: "An evening somewhere else",
    intro: "Nine dinners with three courses from the same country. Each one has a single timeline, counted back from when you want to eat, and a single shopping list.",
    seo: {
      title: "3-course dinner party menus with a timeline",
      description:
        "Dinner party menus from Italy, France, Morocco, Mexico and five more countries: three courses, one timeline that tells you when to do what, and one shopping list.",
    },
    kind: (from) => `${from} dinner party menu`,
    seoTitle: (from) => `${from} dinner party menu with a timeline`,
    seoText: (from, dishes) => `${dishes}. ${from} dinner party menu with one timeline for all three recipes and one shopping list.`,
    work: (n) => `${n} minutes of work on the day`,
    before: (n) => `${n} minutes the day before`,
    nothingBefore: "Nothing to do the day before",
    mood: { title: "Set the mood", table: "On the table", glass: "In the glass", music: "On the speaker" },
    others: "Another evening?",
    all: "All evenings",
    none: "The evenings are not ready yet. Until then, there are plenty of recipes to choose from.",
    how: {
      title: "How the timeline works",
      text: [
        "Three recipes give you three lists of steps, and none of them says which pan to put on first. Here they are put together into one plan, counted back from the moment the first course is on the table. Change the time and every step moves with it.",
        "The plan is made for one cook. You never have to do two things at once, and you can see what simmers, bakes or rests by itself. What tastes better the next day is made the day before.",
        "The shopping list covers all three courses and is worked out for as many as you are. Cakes and pies are always baked whole, so there may be a piece left for tomorrow.",
      ],
    },
    ui: {
      plan: "The evening, step by step",
      planText: "Tap the circle when something is done, and the text to see what the recipe says.",
      dinnerAt: "First course at",
      earlier: "Fifteen minutes earlier",
      later: "Fifteen minutes later",
      guests: "At the table",
      fewer: "One person fewer",
      more: "One person more",
      you: "You cook",
      itself: "Looks after itself",
      onTable: "On the table",
      dayBefore: "The day before",
      onTheDay: "The same day",
      work: "{n} min",
      alone: "then {n} min by itself",
      free: "Nothing to do for {n}",
      courses: ["Starter", "Main course", "Dessert"],
      served: ["The starter is on the table", "The main course is on the table", "Dessert is on the table"],
      done: "Done",
      open: "Open the recipe",
      now: "Now",
      toNow: "To where you are now",
      list: "Shopping list",
      listFor: "All three courses for {people}",
      haveIt: "Tap what you already have, and it is crossed off.",
      home: "Check at home",
      homeText: "Most kitchens have these. Tap what you are out of.",
      toList: "Shopping list",
      add: "Add to my shopping list",
      added: "The evening is on your shopping list",
      send: "Send the menu",
      sendText: "{title}: {dishes}. Dinner is at {time}.",
      copied: "Link copied",
      print: "Print the plan",
    },
    evenings: {
      italy: {
        city: "Rome",
        title: "An evening in Rome",
        from: "Italian",
        intro: "Caponata from Sicily, osso buco from Milan and tiramisu from the north east: three corners of Italy around one table in Rome. Most of it cooks or rests by itself, so you can sit down with your guests.",
        table: "A checked cloth, candles in empty bottles and the pot in the middle of the table.",
        glass: "Campari and soda to begin, or blood orange juice with tonic. A Barbera goes well with the meat.",
        music: "Film music by Nino Rota and Ennio Morricone, low enough to talk over.",
      },
      france: {
        city: "Paris",
        title: "An evening in Paris",
        from: "French",
        intro: "Warm cheese puffs with the first drink, chicken that has simmered in red wine and an apple tart that is turned out at the table. Bistro food that cannot be rushed, with a plan that keeps you calm.",
        table: "A white cloth, small glasses for the wine and the bread straight on the table.",
        glass: "Crémant or sparkling apple juice with the gougères, then the same kind of red wine that went into the pot.",
        music: "An accordion is allowed for the first song. After that, Françoise Hardy.",
      },
      spain: {
        city: "Valencia",
        title: "An evening in Valencia",
        from: "Spanish",
        intro: "Garlic prawns that arrive sizzling, a paella that everyone wants to watch and a burnt cheesecake from the Basque Country. Let your guests stay in the kitchen: half the fun is waiting for the rice to crackle.",
        table: "Put the pan in the middle. In Valencia, many people eat straight from it, each from their own side.",
        glass: "Ice-cold fino sherry with the prawns, or sparkling water with slices of orange. A dry white wine goes with the rice.",
        music: "Flamenco guitar, and Paco de Lucía first of all.",
      },
      greece: {
        city: "Athens",
        title: "An evening in Athens",
        from: "Greek",
        intro: "A big salad to share, a moussaka that rests while you eat it and baklava that has been drinking honey since yesterday. Nearly all the work is done before the doorbell rings.",
        table: "Small plates, bread for the oil and everything in the middle of the table.",
        glass: "Ouzo with ice-cold water, or homemade lemonade. A red Agiorgitiko goes well with the lamb.",
        music: "Rebetiko, the songs of the old harbour quarters, with plenty of bouzouki.",
      },
      morocco: {
        city: "Marrakech",
        title: "An evening in Marrakech",
        from: "Moroccan",
        intro: "Harira to warm up, a chicken tagine with olives and preserved lemon, and an orange cake that is better the day after. Ginger and cinnamon meet your guests at the door.",
        table: "Low light, lots of candles and the tagine in the middle, so that everyone eats from their own side.",
        glass: "Mint tea with the cake, poured from high up so that it foams.",
        music: "Gnawa, with its deep bass lute and iron castanets.",
      },
      mexico: {
        city: "Mérida",
        title: "An evening in Mérida",
        from: "Mexican",
        intro: "Guacamole first, then pork that has spent half the day in the oven with achiote and orange, and a cake soaked in three kinds of milk. The oven does the work while you hang up the paper flags.",
        table: "Strong colours, paper flags above the table and a bowl of limes. Everyone builds their own tacos.",
        glass: "Margaritas, cold beer with lime or agua de jamaica, an iced tea made from hibiscus.",
        music: "Trova from Yucatán: guitars and love songs.",
      },
      brazil: {
        city: "Rio",
        title: "An evening in Rio",
        from: "Brazilian",
        intro: "Cheese breads straight from the oven, fish in coconut milk and a carrot cake under chocolate. The breads are eaten standing up, so your guests keep you company while the pan simmers.",
        table: "Big green leaves on the table, the rice in a bowl and the pan in the middle.",
        glass: "Caipirinha, or the same drink without cachaça: lime, sugar and plenty of ice.",
        music: "Bossa nova. Begin with João Gilberto and Tom Jobim.",
      },
      "united-kingdom": {
        city: "London",
        title: "An evening in London",
        from: "British",
        intro: "Cheese on toast with ale, beef in golden pastry and a pudding that swims in toffee sauce. It looks very grand, but the beef was wrapped the day before and the oven does the rest.",
        table: "Heavy cutlery, cloth napkins and a sharp knife. Carve the Wellington at the table.",
        glass: "English sparkling wine or ginger beer to begin, then a red Bordeaux, which the British call claret.",
        music: "The Kinks, with Waterloo Sunset first.",
      },
      ukraine: {
        city: "Kyiv",
        title: "An evening in Kyiv",
        from: "Ukrainian",
        intro: "Deep red borscht, chicken filled with melting garlic butter and small curd cheese pancakes with jam. You roll and shape the day before, and on the day only the soup and the frying are left.",
        table: "An embroidered cloth if you have one, dark bread and a little salt. That is how guests are welcomed in Ukraine.",
        glass: "Uzvar, a drink of dried apples, pears and plums that you simmer the day before and serve cold.",
        music: "DakhaBrakha from Kyiv, who mix old folk songs with drums and cello.",
      },
    },
  },
  es: {
    name: "Cenas con amigos",
    title: "Una noche en otra ciudad",
    intro: "Nueve cenas de tres platos del mismo país. Cada una tiene un solo horario, contado hacia atrás desde la hora a la que quieres cenar, y una sola lista de la compra.",
    seo: {
      title: "Menús para cenas con amigos, con horario",
      description:
        "Cenas con amigos de Italia, Francia, Marruecos, México y cinco países más: tres platos, un horario que te dice qué hacer y cuándo, y una lista de la compra.",
    },
    kind: (from) => `Cena ${from} de tres platos`,
    seoTitle: (from) => `Cena ${from}: menú de 3 platos con horario`,
    seoText: (from, dishes) => `${dishes}. Cena ${from} completa, con un solo horario para las tres recetas y una sola lista de la compra.`,
    work: (n) => `${n} minutos de trabajo ese día`,
    before: (n) => `${n} minutos el día antes`,
    nothingBefore: "Nada que hacer el día antes",
    mood: { title: "Crea ambiente", table: "En la mesa", glass: "En la copa", music: "En el altavoz" },
    others: "¿Otra noche?",
    all: "Todas las cenas",
    none: "Las cenas todavía no están listas. Mientras tanto, hay muchas recetas para elegir.",
    how: {
      title: "Cómo funciona el horario",
      text: [
        "Con tres recetas tienes tres listas de pasos, y ninguna te dice qué cazuela va primero. Aquí están unidas en un solo plan, contado hacia atrás desde el momento en que el entrante llega a la mesa. Cambia la hora y todos los pasos se mueven.",
        "El plan está pensado para una sola persona en la cocina. Nunca tienes que hacer dos cosas a la vez, y ves qué se cuece, se hornea o reposa solo. Lo que está más rico al día siguiente se prepara el día antes.",
        "La lista de la compra reúne los tres platos y se calcula para tantos como seáis. Las tartas y los hojaldres se hacen siempre enteros, así que puede quedar un trozo para mañana.",
      ],
    },
    ui: {
      plan: "La noche, paso a paso",
      planText: "Toca el círculo cuando algo esté hecho, y el texto para ver lo que dice la receta.",
      dinnerAt: "Entrante a las",
      earlier: "Quince minutos antes",
      later: "Quince minutos después",
      guests: "A la mesa",
      fewer: "Una persona menos",
      more: "Una persona más",
      you: "Cocinas tú",
      itself: "Se hace solo",
      onTable: "En la mesa",
      dayBefore: "El día antes",
      onTheDay: "El mismo día",
      work: "{n} min",
      alone: "luego {n} min solo",
      free: "{n} sin nada que hacer",
      courses: ["Entrante", "Plato principal", "Postre"],
      served: ["El entrante está en la mesa", "El plato principal está en la mesa", "El postre está en la mesa"],
      done: "Hecho",
      open: "Abrir la receta",
      now: "Ahora",
      toNow: "Ir a donde estás ahora",
      list: "Lista de la compra",
      listFor: "Los tres platos para {people}",
      haveIt: "Toca lo que ya tienes y queda tachado.",
      home: "Mira en casa",
      homeText: "Casi todas las cocinas tienen esto. Toca lo que te falte.",
      toList: "Lista de la compra",
      add: "Añadir a mi lista",
      added: "La cena está en tu lista de la compra",
      send: "Enviar el menú",
      sendText: "{title}: {dishes}. Cenamos a las {time}.",
      copied: "Enlace copiado",
      print: "Imprimir el plan",
    },
    evenings: {
      italy: {
        city: "Roma",
        title: "Una noche en Roma",
        from: "italiana",
        intro: "Caponata de Sicilia, ossobuco de Milán y tiramisú del noreste: tres rincones de Italia en una mesa de Roma. Casi todo se cocina o reposa solo, así que puedes sentarte con tus invitados.",
        table: "Un mantel de cuadros, velas en botellas vacías y la cazuela en el centro de la mesa.",
        glass: "Campari con soda para empezar, o zumo de naranja sanguina con tónica. Un Barbera va muy bien con la carne.",
        music: "Música de cine de Nino Rota y Ennio Morricone, bajita para poder charlar.",
      },
      france: {
        city: "París",
        title: "Una noche en París",
        from: "francesa",
        intro: "Bocaditos de queso calientes con la primera copa, pollo cocinado despacio en vino tinto y una tarta de manzana que se desmolda en la mesa. Cocina de bistró sin prisas, con un plan que te da calma.",
        table: "Un mantel blanco, vasos pequeños para el vino y el pan directamente sobre la mesa.",
        glass: "Crémant o zumo de manzana con gas con los gougères, y después el mismo tipo de vino tinto que lleva el guiso.",
        music: "Un acordeón para la primera canción. Después, Françoise Hardy.",
      },
      spain: {
        city: "Valencia",
        title: "Una noche en Valencia",
        from: "española",
        intro: "Gambas que llegan chisporroteando, una paella que todos quieren mirar y una tarta de queso del País Vasco. Deja que tus invitados se queden en la cocina: la mitad de la gracia es esperar a que el arroz cruja.",
        table: "Pon la paella en el centro. En Valencia muchos comen directamente de ella, cada uno desde su lado.",
        glass: "Un fino muy frío con las gambas, o agua con gas y rodajas de naranja. Un blanco seco para el arroz.",
        music: "Guitarra flamenca, y Paco de Lucía el primero.",
      },
      greece: {
        city: "Atenas",
        title: "Una noche en Atenas",
        from: "griega",
        intro: "Una gran ensalada para compartir, una musaka que reposa mientras la coméis y una baklava que lleva desde ayer bebiendo miel. Casi todo está hecho antes de que suene el timbre.",
        table: "Platos pequeños, pan para mojar en el aceite y todo en el centro de la mesa.",
        glass: "Ouzo con agua muy fría o limonada casera. Un tinto Agiorgitiko acompaña bien al cordero.",
        music: "Rebetiko, las canciones de los viejos barrios del puerto, con mucho buzuki.",
      },
      morocco: {
        city: "Marrakech",
        title: "Una noche en Marrakech",
        from: "marroquí",
        intro: "Harira para entrar en calor, un tajín de pollo con aceitunas y limón en conserva y una tarta de naranja que gana al día siguiente. El jengibre y la canela reciben a tus invitados en la puerta.",
        table: "Luz baja, muchas velas y el tajín en el centro, para que cada uno coma desde su lado.",
        glass: "Té de menta con la tarta, servido desde lo alto para que haga espuma.",
        music: "Música gnawa, con su laúd grave y sus castañuelas de hierro.",
      },
      mexico: {
        city: "Mérida",
        title: "Una noche en Mérida",
        from: "mexicana",
        intro: "Primero guacamole, después cerdo que ha pasado medio día en el horno con achiote y naranja, y un pastel empapado en tres leches. El horno trabaja mientras cuelgas el papel picado.",
        table: "Colores vivos, papel picado sobre la mesa y un cuenco de limas. Cada uno se prepara sus tacos.",
        glass: "Margaritas, cerveza fría con lima o agua de jamaica.",
        music: "Trova yucateca: guitarras y canciones de amor.",
      },
      brazil: {
        city: "Río",
        title: "Una noche en Río",
        from: "brasileña",
        intro: "Panes de queso recién salidos del horno, pescado en leche de coco y un bizcocho de zanahoria con chocolate. Los panes se comen de pie, así que tus invitados te hacen compañía mientras se hace el guiso.",
        table: "Grandes hojas verdes sobre la mesa, el arroz en un cuenco y la cazuela en el centro.",
        glass: "Caipiriña, o lo mismo sin cachaza: lima, azúcar y mucho hielo.",
        music: "Bossa nova. Empieza con João Gilberto y Tom Jobim.",
      },
      "united-kingdom": {
        city: "Londres",
        title: "Una noche en Londres",
        from: "británica",
        intro: "Tostadas de queso con cerveza, solomillo en hojaldre dorado y un pudin que nada en salsa de toffee. Parece muy solemne, pero la carne se envolvió el día antes y el horno hace el resto.",
        table: "Cubiertos pesados, servilletas de tela y un buen cuchillo. Corta el Wellington en la mesa.",
        glass: "Espumoso inglés o cerveza de jengibre para empezar, y luego un tinto de Burdeos, que los británicos llaman claret.",
        music: "The Kinks, y Waterloo Sunset la primera.",
      },
      ukraine: {
        city: "Kyiv",
        title: "Una noche en Kyiv",
        from: "ucraniana",
        intro: "Borsch de un rojo intenso, pollo relleno de mantequilla de ajo que se derrite y tortitas de requesón con mermelada. El día antes enrollas y das forma, y el mismo día solo quedan la sopa y la sartén.",
        table: "Un mantel bordado si lo tienes, pan oscuro y un poco de sal. Así se recibe a los invitados en Ucrania.",
        glass: "Uzvar, una bebida de manzanas, peras y ciruelas secas que se cuece el día antes y se sirve fría.",
        music: "DakhaBrakha, de Kyiv, que mezcla canciones populares con tambores y violonchelo.",
      },
    },
  },
  fr: {
    name: "Menus pour recevoir",
    title: "Une soirée ailleurs",
    intro: "Neuf dîners en trois plats, chacun venu d’un seul pays. Chaque menu a un seul plan, calculé à rebours depuis l’heure où vous voulez manger, et une seule liste de courses.",
    seo: {
      title: "Menus pour recevoir : entrée, plat, dessert",
      description:
        "Des menus pour recevoir venus d’Italie, de France, du Maroc, du Mexique et de cinq autres pays : trois plats, un plan heure par heure et une liste de courses.",
    },
    kind: (from) => `Repas ${from} : entrée, plat, dessert`,
    seoTitle: (from) => `Repas ${from} : menu entrée, plat, dessert`,
    seoText: (from, dishes) => `${dishes}. Un repas ${from} complet, avec un seul plan heure par heure pour les trois recettes et une liste de courses.`,
    work: (n) => `${n} minutes de travail le jour même`,
    before: (n) => `${n} minutes la veille`,
    nothingBefore: "Rien à faire la veille",
    mood: { title: "Créez l’ambiance", table: "Sur la table", glass: "Dans les verres", music: "Dans les enceintes" },
    others: "Une autre soirée ?",
    all: "Toutes les soirées",
    none: "Les soirées ne sont pas encore prêtes. En attendant, il y a beaucoup de recettes à découvrir.",
    how: {
      title: "Comment fonctionne le plan",
      text: [
        "Trois recettes, ce sont trois listes d’étapes, et aucune ne dit quelle casserole mettre en premier. Ici, elles sont réunies en un seul plan, calculé à rebours depuis le moment où l’entrée est sur la table. Changez l’heure et toutes les étapes suivent.",
        "Le plan est fait pour une seule personne en cuisine. Vous n’avez jamais deux choses à faire en même temps, et vous voyez ce qui mijote, cuit ou repose tout seul. Ce qui est meilleur le lendemain se prépare la veille.",
        "La liste de courses réunit les trois plats et se calcule selon le nombre de convives. Les gâteaux et les tartes se font toujours entiers, il en restera peut-être une part pour demain.",
      ],
    },
    ui: {
      plan: "La soirée, étape par étape",
      planText: "Touchez le cercle quand c’est fait, et le texte pour lire ce que dit la recette.",
      dinnerAt: "Entrée à",
      earlier: "Un quart d’heure plus tôt",
      later: "Un quart d’heure plus tard",
      guests: "À table",
      fewer: "Une personne de moins",
      more: "Une personne de plus",
      you: "Vous cuisinez",
      itself: "Se fait tout seul",
      onTable: "Sur la table",
      dayBefore: "La veille",
      onTheDay: "Le jour même",
      work: "{n} min",
      alone: "puis {n} min tout seul",
      free: "{n} sans rien à faire",
      courses: ["Entrée", "Plat", "Dessert"],
      served: ["L’entrée est sur la table", "Le plat est sur la table", "Le dessert est sur la table"],
      done: "Fait",
      open: "Ouvrir la recette",
      now: "Maintenant",
      toNow: "Là où vous en êtes",
      list: "Liste de courses",
      listFor: "Les trois plats pour {people}",
      haveIt: "Touchez ce que vous avez déjà pour le rayer.",
      home: "À vérifier chez vous",
      homeText: "Presque toutes les cuisines en ont. Touchez ce qui manque.",
      toList: "Liste de courses",
      add: "Ajouter à ma liste de courses",
      added: "La soirée est sur votre liste de courses",
      send: "Envoyer le menu",
      sendText: "{title} : {dishes}. On mange à {time}.",
      copied: "Lien copié",
      print: "Imprimer le plan",
    },
    evenings: {
      italy: {
        city: "Rome",
        title: "Une soirée à Rome",
        from: "italien",
        intro: "La caponata de Sicile, l’osso buco de Milan et le tiramisu du nord-est : trois coins d’Italie autour d’une table romaine. Presque tout cuit ou repose tout seul, et vous pouvez vous asseoir avec vos invités.",
        table: "Une nappe à carreaux, des bougies dans des bouteilles vides et la cocotte au milieu de la table.",
        glass: "Un Campari soda pour commencer, ou un jus d’orange sanguine au tonic. Un barbera accompagne bien la viande.",
        music: "Les musiques de film de Nino Rota et d’Ennio Morricone, assez bas pour pouvoir discuter.",
      },
      france: {
        city: "Paris",
        title: "Une soirée à Paris",
        from: "français",
        intro: "Des gougères tièdes avec le premier verre, un poulet longuement mijoté au vin rouge et une tarte aux pommes démoulée à table. Une cuisine de bistrot qui prend son temps, avec un plan pour rester serein.",
        table: "Une nappe blanche, de petits verres à vin et le pain posé à même la table.",
        glass: "Un crémant ou un jus de pomme pétillant avec les gougères, puis le même vin rouge que dans la cocotte.",
        music: "Un accordéon pour la première chanson. Ensuite, Françoise Hardy.",
      },
      spain: {
        city: "Valence",
        title: "Une soirée à Valence",
        from: "espagnol",
        intro: "Des crevettes à l’ail qui arrivent en grésillant, une paella que tout le monde veut surveiller et un cheesecake du Pays basque. Laissez vos invités en cuisine : la moitié du plaisir est d’attendre que le riz crépite.",
        table: "Posez la poêle au centre. À Valence, beaucoup mangent directement dedans, chacun de son côté.",
        glass: "Un fino bien glacé avec les crevettes, ou de l’eau pétillante avec des rondelles d’orange. Un blanc sec avec le riz.",
        music: "De la guitare flamenca, Paco de Lucía en tête.",
      },
      greece: {
        city: "Athènes",
        title: "Une soirée à Athènes",
        from: "grec",
        intro: "Une grande salade à partager, une moussaka qui repose pendant que vous la dégustez et un baklava qui boit le miel depuis la veille. Presque tout est prêt avant le premier coup de sonnette.",
        table: "De petites assiettes, du pain pour l’huile et tout au milieu de la table.",
        glass: "De l’ouzo avec de l’eau glacée, ou une citronnade maison. Un rouge Agiorgitiko va bien avec l’agneau.",
        music: "Du rébétiko, les chansons des vieux quartiers du port, avec beaucoup de bouzouki.",
      },
      morocco: {
        city: "Marrakech",
        title: "Une soirée à Marrakech",
        from: "marocain",
        intro: "Une harira pour se réchauffer, un tajine de poulet aux olives et au citron confit, et un gâteau à l’orange encore meilleur le lendemain. Le gingembre et la cannelle accueillent vos invités dès la porte.",
        table: "Une lumière douce, beaucoup de bougies et le tajine au centre, pour que chacun mange de son côté.",
        glass: "Du thé à la menthe avec le gâteau, versé de haut pour qu’il mousse.",
        music: "De la musique gnaoua, avec son luth grave et ses castagnettes de fer.",
      },
      mexico: {
        city: "Mérida",
        title: "Une soirée à Mérida",
        from: "mexicain",
        intro: "Un guacamole d’abord, puis un porc qui a passé la moitié de la journée au four avec de l’achiote et de l’orange, et un gâteau imbibé de trois laits. Le four travaille pendant que vous accrochez les guirlandes de papier.",
        table: "Des couleurs vives, des guirlandes de papier au-dessus de la table et un bol de citrons verts. Chacun garnit ses tacos.",
        glass: "Des margaritas, une bière fraîche au citron vert ou de l’agua de jamaica, une infusion glacée d’hibiscus.",
        music: "La trova du Yucatán : des guitares et des chansons d’amour.",
      },
      brazil: {
        city: "Rio",
        title: "Une soirée à Rio",
        from: "brésilien",
        intro: "Des petits pains au fromage à la sortie du four, du poisson au lait de coco et un gâteau à la carotte nappé de chocolat. Les petits pains se mangent debout, et vos invités vous tiennent compagnie pendant que le plat mijote.",
        table: "De grandes feuilles vertes sur la table, le riz dans un saladier et la cocotte au milieu.",
        glass: "Une caïpirinha, ou la même boisson sans cachaça : citron vert, sucre et beaucoup de glace.",
        music: "De la bossa nova. Commencez par João Gilberto et Tom Jobim.",
      },
      "united-kingdom": {
        city: "Londres",
        title: "Une soirée à Londres",
        from: "britannique",
        intro: "Des toasts au fromage et à la bière, un filet de bœuf en croûte dorée et un pudding qui baigne dans le caramel. C’est très chic, mais le bœuf a été enveloppé la veille et le four fait le reste.",
        table: "De lourds couverts, des serviettes en tissu et un bon couteau. Tranchez le Wellington à table.",
        glass: "Un pétillant anglais ou une bière au gingembre pour commencer, puis un bordeaux rouge, que les Britanniques appellent claret.",
        music: "The Kinks, en commençant par Waterloo Sunset.",
      },
      ukraine: {
        city: "Kyiv",
        title: "Une soirée à Kyiv",
        from: "ukrainien",
        intro: "Un bortsch d’un rouge profond, un poulet farci de beurre à l’ail fondant et de petites galettes au fromage blanc avec de la confiture. La veille, vous roulez et façonnez. Le jour même, il ne reste que la soupe et la poêle.",
        table: "Une nappe brodée si vous en avez une, du pain noir et un peu de sel. C’est ainsi que l’on accueille ses invités en Ukraine.",
        glass: "De l’uzvar, une boisson de pommes, poires et prunes séchées que l’on prépare la veille et que l’on sert froide.",
        music: "DakhaBrakha, de Kyiv, qui mêle chants populaires, tambours et violoncelle.",
      },
    },
  },
  de: {
    name: "3-Gänge-Menüs",
    title: "Ein Abend woanders",
    intro: "Neun Abendessen mit drei Gängen aus demselben Land. Jedes hat einen einzigen Zeitplan, zurückgerechnet von der Uhrzeit, zu der du essen möchtest, und eine einzige Einkaufsliste.",
    seo: {
      title: "3-Gänge-Menüs für Gäste mit Zeitplan",
      description:
        "3-Gänge-Menüs für Gäste aus Italien, Frankreich, Marokko, Mexiko und fünf weiteren Ländern: ein Zeitplan, der dir sagt, was wann dran ist, und eine Einkaufsliste.",
    },
    kind: (from) => `${from} 3-Gänge-Menü`,
    seoTitle: (from) => `${from} 3-Gänge-Menü mit Zeitplan`,
    seoText: (from, dishes) => `${dishes}. ${from} 3-Gänge-Menü mit einem Zeitplan für alle drei Rezepte und einer Einkaufsliste.`,
    work: (n) => `${n} Minuten Arbeit am selben Tag`,
    before: (n) => `${n} Minuten am Vortag`,
    nothingBefore: "Am Vortag ist nichts zu tun",
    mood: { title: "Für die Stimmung", table: "Auf dem Tisch", glass: "Im Glas", music: "Aus der Box" },
    others: "Noch ein Abend?",
    all: "Alle Abende",
    none: "Die Abende sind noch nicht fertig. Bis dahin gibt es viele Rezepte zur Auswahl.",
    how: {
      title: "So funktioniert der Zeitplan",
      text: [
        "Drei Rezepte sind drei Listen mit Schritten, und keine verrät, welcher Topf zuerst auf den Herd kommt. Hier sind sie zu einem einzigen Plan zusammengesetzt, zurückgerechnet von dem Moment, in dem die Vorspeise auf dem Tisch steht. Änderst du die Uhrzeit, wandern alle Schritte mit.",
        "Der Plan ist für eine Person in der Küche gemacht. Du musst nie zwei Dinge gleichzeitig tun und siehst, was von allein schmort, backt oder ruht. Was am nächsten Tag besser schmeckt, wird am Vortag zubereitet.",
        "Die Einkaufsliste umfasst alle drei Gänge und richtet sich danach, wie viele ihr seid. Kuchen und Pasteten werden immer ganz gebacken, vielleicht bleibt also ein Stück für morgen.",
      ],
    },
    ui: {
      plan: "Der Abend, Schritt für Schritt",
      planText: "Tippe auf den Kreis, wenn etwas erledigt ist, und auf den Text, um zu lesen, was im Rezept steht.",
      dinnerAt: "Vorspeise um",
      earlier: "Eine Viertelstunde früher",
      later: "Eine Viertelstunde später",
      guests: "Am Tisch",
      fewer: "Eine Person weniger",
      more: "Eine Person mehr",
      you: "Du kochst",
      itself: "Läuft von allein",
      onTable: "Auf dem Tisch",
      dayBefore: "Am Vortag",
      onTheDay: "Am selben Tag",
      work: "{n} Min.",
      alone: "dann {n} Min. von allein",
      free: "{n} nichts zu tun",
      courses: ["Vorspeise", "Hauptgang", "Dessert"],
      served: ["Die Vorspeise steht auf dem Tisch", "Der Hauptgang steht auf dem Tisch", "Das Dessert steht auf dem Tisch"],
      done: "Erledigt",
      open: "Rezept öffnen",
      now: "Jetzt",
      toNow: "Dorthin, wo du gerade bist",
      list: "Einkaufsliste",
      listFor: "Alle drei Gänge für {people}",
      haveIt: "Tippe auf alles, was du schon hast, dann ist es durchgestrichen.",
      home: "Zu Hause nachsehen",
      homeText: "Das haben die meisten Küchen. Tippe an, was dir fehlt.",
      toList: "Einkaufsliste",
      add: "Auf meine Einkaufsliste",
      added: "Der Abend steht auf deiner Einkaufsliste",
      send: "Menü verschicken",
      sendText: "{title}: {dishes}. Wir essen um {time} Uhr.",
      copied: "Link kopiert",
      print: "Plan drucken",
    },
    evenings: {
      italy: {
        city: "Rom",
        title: "Ein Abend in Rom",
        from: "Italienisches",
        intro: "Caponata aus Sizilien, Osso Buco aus Mailand und Tiramisu aus dem Nordosten: drei Ecken Italiens an einem Tisch in Rom. Fast alles gart oder ruht von allein, sodass du bei deinen Gästen sitzen kannst.",
        table: "Eine karierte Tischdecke, Kerzen in leeren Flaschen und der Topf mitten auf dem Tisch.",
        glass: "Campari Soda zum Anfang oder Blutorangensaft mit Tonic. Zum Fleisch passt ein Barbera.",
        music: "Filmmusik von Nino Rota und Ennio Morricone, so leise, dass man sich unterhalten kann.",
      },
      france: {
        city: "Paris",
        title: "Ein Abend in Paris",
        from: "Französisches",
        intro: "Warme Käsewindbeutel zum ersten Glas, Huhn, das lange in Rotwein geschmort hat, und eine Apfeltarte, die am Tisch gestürzt wird. Bistroküche lässt sich nicht hetzen, und der Plan lässt dich ruhig bleiben.",
        table: "Eine weiße Tischdecke, kleine Gläser für den Wein und das Brot direkt auf dem Tisch.",
        glass: "Crémant oder alkoholfreier Apfelsecco zu den Gougères, danach der gleiche Rotwein wie im Topf.",
        music: "Beim ersten Lied darf es ein Akkordeon sein. Danach Françoise Hardy.",
      },
      spain: {
        city: "Valencia",
        title: "Ein Abend in Valencia",
        from: "Spanisches",
        intro: "Knoblauchgarnelen, die noch brutzeln, eine Paella, der alle zusehen wollen, und ein gebrannter Käsekuchen aus dem Baskenland. Lass deine Gäste in der Küche stehen: Das halbe Vergnügen ist, auf das Knistern im Reis zu warten.",
        table: "Stell die Pfanne in die Mitte. In Valencia essen viele direkt daraus, jeder von seiner Seite.",
        glass: "Eiskalter Fino zu den Garnelen oder Sprudelwasser mit Orangenscheiben. Zum Reis passt ein trockener Weißwein.",
        music: "Flamencogitarre, allen voran Paco de Lucía.",
      },
      greece: {
        city: "Athen",
        title: "Ein Abend in Athen",
        from: "Griechisches",
        intro: "Ein großer Salat zum Teilen, ein Moussaka, das in der Zwischenzeit ruht, und Baklava, die seit gestern Honig trinkt. Fast alles ist fertig, bevor es an der Tür klingelt.",
        table: "Kleine Teller, Brot für das Öl und alles in die Mitte des Tisches.",
        glass: "Ouzo mit eiskaltem Wasser oder selbst gemachte Limonade. Zum Lamm passt ein roter Agiorgitiko.",
        music: "Rembetiko, die Lieder der alten Hafenviertel, mit viel Bouzouki.",
      },
      morocco: {
        city: "Marrakesch",
        title: "Ein Abend in Marrakesch",
        from: "Marokkanisches",
        intro: "Harira zum Aufwärmen, eine Hähnchen-Tajine mit Oliven und Salzzitrone und ein Orangenkuchen, der am nächsten Tag noch besser ist. Ingwer und Zimt begrüßen deine Gäste schon an der Tür.",
        table: "Gedämpftes Licht, viele Kerzen und die Tajine in der Mitte, damit jeder von seiner Seite isst.",
        glass: "Minztee zum Kuchen, aus großer Höhe eingeschenkt, damit er schäumt.",
        music: "Gnawa-Musik mit tiefer Basslaute und eisernen Kastagnetten.",
      },
      mexico: {
        city: "Mérida",
        title: "Ein Abend in Mérida",
        from: "Mexikanisches",
        intro: "Erst Guacamole, dann Schweinefleisch, das den halben Tag mit Achiote und Orange im Ofen war, und ein Kuchen, der drei Sorten Milch aufgesogen hat. Der Ofen arbeitet, während du die Papierfähnchen aufhängst.",
        table: "Kräftige Farben, Papierfähnchen über dem Tisch und eine Schale Limetten. Jeder füllt seine Tacos selbst.",
        glass: "Margaritas, kaltes Bier mit Limette oder Agua de Jamaica, ein Eistee aus Hibiskusblüten.",
        music: "Trova aus Yucatán: Gitarren und Liebeslieder.",
      },
      brazil: {
        city: "Rio",
        title: "Ein Abend in Rio",
        from: "Brasilianisches",
        intro: "Käsebällchen frisch aus dem Ofen, Fisch in Kokosmilch und ein Karottenkuchen unter Schokolade. Die Bällchen isst man im Stehen, so leisten dir deine Gäste Gesellschaft, während es im Topf köchelt.",
        table: "Große grüne Blätter auf dem Tisch, der Reis in einer Schüssel und der Topf in der Mitte.",
        glass: "Caipirinha oder das Gleiche ohne Cachaça: Limette, Zucker und viel Eis.",
        music: "Bossa nova. Fang mit João Gilberto und Tom Jobim an.",
      },
      "united-kingdom": {
        city: "London",
        title: "Ein Abend in London",
        from: "Britisches",
        intro: "Käsetoast mit Ale, Rinderfilet im goldenen Teigmantel und ein Pudding, der in Toffeesauce schwimmt. Es sieht sehr festlich aus, aber das Filet wurde am Vortag eingewickelt und den Rest macht der Ofen.",
        table: "Schweres Besteck, Stoffservietten und ein scharfes Messer. Schneide das Wellington am Tisch auf.",
        glass: "Englischer Schaumwein oder Ginger Beer zum Anfang, dann ein roter Bordeaux, den die Briten Claret nennen.",
        music: "The Kinks, und zwar zuerst Waterloo Sunset.",
      },
      ukraine: {
        city: "Kyjiw",
        title: "Ein Abend in Kyjiw",
        from: "Ukrainisches",
        intro: "Tiefroter Borschtsch, Hähnchen, aus dem Knoblauchbutter fließt, und kleine Quarkpuffer mit Konfitüre. Gerollt und geformt wird am Vortag, am Tag selbst bleiben nur die Suppe und die Pfanne.",
        table: "Eine bestickte Tischdecke, wenn du eine hast, dunkles Brot und etwas Salz. So empfängt man in der Ukraine seine Gäste.",
        glass: "Uswar, ein Getränk aus getrockneten Äpfeln, Birnen und Pflaumen, das du am Vortag kochst und kalt servierst.",
        music: "DakhaBrakha aus Kyjiw, die alte Volkslieder mit Trommeln und Cello mischen.",
      },
    },
  },
};

export const eveningsDict = (locale: Locale): EveningsDict => dicts[locale];
