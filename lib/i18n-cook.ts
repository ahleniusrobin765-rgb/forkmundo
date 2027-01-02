/** Texts for cook mode (components/CookMode.tsx). Runs in the browser, so kept apart from lib/i18n.ts. */
import type { StepQuestionKind } from "./cook";
import type { Locale } from "./i18n";

export type CookDict = {
  start: string;
  title: string;
  close: string;
  peek: string;
  peekOff: string;
  awake: string;
  awakeOff: string;
  servings: (n: number) => string;
  stepOf: (n: number, total: number) => string;
  timerStart: string;
  timerPause: string;
  timerReset: string;
  timerPlus: string;
  timerMinus: string;
  timerFor: (label: string) => string;
  timesUp: string;
  timesUpStep: (n: number) => string;
  stopAlarm: string;
  done: string;
  back: string;
  finished: string;
  finishedNote: string;
  restart: string;
  /** Opens the form for a photo, stars and the time it took. */
  showIt: string;
  questions: Record<StepQuestionKind, string> & { skip: (n: number) => string; photo: (n: number) => string };
  askStep: (n: number) => string;
  askPlaceholder: string;
  send: string;
  photo: string;
  photoAlt: string;
  you: string;
  thinking: string;
  minimize: string;
  clear: string;
  disclaimer: string;
  logIn: string;
  errors: { limit: string; limitGuest: string; busy: string; failed: string; unavailable: string; network: string; photo: string };
};

const en: CookDict = {
  start: "Start cooking",
  title: "Cook mode",
  close: "Close cook mode",
  peek: "Show ingredients",
  peekOff: "Back to the steps",
  awake: "Screen stays on",
  awakeOff: "Keep the screen on",
  servings: (n) => (n === 1 ? "1 serving" : `${n} servings`),
  stepOf: (n, total) => `Step ${n} of ${total}`,
  timerStart: "Start timer",
  timerPause: "Pause timer",
  timerReset: "Reset timer",
  timerPlus: "Add a minute",
  timerMinus: "Take off a minute",
  timerFor: (label) => `Timer ${label}`,
  timesUp: "Time’s up!",
  timesUpStep: (n) => `Your timer for step ${n} is done.`,
  stopAlarm: "Stop",
  done: "Done",
  back: "Back",
  finished: "All done. Enjoy your meal!",
  finishedNote: "You finished every step.",
  restart: "Start over",
  showIt: "Show how it turned out",
  questions: {
    pieces: "How big should the pieces be?",
    done: "How do I know when it’s done?",
    heat: "How hot should it be?",
    swap: "Can I swap something?",
    skip: (n) => `Can I skip step ${n}?`,
    photo: (n) => `Does this look right for step ${n}?`,
  },
  askStep: (n) => `Ask about step ${n}`,
  askPlaceholder: "Ask about this step…",
  send: "Send",
  photo: "Take a photo",
  photoAlt: "Your photo",
  you: "You",
  thinking: "Thinking…",
  minimize: "Hide the chat",
  clear: "Clear chat",
  disclaimer: "AI can make mistakes. When in doubt about food safety, check the temperature.",
  logIn: "Log in",
  errors: {
    limit: "You’ve used today’s cooking questions. Come back tomorrow for more.",
    limitGuest: "You’ve used your 10 free cooking questions for today. Log in to get 40 a day.",
    busy: "The AI kitchen is very busy right now. Please try again in a minute.",
    failed: "Something went wrong. Please ask again.",
    unavailable: "The cooking chat isn’t available right now.",
    network: "No connection. Check your internet and try again.",
    photo: "That photo couldn’t be read. Try another one.",
  },
};

