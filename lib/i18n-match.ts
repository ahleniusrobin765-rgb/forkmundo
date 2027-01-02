/** Texts for the dinner match: two people swipe on the same twelve dishes. */
import type { Locale } from "./i18n";

export type MatchDict = {
  /** Name in menus and on cards. */
  name: string;
  title: string;
  intro: string;
  seo: { title: string; description: string };
  wishes: { vegetarian: string; quick: string };
  wishLabel: string;
  shuffle: string;
  tooFew: string;
  yes: string;
  no: string;
  yesTo: (dish: string) => string;
  noTo: (dish: string) => string;
  stampYes: string;
  stampNo: string;
  undo: string;
  progress: (i: number, n: number) => string;
  loading: string;
  expired: string;
  share: { title: (n: number) => string; none: string; text: string; send: string; message: string; copied: string; pass: string };
  hand: { title: string; text: string; start: string };
  second: string;
  match: { title: string; text: string; cook: string; more: string; see: string };
  result: { title: (n: number) => string; text: string; none: string; noneText: string; noneAtAll: string; back: string; message: string; again: string };
  how: { title: string; steps: { title: string; text: string }[] };
  today: { title: string; text: string };
};

const dicts: Record<Locale, MatchDict> = {
  en: {
    name: "Dinner match",
    title: "What should we eat tonight?",
    intro: "Swipe on twelve dishes, then let the one you eat with do the same. What you both want is dinner.",
    seo: {
      title: "What should we eat tonight? Dinner match",
      description:
        "Cannot agree on dinner? Swipe on twelve dishes from around the world, send the link and see what you both want. Free, no app and no login.",
    },
    wishes: { vegetarian: "Vegetarian", quick: "45 minutes or less" },
    wishLabel: "What kind of dishes?",
    shuffle: "Twelve other dishes",
    tooFew: "There are not enough dishes for that yet.",
    yes: "Yes please",
    no: "No thanks",
    yesTo: (dish) => `Yes please: ${dish}`,
    noTo: (dish) => `No thanks: ${dish}`,
    stampYes: "Yum",
    stampNo: "Nope",
    undo: "Undo",
    progress: (i, n) => `Dish ${i} of ${n}`,
    loading: "Setting the table…",
    expired: "These dishes are no longer on the menu. Here are twelve others.",
    share: {
      title: (n) => (n === 1 ? "You said yes to one dish" : `You said yes to ${n} dishes`),
      none: "You said no to everything. Try twelve others?",
      text: "Now it is the other one’s turn. The link opens the same twelve dishes, in their own language.",
      send: "Send the link",
      message: "What should we eat tonight? I have picked my favourites. Your turn:",
      copied: "Link copied",
      pass: "Pass the phone instead",
    },
    hand: { title: "Pass the phone over", text: "Same twelve dishes. No peeking at what you picked!", start: "I am ready" },
    second: "The one you eat with has picked. Your turn!",
    match: { title: "It’s a match!", text: "You both want", cook: "Cook it tonight", more: "Keep swiping", see: "See all matches" },
    result: {
      title: (n) => (n === 1 ? "One match" : `${n} matches`),
      text: "You both said yes.",
      none: "No match this time",
      noneText: "One of you wanted these. Is anyone willing to give in?",
      noneAtAll: "Nobody wanted anything. Hungry for something else?",
      back: "Send the result back",
      message: "We have a dinner match!",
      again: "Start again with twelve new dishes",
    },
    how: {
      title: "Dinner without the discussion",
      steps: [
        { title: "You swipe", text: "Right for yes, left for no. Twelve dishes from twelve countries take less than a minute." },
        { title: "They swipe", text: "Send the link or pass the phone. They see the same dishes, but not what you picked." },
        { title: "You eat", text: "As soon as you both say yes, you have a match, and the recipe is one tap away." },
      ],
    },
    today: { title: "Today’s twelve dishes", text: "A new deck every day. Your answers are in the link you send and nowhere else, so there is nothing to sign up for." },
  },
  es: {
    name: "Match de cena",
    title: "¿Qué cenamos hoy?",
    intro: "Desliza entre doce platos y deja que quien cena contigo haga lo mismo. Lo que os guste a los dos es la cena.",
    seo: {
      title: "¿Qué cenamos hoy? El match de la cena",
      description:
        "¿No os ponéis de acuerdo para cenar? Desliza entre doce platos de todo el mundo, envía el enlace y mirad qué os apetece a los dos. Gratis y sin registro.",
    },
    wishes: { vegetarian: "Vegetariano", quick: "45 minutos o menos" },
    wishLabel: "¿Qué tipo de platos?",
    shuffle: "Otros doce platos",
    tooFew: "Todavía no hay platos suficientes para eso.",
    yes: "Sí, por favor",
    no: "No, gracias",
    yesTo: (dish) => `Sí, por favor: ${dish}`,
    noTo: (dish) => `No, gracias: ${dish}`,
    stampYes: "Ñam",
    stampNo: "No",
    undo: "Deshacer",
    progress: (i, n) => `Plato ${i} de ${n}`,
    loading: "Poniendo la mesa…",
    expired: "Estos platos ya no están en la carta. Aquí tienes otros doce.",
    share: {
      title: (n) => (n === 1 ? "Has dicho que sí a un plato" : `Has dicho que sí a ${n} platos`),
      none: "Has dicho que no a todo. ¿Probamos con otros doce?",
      text: "Ahora le toca a la otra persona. El enlace abre los mismos doce platos en su idioma.",
      send: "Enviar el enlace",
      message: "¿Qué cenamos hoy? Yo ya he elegido mis favoritos. Te toca:",
      copied: "Enlace copiado",
      pass: "Mejor paso el móvil",
    },
    hand: { title: "Pasa el móvil", text: "Los mismos doce platos. ¡Sin mirar lo que has elegido!", start: "¡Vamos!" },
    second: "La otra persona ya ha elegido. ¡Te toca!",
    match: { title: "¡Hay match!", text: "A los dos os apetece", cook: "Cocinarlo esta noche", more: "Seguir deslizando", see: "Ver todos los matches" },
    result: {
      title: (n) => (n === 1 ? "Un match" : `${n} matches`),
      text: "Los dos habéis dicho que sí.",
      none: "Esta vez no hay match",
      noneText: "A uno de los dos le apetecían estos. ¿Alguien cede?",
      noneAtAll: "Nadie quería nada. ¿Probamos otra cosa?",
      back: "Enviar el resultado",
      message: "¡Ya tenemos cena!",
      again: "Empezar de nuevo con otros doce platos",
    },
    how: {
      title: "Cenar sin discutir",
      steps: [
        { title: "Tú deslizas", text: "A la derecha, sí. A la izquierda, no. Doce platos de doce países en menos de un minuto." },
        { title: "La otra persona desliza", text: "Envía el enlace o pasa el móvil. Ve los mismos platos, pero no lo que has elegido." },
        { title: "A cenar", text: "En cuanto los dos decís que sí, hay match, y la receta está a un toque." },
      ],
    },
    today: { title: "Los doce platos de hoy", text: "Cada día hay una baraja nueva. Tus respuestas van en el enlace que envías y en ningún otro sitio, así que no hace falta registrarse." },
  },
  fr: {
    name: "Match du dîner",
    title: "On mange quoi ce soir ?",
    intro: "Faites défiler douze plats, puis laissez la personne avec qui vous dînez faire de même. Ce qui vous plaît à tous les deux, c’est le dîner.",
    seo: {
      title: "On mange quoi ce soir ? Le match du dîner",
      description:
        "Impossible de choisir un dîner à deux ? Faites défiler douze plats du monde entier, envoyez le lien et voyez ce qui vous tente tous les deux. Gratuit, sans compte.",
    },
    wishes: { vegetarian: "Végétarien", quick: "45 minutes ou moins" },
    wishLabel: "Quel genre de plats ?",
    shuffle: "Douze autres plats",
    tooFew: "Il n’y a pas encore assez de plats pour ça.",
    yes: "Oui, avec plaisir",
    no: "Non merci",
    yesTo: (dish) => `Oui, avec plaisir : ${dish}`,
    noTo: (dish) => `Non merci : ${dish}`,
    stampYes: "Miam",
    stampNo: "Non",
    undo: "Annuler",
    progress: (i, n) => `Plat ${i} sur ${n}`,
    loading: "On met la table…",
    expired: "Ces plats ne sont plus au menu. En voici douze autres.",
    share: {
      title: (n) => (n === 1 ? "Vous avez dit oui à un plat" : `Vous avez dit oui à ${n} plats`),
      none: "Vous avez dit non à tout. On essaie douze autres plats ?",
      text: "À l’autre de jouer. Le lien ouvre les mêmes douze plats, dans sa propre langue.",
      send: "Envoyer le lien",
      message: "On mange quoi ce soir ? J’ai choisi mes préférés. À toi :",
      copied: "Lien copié",
      pass: "Plutôt passer le téléphone",
    },
    hand: { title: "Passez le téléphone", text: "Les mêmes douze plats. Interdit de regarder ce que vous avez choisi !", start: "C’est parti" },
    second: "L’autre personne a choisi. À vous !",
    match: { title: "C’est un match !", text: "Vous avez tous les deux envie de", cook: "Le cuisiner ce soir", more: "Continuer", see: "Voir tous les matchs" },
    result: {
      title: (n) => (n === 1 ? "Un match" : `${n} matchs`),
      text: "Vous avez dit oui tous les deux.",
      none: "Pas de match cette fois",
      noneText: "L’un de vous avait envie de ceux-ci. Qui cède ?",
      noneAtAll: "Rien ne vous tentait. Envie d’autre chose ?",
      back: "Renvoyer le résultat",
      message: "On a un match pour le dîner !",
      again: "Recommencer avec douze autres plats",
    },
    how: {
      title: "Le dîner sans la discussion",
      steps: [
        { title: "Vous choisissez", text: "À droite pour oui, à gauche pour non. Douze plats de douze pays en moins d’une minute." },
        { title: "L’autre choisit", text: "Envoyez le lien ou passez le téléphone. Ce sont les mêmes plats, mais vos choix restent cachés." },
        { title: "Vous dînez", text: "Dès que vous dites oui tous les deux, c’est un match, et la recette est juste là." },
      ],
    },
    today: { title: "Les douze plats du jour", text: "De nouvelles cartes chaque jour. Vos réponses sont dans le lien que vous envoyez et nulle part ailleurs : aucun compte n’est nécessaire." },
  },
  de: {
    name: "Dinner-Match",
    title: "Was essen wir heute?",
    intro: "Wische durch zwölf Gerichte und lass die Person, mit der du isst, dasselbe tun. Was ihr beide wollt, gibt es zum Abendessen.",
    seo: {
      title: "Was essen wir heute? Das Dinner-Match",
      description:
        "Ihr könnt euch nicht aufs Essen einigen? Wische durch zwölf Gerichte aus aller Welt, schick den Link und seht, was ihr beide wollt. Kostenlos, ohne Anmeldung.",
    },
    wishes: { vegetarian: "Vegetarisch", quick: "Höchstens 45 Minuten" },
    wishLabel: "Welche Gerichte?",
    shuffle: "Zwölf andere Gerichte",
    tooFew: "Dafür gibt es noch nicht genug Gerichte.",
    yes: "Ja, bitte",
    no: "Nein, danke",
    yesTo: (dish) => `Ja, bitte: ${dish}`,
    noTo: (dish) => `Nein, danke: ${dish}`,
    stampYes: "Lecker",
    stampNo: "Nein",
    undo: "Zurück",
    progress: (i, n) => `Gericht ${i} von ${n}`,
    loading: "Der Tisch wird gedeckt …",
    expired: "Diese Gerichte stehen nicht mehr auf der Karte. Hier sind zwölf andere.",
    share: {
      title: (n) => (n === 1 ? "Du hast zu einem Gericht Ja gesagt" : `Du hast zu ${n} Gerichten Ja gesagt`),
      none: "Du hast zu allem Nein gesagt. Zwölf andere?",
      text: "Jetzt ist die andere Person dran. Der Link öffnet dieselben zwölf Gerichte, in ihrer Sprache.",
      send: "Link schicken",
      message: "Was essen wir heute? Ich habe schon gewählt. Du bist dran:",
      copied: "Link kopiert",
      pass: "Lieber das Handy weitergeben",
    },
    hand: { title: "Gib das Handy weiter", text: "Dieselben zwölf Gerichte. Nicht verraten, was du gewählt hast!", start: "Ich bin bereit" },
    second: "Die andere Person hat schon gewählt. Du bist dran!",
    match: { title: "Es ist ein Match!", text: "Ihr wollt beide", cook: "Heute Abend kochen", more: "Weiter wischen", see: "Alle Matches ansehen" },
    result: {
      title: (n) => (n === 1 ? "Ein Match" : `${n} Matches`),
      text: "Dazu habt ihr beide Ja gesagt.",
      none: "Diesmal kein Match",
      noneText: "Eine Person wollte diese Gerichte. Gibt jemand nach?",
      noneAtAll: "Niemand wollte etwas. Lust auf etwas anderes?",
      back: "Ergebnis zurückschicken",
      message: "Wir haben ein Dinner-Match!",
      again: "Neu anfangen mit zwölf anderen Gerichten",
    },
    how: {
      title: "Abendessen ohne Diskussion",
      steps: [
        { title: "Du wischst", text: "Nach rechts für Ja, nach links für Nein. Zwölf Gerichte aus zwölf Ländern dauern keine Minute." },
        { title: "Die andere Person wischt", text: "Schick den Link oder gib das Handy weiter. Es sind dieselben Gerichte, aber deine Wahl bleibt geheim." },
        { title: "Ihr esst", text: "Sobald ihr beide Ja sagt, habt ihr ein Match, und das Rezept ist nur einen Tipp entfernt." },
      ],
    },
    today: { title: "Die zwölf Gerichte von heute", text: "Jeden Tag gibt es neue Karten. Deine Antworten stecken im Link, den du schickst, und sonst nirgends. Du brauchst also kein Konto." },
  },
};

export const matchDict = (locale: Locale): MatchDict => dicts[locale];
