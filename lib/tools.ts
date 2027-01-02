/** The four tools as links: on the home page, the explore page, in the footer and in the search suggestions. */
import { sectionPath, type Locale, type SectionKey } from "./i18n";

export const tools = ["fridge", "week", "match", "evenings"] as const satisfies SectionKey[];
export type ToolKey = (typeof tools)[number];

export const isTool = (key: string): key is ToolKey => (tools as readonly string[]).includes(key);

type ToolsDict = {
  title: string;
  /** What the tool does, as a name to click on and one sentence, and other words that people search for. */
  tools: Record<ToolKey, { name: string; text: string; words: string }>;
};

const dicts: Record<Locale, ToolsDict> = {
  en: {
    title: "Can’t decide what to cook?",
    tools: {
      fridge: { name: "What can I cook?", text: "Tick, say or photograph what you have and watch the world light up with dinners.", words: "fridge leftovers ingredients ideas photo camera voice scan" },
      week: { name: "Weekly meal plan", text: "Five dinners from five countries that share their ingredients.", words: "planner week menu shopping" },
      match: { name: "Dinner match", text: "Swipe on twelve dishes together. What you both want is dinner.", words: "couple together decide swipe game" },
      evenings: { name: "Dinner party menus", text: "Three courses from one city, with a timeline that keeps you calm.", words: "three course guests evening" },
    },
  },
  es: {
    title: "¿No sabes qué cocinar?",
    tools: {
      fridge: { name: "¿Qué cocino hoy?", text: "Marca, di o fotografía lo que tienes y mira cómo se ilumina el mundo con cenas.", words: "nevera frigorífico sobras ingredientes ideas foto cámara voz" },
      week: { name: "Menú semanal", text: "Cinco cenas de cinco países que comparten ingredientes.", words: "plan semana compra planificador" },
      match: { name: "Match de cena", text: "Deslizad doce platos entre los dos. Lo que os guste a ambos es la cena.", words: "pareja juntos decidir juego" },
      evenings: { name: "Cenas con amigos", text: "Tres platos de una misma ciudad, con un horario que te da tranquilidad.", words: "tres platos invitados menú noche" },
    },
  },
  fr: {
    title: "Pas d’idée pour le dîner ?",
    tools: {
      fridge: { name: "Que cuisiner ce soir ?", text: "Cochez, dites ou photographiez ce que vous avez et le monde s’illumine.", words: "frigo restes ingrédients idées photo voix" },
      week: { name: "Menu de la semaine", text: "Cinq dîners de cinq pays qui partagent leurs ingrédients.", words: "planning courses batch" },
      match: { name: "Match du dîner", text: "Faites défiler douze plats à deux. Celui qui vous plaît à tous les deux, c’est le dîner.", words: "couple ensemble choisir jeu" },
      evenings: { name: "Menus pour recevoir", text: "Trois plats d’une même ville, avec un planning qui vous garde serein.", words: "trois plats invités amis soirée" },
    },
  },
  de: {
    title: "Keine Idee, was es geben soll?",
    tools: {
      fridge: { name: "Was koche ich heute?", text: "Hak an, sag oder fotografier, was du da hast, und die Welt leuchtet auf.", words: "Kühlschrank Reste Zutaten verwerten Ideen Foto Kamera Sprache" },
      week: { name: "Wochenplan", text: "Fünf Abendessen aus fünf Ländern, die sich die Zutaten teilen.", words: "Essensplan Speiseplan Woche Einkauf" },
      match: { name: "Dinner-Match", text: "Wischt zu zweit durch zwölf Gerichte. Was ihr beide wollt, gibt es.", words: "Paar zusammen entscheiden Spiel" },
      evenings: { name: "3-Gänge-Menüs", text: "Drei Gänge aus einer Stadt, mit einem Zeitplan, der dich ruhig bleiben lässt.", words: "drei Gänge Gäste Abend Menü" },
    },
  },
};

export const toolsDict = (locale: Locale): ToolsDict => dicts[locale];

export const toolLinks = (locale: Locale): { key: ToolKey; href: string; name: string; text: string; words: string }[] =>
  tools.map((key) => ({ key, href: sectionPath(locale, key), ...dicts[locale].tools[key] }));
