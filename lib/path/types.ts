/** The shape of the cooking path's texts. One file per language next to this one. */
export type ChapterId = "eggs" | "knife" | "pasta";

/** A dish on the path: what it trains, and either a question or, for the exam dish, three signs that it worked. */
export type Lesson = {
  /** Short name under the plate. */
  name: string;
  train: string;
  /** Question, three answers with the right one first, and why it is right. */
  ask?: { question: string; answers: [string, string, string]; why: string };
  signs?: [string, string, string];
};

/** A page of its own about the one thing people search for in a chapter. */
export type Guide = {
  /** The h1, and the name of every link to the page. */
  title: string;
  seo: { title: string; description: string };
  /** The whole answer in two or three sentences, first on the page. */
  answer: string;
  stepsTitle: string;
  steps: string[];
  /** The drawing: a heading, a label for each picture and a line for screen readers. */
  art: { title: string; labels: string[]; alt: string };
  sections: { title: string; text: string[] }[];
  /** What goes wrong, and what to do about it. */
  wrong: [string, string][];
};

/** Plain texts for the browser. "{n}", "{total}", "{dish}", "{chapter}" and "{time}" are filled in there. */
export type PathUi = {
  chapter: string;
  exam: string;
  next: string;
  cooked: string;
  perfect: string;
  progress: string;
  weeks: string;
  start: string;
  train: string;
  examText: string;
  signs: string;
  right: string;
  wrong: string;
  open: string;
  have: string;
  how: string;
  nailed: string;
  counts: string;
  gold: string;
  chapterDone: string;
  chapterDoneText: string;
  allDone: string;
  allDoneText: string;
  nextDish: string;
  onward: string;
  close: string;
  ask: string;
  yes: string;
  notYet: string;
  reset: string;
  resetSure: string;
};

export type PathText = {
  /** Name in menus. */
  name: string;
  title: string;
  intro: string;
  seo: { title: string; description: string };
  /** Other words that people search for on the site. */
  words: string;
  how: { title: string; text: string[] };
  guides: string;
  home: { title: string; text: string; cta: string };
  /** On a recipe that is part of the path. */
  partOf: string;
  guide: { wrong: string; practise: string; practiseText: string; path: string; pathText: string; pathCta: string; others: string };
  chapters: Record<ChapterId, { name: string; goal: string; guide: Guide; /** What can go wrong with its dishes. */ bad: [string, string][] }>;
  lessons: Record<string, Lesson>;
  ui: PathUi;
};
