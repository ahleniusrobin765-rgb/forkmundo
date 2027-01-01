/** Texts for the form where a visitor shows what they have cooked. Loaded together with the form. */
import type { Locale } from "./i18n";

type FormDict = {
  title: string;
  photo: string;
  photoHint: string;
  change: string;
  remove: string;
  stars: string;
  /** Names of the five stars for screen readers, and what each one says. */
  starNames: string[];
  starWords: string[];
  minutes: string;
  minutesHint: string;
  measured: string;
  comment: string;
  commentHint: string;
  optional: string;
  name: string;
  consent: string;
  send: string;
  sending: string;
  errors: { stars: string; name: string; minutes: string; photo: string; limit: string; failed: string };
  thanks: (name: string) => string;
  thanksText: string;
  edit: string;
  takeBack: string;
  sure: string;
  done: string;
  close: string;
};

const dicts: Record<Locale, FormDict> = {
  en: {
    title: "How did it turn out?",
    photo: "Add a photo",
    photoHint: "Just the food, please, no people",
    change: "Change photo",
    remove: "Remove photo",
    stars: "Your stars",
    starNames: ["1 star", "2 stars", "3 stars", "4 stars", "5 stars"],
    starWords: ["Not for us", "It was okay", "Good", "Really good", "We will make it again!"],
    minutes: "How long did it take?",
    minutesHint: "From start to table, all together.",
    measured: "Measured in cook mode. Change it if it is wrong.",
    comment: "A tip for the next cook",
    commentHint: "I used half the chilli and it was still hot.",
    optional: "optional",
    name: "Your first name",
    consent: "Your photo, first name and words will be shown to everyone on this page. You can take them back at any time.",
    send: "Send",
    sending: "Sending…",
    errors: {
      stars: "Choose your stars first.",
      name: "Write your first name on the photo.",
      minutes: "Write the time in minutes, or leave it empty.",
      photo: "That photo did not work. Try another one.",
      limit: "That is enough for today. Try again tomorrow.",
      failed: "It was not sent. Try again in a moment.",
    },
    thanks: (name) => `Thank you, ${name}!`,
    thanksText: "We look at everything before it goes up, so it may take a little while before you see it here.",
    edit: "Change it",
    takeBack: "Take it back",
    sure: "Yes, delete it",
    done: "Done",
    close: "Close",
  },
  es: {
    title: "¿Cómo te quedó?",
    photo: "Añade una foto",
    photoHint: "Solo la comida, sin personas",
    change: "Cambiar la foto",
    remove: "Quitar la foto",
    stars: "Tus estrellas",
    starNames: ["1 estrella", "2 estrellas", "3 estrellas", "4 estrellas", "5 estrellas"],
    starWords: ["No es para nosotros", "Regular", "Bueno", "Muy bueno", "¡Lo repetiremos!"],
    minutes: "¿Cuánto tardaste?",
    minutesHint: "De principio a fin, todo incluido.",
    measured: "Medido en el modo cocina. Cámbialo si no es correcto.",
    comment: "Un consejo para quien lo cocine después",
    commentHint: "Puse la mitad de chile y aun así picaba.",
    optional: "opcional",
    name: "Tu nombre",
    consent: "Tu foto, tu nombre y tu texto se mostrarán a todo el mundo en esta página. Puedes retirarlos cuando quieras.",
    send: "Enviar",
    sending: "Enviando…",
    errors: {
      stars: "Elige primero tus estrellas.",
      name: "Escribe tu nombre en la foto.",
      minutes: "Escribe el tiempo en minutos o déjalo vacío.",
      photo: "Esa foto no ha funcionado. Prueba con otra.",
      limit: "Por hoy es suficiente. Vuelve a intentarlo mañana.",
      failed: "No se ha enviado. Inténtalo de nuevo en un momento.",
    },
    thanks: (name) => `¡Gracias, ${name}!`,
    thanksText: "Lo miramos todo antes de publicarlo, así que puede tardar un poco en aparecer aquí.",
    edit: "Cambiarlo",
    takeBack: "Retirarlo",
    sure: "Sí, borrarlo",
    done: "Listo",
    close: "Cerrar",
  },
  fr: {
    title: "Alors, c’était comment ?",
    photo: "Ajoutez une photo",
    photoHint: "Seulement le plat, sans personne",
    change: "Changer la photo",
    remove: "Retirer la photo",
    stars: "Vos étoiles",
    starNames: ["1 étoile", "2 étoiles", "3 étoiles", "4 étoiles", "5 étoiles"],
    starWords: ["Pas pour nous", "Moyen", "Bon", "Très bon", "On le refera !"],
    minutes: "Combien de temps a-t-il fallu ?",
    minutesHint: "Du début jusqu’à table, tout compris.",
    measured: "Mesuré en mode cuisine. Corrigez si besoin.",
    comment: "Un conseil pour les suivants",
    commentHint: "J’ai mis moitié moins de piment et c’était encore relevé.",
    optional: "facultatif",
    name: "Votre prénom",
    consent: "Votre photo, votre prénom et votre texte seront visibles par tous sur cette page. Vous pouvez les retirer à tout moment.",
    send: "Envoyer",
    sending: "Envoi…",
    errors: {
      stars: "Choisissez d’abord vos étoiles.",
      name: "Écrivez votre prénom sur la photo.",
      minutes: "Écrivez le temps en minutes ou laissez vide.",
      photo: "Cette photo n’a pas fonctionné. Essayez-en une autre.",
      limit: "C’est assez pour aujourd’hui. Réessayez demain.",
      failed: "L’envoi a échoué. Réessayez dans un instant.",
    },
    thanks: (name) => `Merci, ${name} !`,
    thanksText: "Nous regardons tout avant de publier. Cela peut donc prendre un peu de temps avant de paraître ici.",
    edit: "Modifier",
    takeBack: "Retirer",
    sure: "Oui, supprimer",
    done: "Terminé",
    close: "Fermer",
  },
  de: {
    title: "Wie ist es geworden?",
    photo: "Foto hinzufügen",
    photoHint: "Bitte nur das Essen, keine Personen",
    change: "Foto ändern",
    remove: "Foto entfernen",
    stars: "Deine Sterne",
    starNames: ["1 Stern", "2 Sterne", "3 Sterne", "4 Sterne", "5 Sterne"],
    starWords: ["Nichts für uns", "Ging so", "Gut", "Richtig gut", "Gibt es wieder!"],
    minutes: "Wie lange hat es gedauert?",
    minutesHint: "Vom Anfang bis auf den Tisch, alles zusammen.",
    measured: "Im Kochmodus gemessen. Ändere es, wenn es nicht stimmt.",
    comment: "Ein Tipp für die Nächsten",
    commentHint: "Ich habe nur die halbe Chili genommen, und es war trotzdem scharf.",
    optional: "freiwillig",
    name: "Dein Vorname",
    consent: "Dein Foto, dein Vorname und dein Text sind auf dieser Seite für alle zu sehen. Du kannst sie jederzeit zurücknehmen.",
    send: "Abschicken",
    sending: "Wird geschickt…",
    errors: {
      stars: "Wähle zuerst deine Sterne.",
      name: "Schreib deinen Vornamen auf das Foto.",
      minutes: "Schreib die Zeit in Minuten oder lass das Feld leer.",
      photo: "Das Foto hat nicht funktioniert. Versuch ein anderes.",
      limit: "Das reicht für heute. Versuch es morgen wieder.",
      failed: "Das hat nicht geklappt. Versuch es gleich noch einmal.",
    },
    thanks: (name) => `Danke, ${name}!`,
    thanksText: "Wir schauen uns alles an, bevor es erscheint. Es kann also etwas dauern, bis du es hier siehst.",
    edit: "Ändern",
    takeBack: "Zurücknehmen",
    sure: "Ja, löschen",
    done: "Fertig",
    close: "Schließen",
  },
};

export const cookedFormDict = (locale: Locale): FormDict => dicts[locale];