const es: CookDict = {
  start: "Empezar a cocinar",
  title: "Modo cocina",
  close: "Cerrar el modo cocina",
  peek: "Ver ingredientes",
  peekOff: "Volver a los pasos",
  awake: "La pantalla sigue encendida",
  awakeOff: "Mantener la pantalla encendida",
  servings: (n) => (n === 1 ? "1 ración" : `${n} raciones`),
  stepOf: (n, total) => `Paso ${n} de ${total}`,
  timerStart: "Iniciar temporizador",
  timerPause: "Pausar temporizador",
  timerReset: "Reiniciar temporizador",
  timerPlus: "Añadir un minuto",
  timerMinus: "Quitar un minuto",
  timerFor: (label) => `Temporizador ${label}`,
  timesUp: "¡Se acabó el tiempo!",
  timesUpStep: (n) => `El temporizador del paso ${n} ha terminado.`,
  stopAlarm: "Parar",
  done: "Hecho",
  back: "Atrás",
  finished: "¡Listo! ¡Que aproveche!",
  finishedNote: "Has terminado todos los pasos.",
  restart: "Empezar de nuevo",
  showIt: "Enseña cómo te quedó",
  questions: {
    pieces: "¿De qué tamaño corto los trozos?",
    done: "¿Cómo sé cuándo está listo?",
    heat: "¿A qué temperatura tiene que estar?",
    swap: "¿Puedo cambiar algo?",
    skip: (n) => `¿Puedo saltarme el paso ${n}?`,
    photo: (n) => `¿Va bien para el paso ${n}?`,
  },
  askStep: (n) => `Pregunta sobre el paso ${n}`,
  askPlaceholder: "Pregunta sobre este paso…",
  send: "Enviar",
  photo: "Hacer una foto",
  photoAlt: "Tu foto",
  you: "Tú",
  thinking: "Pensando…",
  minimize: "Ocultar el chat",
  clear: "Borrar el chat",
  disclaimer: "La IA puede equivocarse. Si dudas de la seguridad alimentaria, comprueba la temperatura.",
  logIn: "Inicia sesión",
  errors: {
    limit: "Has usado las preguntas de cocina de hoy. Vuelve mañana para hacer más.",
    limitGuest: "Has usado tus 10 preguntas gratis de hoy. Inicia sesión y tendrás 40 al día.",
    busy: "La cocina de IA está muy ocupada ahora. Inténtalo de nuevo en un minuto.",
    failed: "Algo ha fallado. Vuelve a preguntar.",
    unavailable: "El chat de cocina no está disponible ahora.",
    network: "Sin conexión. Revisa tu internet e inténtalo de nuevo.",
    photo: "No se ha podido leer la foto. Prueba con otra.",
  },
};

const fr: CookDict = {
  start: "Commencer à cuisiner",
  title: "Mode cuisine",
  close: "Fermer le mode cuisine",
  peek: "Voir les ingrédients",
  peekOff: "Revenir aux étapes",
  awake: "L’écran reste allumé",
  awakeOff: "Garder l’écran allumé",
  servings: (n) => (n === 1 ? "1 portion" : `${n} portions`),
  stepOf: (n, total) => `Étape ${n} sur ${total}`,
  timerStart: "Lancer le minuteur",
  timerPause: "Mettre le minuteur en pause",
  timerReset: "Remettre le minuteur à zéro",
  timerPlus: "Ajouter une minute",
  timerMinus: "Enlever une minute",
  timerFor: (label) => `Minuteur ${label}`,
  timesUp: "C’est l’heure !",
  timesUpStep: (n) => `Le minuteur de l’étape ${n} est terminé.`,
  stopAlarm: "Arrêter",
  done: "Fait",
  back: "Retour",
  finished: "C’est prêt. Bon appétit !",
  finishedNote: "Vous avez terminé toutes les étapes.",
  restart: "Recommencer",
  showIt: "Montrez le résultat",
  questions: {
    pieces: "Quelle taille pour les morceaux ?",
    done: "Comment savoir quand c’est prêt ?",
    heat: "À quelle température ?",
    swap: "Puis-je remplacer quelque chose ?",
    skip: (n) => `Puis-je sauter l’étape ${n} ?`,
    photo: (n) => `Est-ce que ça a l’air bon pour l’étape ${n} ?`,
  },
  askStep: (n) => `Question sur l’étape ${n}`,
  askPlaceholder: "Une question sur cette étape…",
  send: "Envoyer",
  photo: "Prendre une photo",
  photoAlt: "Votre photo",
  you: "Vous",
  thinking: "Réflexion…",
  minimize: "Masquer le chat",
  clear: "Effacer le chat",
  disclaimer: "L’IA peut se tromper. En cas de doute sur la sécurité alimentaire, vérifiez la température.",
  logIn: "Se connecter",
  errors: {
    limit: "Vous avez utilisé vos questions du jour. Revenez demain pour en poser d’autres.",
    limitGuest: "Vous avez utilisé vos 10 questions gratuites du jour. Connectez-vous pour en avoir 40 par jour.",
    busy: "La cuisine IA est très occupée en ce moment. Réessayez dans une minute.",
    failed: "Un problème est survenu. Posez la question à nouveau.",
    unavailable: "Le chat cuisine n’est pas disponible pour le moment.",
    network: "Pas de connexion. Vérifiez votre accès à internet et réessayez.",
    photo: "Impossible de lire cette photo. Essayez-en une autre.",
  },
};

