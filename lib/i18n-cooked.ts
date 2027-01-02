/** Texts for "From real kitchens" on the recipe page (components/cooked). The form has its own file, loaded with it. */
import type { Locale } from "./i18n";

type CookedDict = {
  title: string;
  /** Before anyone has sent a photo. */
  empty: { title: string; text: string };
  button: string;
  /** On the same button once the visitor has sent theirs. */
  change: string;
  /** "from 12 kitchens", after the stars. */
  from: (n: number) => string;
  /** Read out instead of the drawn stars. */
  outOf: (stars: string) => string;
  /** How long it took visitors, next to what the recipe says. */
  time: (real: string, recipe: string) => string;
  timeSame: (real: string) => string;
};

const dicts: Record<Locale, CookedDict> = {
  en: {
    title: "From real kitchens",
    empty: { title: "Did you cook it?", text: "Show how it turned out and how long it really took." },
    button: "I cooked it",
    change: "Change yours",
    from: (n) => `from ${n} ${n === 1 ? "kitchen" : "kitchens"}`,
    outOf: (s) => `${s} out of 5 stars`,
    time: (real, recipe) => `Real time: about ${real} (the recipe says ${recipe})`,
    timeSame: (real) => `Real time: about ${real}, just as the recipe says`,
  },
  es: {
    title: "De cocinas de verdad",
    empty: { title: "¿Lo has cocinado?", text: "Enseña cómo te quedó y cuánto tardaste de verdad." },
    button: "Lo he cocinado",
    change: "Cambiar lo mío",
    from: (n) => `de ${n} ${n === 1 ? "cocina" : "cocinas"}`,
    outOf: (s) => `${s} de 5 estrellas`,
    time: (real, recipe) => `Tiempo real: alrededor de ${real} (la receta dice ${recipe})`,
    timeSame: (real) => `Tiempo real: alrededor de ${real}, como dice la receta`,
  },
  fr: {
    title: "Dans de vraies cuisines",
    empty: { title: "Vous l’avez cuisiné ?", text: "Montrez le résultat et dites combien de temps il a vraiment fallu." },
    button: "Je l’ai cuisiné",
    change: "Modifier le mien",
    from: (n) => `dans ${n} ${n === 1 ? "cuisine" : "cuisines"}`,
    outOf: (s) => `${s} étoiles sur 5`,
    time: (real, recipe) => `Temps réel : environ ${real} (la recette dit ${recipe})`,
    timeSame: (real) => `Temps réel : environ ${real}, comme le dit la recette`,
  },
  de: {
    title: "Aus echten Küchen",
    empty: { title: "Hast du es gekocht?", text: "Zeig, wie es geworden ist und wie lange es wirklich gedauert hat." },
    button: "Ich habe es gekocht",
    change: "Meins ändern",
    from: (n) => `aus ${n} ${n === 1 ? "Küche" : "Küchen"}`,
    outOf: (s) => `${s} von 5 Sternen`,
    time: (real, recipe) => `Echte Zeit: etwa ${real} (im Rezept: ${recipe})`,
    timeSame: (real) => `Echte Zeit: etwa ${real}, genau wie im Rezept`,
  },
};

export const cookedDict = (locale: Locale): CookedDict => dicts[locale];
