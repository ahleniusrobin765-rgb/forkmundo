/** Texts on the fridge door: the microphone, the camera and what they find. */
import type { PhotoError } from "./fridge-photo";
import type { Locale } from "./i18n";

export type FridgeDoorDict = {
  /** Beside the two magnets, in two short lines each. */
  say: [string, string];
  show: [string, string];
  /** How many foods the note or the photo has given. */
  found: (n: number) => string;
  /** In the search field, for a whole list: "Tick all 5". */
  tickAll: (n: number) => string;
  note: {
    field: string;
    example: string;
    asking: string;
    listening: string;
    more: string;
    /** What is wrong… */
    silent: string;
    denied: string;
    unable: string;
    /** …and what to do instead: with a keyboard on the screen, and with a real one. */
    dictate: string;
    write: string;
    keyboard: string;
    done: string;
  };
  photo: {
    alt: string;
    looking: string;
    /** While the photo is read. */
    kept: string;
    wrong: string;
    none: string;
    again: string;
    remove: string;
    logIn: string;
    errors: Record<PhotoError, string>;
  };
};

const dicts: Record<Locale, FridgeDoorDict> = {
  en: {
    say: ["Say what", "you have"],
    show: ["Show", "your fridge"],
    found: (n) => (n === 1 ? "1 thing found" : `${n} things found`),
    tickAll: (n) => `Tick all ${n}`,
    note: {
      field: "What you have at home",
      example: "Two onions, some chicken and half a cabbage…",
      asking: "Say yes to the microphone, then just start talking.",
      listening: "Listening…",
      more: "Tap the microphone to say more.",
      silent: "Nothing heard yet.",
      denied: "The microphone is turned off for this page.",
      unable: "This browser can’t listen.",
      dictate: "Use the microphone on your keyboard, or write what you have.",
      write: "Write what you have here.",
      keyboard: "Open the keyboard",
      done: "Done",
    },
    photo: {
      alt: "Your photo",
      looking: "Having a look…",
      kept: "An AI reads the photo. It is not saved.",
      wrong: "Tap one that is wrong.",
      none: "No food found in this photo. Open the door wide and go a little closer.",
      again: "Try again",
      remove: "Take the photo down",
      logIn: "Log in",
      errors: {
        file: "That file couldn’t be opened as a photo. Try another one.",
        limitGuest: "You’ve used your 10 free photos for today. Log in to get 40 a day, or say what you have instead.",
        limit: "You’ve used today’s photos. Say or tick what you have instead.",
        full: "No more photos can be read today. Say or tick what you have instead.",
        busy: "Many photos are being read right now. Please try again in a minute.",
        failed: "Something went wrong. Please try again.",
        unavailable: "Photos can’t be read right now. Say or tick what you have instead.",
        network: "No connection. Check your internet and try again.",
      },
    },
  },
  es: {
    say: ["Di lo que", "tienes"],
    show: ["Enseña", "tu nevera"],
    found: (n) => (n === 1 ? "1 cosa encontrada" : `${n} cosas encontradas`),
    tickAll: (n) => `Marcar las ${n}`,
    note: {
      field: "Lo que tienes en casa",
      example: "Dos cebollas, un poco de pollo y media col…",
      asking: "Permite el micrófono y empieza a hablar.",
      listening: "Escuchando…",
      more: "Toca el micrófono para decir más.",
      silent: "Todavía no se oye nada.",
      denied: "El micrófono está desactivado para esta página.",
      unable: "Este navegador no puede escuchar.",
      dictate: "Usa el micrófono del teclado o escribe lo que tienes.",
      write: "Escribe aquí lo que tienes.",
      keyboard: "Abrir el teclado",
      done: "Listo",
    },
    photo: {
      alt: "Tu foto",
      looking: "Echando un vistazo…",
      kept: "Una IA lee la foto. No se guarda.",
      wrong: "Toca lo que no sea correcto.",
      none: "No se ve comida en esta foto. Abre bien la puerta y acércate un poco.",
      again: "Probar otra vez",
      remove: "Quitar la foto",
      logIn: "Inicia sesión",
      errors: {
        file: "No se ha podido abrir ese archivo como foto. Prueba con otro.",
        limitGuest: "Has usado tus 10 fotos gratis de hoy. Inicia sesión y tendrás 40 al día, o di lo que tienes.",
        limit: "Has usado las fotos de hoy. Di o marca lo que tienes.",
        full: "Hoy ya no se pueden leer más fotos. Di o marca lo que tienes.",
        busy: "Ahora se están leyendo muchas fotos. Inténtalo de nuevo en un minuto.",
        failed: "Algo ha fallado. Inténtalo de nuevo.",
        unavailable: "Ahora no se pueden leer fotos. Di o marca lo que tienes.",
        network: "Sin conexión. Revisa tu internet e inténtalo de nuevo.",
      },
    },
  },
  fr: {
    say: ["Dites ce que", "vous avez"],
    show: ["Montrez", "votre frigo"],
    found: (n) => (n <= 1 ? `${n} aliment trouvé` : `${n} aliments trouvés`),
    tickAll: (n) => `Cocher les ${n}`,
    note: {
      field: "Ce que vous avez à la maison",
      example: "Deux oignons, un peu de poulet et un demi-chou…",
      asking: "Autorisez le micro, puis parlez simplement.",
      listening: "À l’écoute…",
      more: "Touchez le micro pour en dire plus.",
      silent: "Rien entendu pour l’instant.",
      denied: "Le micro est désactivé pour cette page.",
      unable: "Ce navigateur ne sait pas écouter.",
      dictate: "Utilisez le micro de votre clavier ou écrivez ce que vous avez.",
      write: "Écrivez ici ce que vous avez.",
      keyboard: "Ouvrir le clavier",
      done: "Terminé",
    },
    photo: {
      alt: "Votre photo",
      looking: "Un coup d’œil…",
      kept: "Une IA lit la photo. Elle n’est pas enregistrée.",
      wrong: "Touchez ce qui est faux.",
      none: "Aucun aliment trouvé sur cette photo. Ouvrez grand la porte et approchez-vous un peu.",
      again: "Réessayer",
      remove: "Retirer la photo",
      logIn: "Se connecter",
      errors: {
        file: "Ce fichier n’a pas pu être ouvert comme photo. Essayez-en un autre.",
        limitGuest: "Vous avez utilisé vos 10 photos gratuites du jour. Connectez-vous pour en avoir 40 par jour, ou dites ce que vous avez.",
        limit: "Vous avez utilisé les photos du jour. Dites ou cochez ce que vous avez.",
        full: "Plus aucune photo ne peut être lue aujourd’hui. Dites ou cochez ce que vous avez.",
        busy: "Beaucoup de photos sont en cours de lecture. Réessayez dans une minute.",
        failed: "Un problème est survenu. Réessayez.",
        unavailable: "Les photos ne peuvent pas être lues pour le moment. Dites ou cochez ce que vous avez.",
        network: "Pas de connexion. Vérifiez votre réseau et réessayez.",
      },
    },
  },
  de: {
    say: ["Sag, was", "du da hast"],
    show: ["Zeig deinen", "Kühlschrank"],
    found: (n) => (n === 1 ? "1 Zutat gefunden" : `${n} Zutaten gefunden`),
    tickAll: (n) => `Alle ${n} anhaken`,
    note: {
      field: "Was du zu Hause hast",
      example: "Zwei Zwiebeln, etwas Hähnchen und ein halber Kohl…",
      asking: "Erlaube das Mikrofon und sprich einfach los.",
      listening: "Hört zu…",
      more: "Tipp auf das Mikrofon, um mehr zu sagen.",
      silent: "Noch nichts zu hören.",
      denied: "Das Mikrofon ist für diese Seite ausgeschaltet.",
      unable: "Dieser Browser kann nicht zuhören.",
      dictate: "Nutze das Mikrofon deiner Tastatur oder schreib, was du da hast.",
      write: "Schreib hier, was du da hast.",
      keyboard: "Tastatur öffnen",
      done: "Fertig",
    },
    photo: {
      alt: "Dein Foto",
      looking: "Mal sehen…",
      kept: "Eine KI liest das Foto. Es wird nicht gespeichert.",
      wrong: "Tipp an, was nicht stimmt.",
      none: "Auf diesem Foto sind keine Lebensmittel zu sehen. Mach die Tür weit auf und geh etwas näher heran.",
      again: "Noch einmal",
      remove: "Foto abnehmen",
      logIn: "Anmelden",
      errors: {
        file: "Diese Datei ließ sich nicht als Foto öffnen. Nimm eine andere.",
        limitGuest: "Du hast deine 10 kostenlosen Fotos für heute verbraucht. Melde dich an, dann hast du 40 pro Tag, oder sag, was du da hast.",
        limit: "Du hast die Fotos für heute verbraucht. Sag oder hak an, was du da hast.",
        full: "Heute können keine Fotos mehr gelesen werden. Sag oder hak an, was du da hast.",
        busy: "Gerade werden viele Fotos gelesen. Versuch es in einer Minute noch einmal.",
        failed: "Etwas ist schiefgelaufen. Versuch es noch einmal.",
        unavailable: "Fotos können gerade nicht gelesen werden. Sag oder hak an, was du da hast.",
        network: "Keine Verbindung. Prüf dein Internet und versuch es noch einmal.",
      },
    },
  },
};

export const fridgeDoorDict = (locale: Locale): FridgeDoorDict => dicts[locale];