const de: CookDict = {
  start: "Jetzt kochen",
  title: "Kochmodus",
  close: "Kochmodus schließen",
  peek: "Zutaten zeigen",
  peekOff: "Zurück zu den Schritten",
  awake: "Bildschirm bleibt an",
  awakeOff: "Bildschirm anlassen",
  servings: (n) => (n === 1 ? "1 Portion" : `${n} Portionen`),
  stepOf: (n, total) => `Schritt ${n} von ${total}`,
  timerStart: "Timer starten",
  timerPause: "Timer anhalten",
  timerReset: "Timer zurücksetzen",
  timerPlus: "Eine Minute mehr",
  timerMinus: "Eine Minute weniger",
  timerFor: (label) => `Timer ${label}`,
  timesUp: "Die Zeit ist um!",
  timesUpStep: (n) => `Dein Timer für Schritt ${n} ist abgelaufen.`,
  stopAlarm: "Stopp",
  done: "Fertig",
  back: "Zurück",
  finished: "Geschafft. Guten Appetit!",
  finishedNote: "Du hast alle Schritte erledigt.",
  restart: "Von vorn",
  showIt: "Zeig, wie es geworden ist",
  questions: {
    pieces: "Wie groß sollen die Stücke sein?",
    done: "Woran erkenne ich, dass es fertig ist?",
    heat: "Wie heiß soll es sein?",
    swap: "Kann ich etwas austauschen?",
    skip: (n) => `Kann ich Schritt ${n} weglassen?`,
    photo: (n) => `Sieht das für Schritt ${n} richtig aus?`,
  },
  askStep: (n) => `Frage zu Schritt ${n}`,
  askPlaceholder: "Frag etwas zu diesem Schritt…",
  send: "Senden",
  photo: "Foto machen",
  photoAlt: "Dein Foto",
  you: "Du",
  thinking: "Denke nach…",
  minimize: "Chat ausblenden",
  clear: "Chat leeren",
  disclaimer: "KI kann sich irren. Prüfe im Zweifel die Kerntemperatur.",
  logIn: "Anmelden",
  errors: {
    limit: "Du hast deine Kochfragen für heute verbraucht. Morgen geht es weiter.",
    limitGuest: "Du hast deine 10 kostenlosen Kochfragen für heute verbraucht. Melde dich an, dann hast du 40 pro Tag.",
    busy: "Die KI-Küche ist gerade sehr beschäftigt. Versuch es in einer Minute noch einmal.",
    failed: "Da ist etwas schiefgelaufen. Frag bitte noch einmal.",
    unavailable: "Der Koch-Chat ist gerade nicht verfügbar.",
    network: "Keine Verbindung. Prüfe dein Internet und versuch es noch einmal.",
    photo: "Das Foto ließ sich nicht lesen. Versuch ein anderes.",
  },
};

const dicts: Record<Locale, CookDict> = { en, es, fr, de };

export function cookDict(locale: Locale): CookDict {
  return dicts[locale];
}
