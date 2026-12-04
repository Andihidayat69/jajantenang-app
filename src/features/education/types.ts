// Types for the education bank (lessons) and question bank.
// Spec: docs/specs/daily-habit-mission.md and docs/specs/education-library.md.
// Content lives in ./content as JSON so it can be reviewed and edited without touching code.

export type Tier = "free" | "premium";

/** Mascot poses from docs/design/design-system.md (assets/mascot). */
export type MascotPose =
  | "sapa"
  | "jempol"
  | "semangat"
  | "gembira"
  | "juara"
  | "keren"
  | "berpikir"
  | "kaget"
  | "cek-hp"
  | "menabung"
  | "tabungan-aman"
  | "sayang"
  | "fokus"
  | "ngantuk"
  | "sedih";

export type SlideImage =
  | { kind: "mascot"; pose: MascotPose }
  /** Simple flat illustration; `id` is a key of content/illustrations.json, `alt` is the screen-reader text. */
  | { kind: "illustration"; id: string; alt: string };

export type Slide = {
  heading?: string;
  body: string;
  image?: SlideImage;
  /** A small worked example shown as a card under the body. */
  example?: { label: string; lines: string[] };
};

export type Lesson = {
  /** `<topicId>-m<order>`, stable: progress is stored against it. */
  id: string;
  order: number;
  title: string;
  readMinutes: number;
  slides: Slide[];
};

export type Question = {
  /** `<topicId>-m<lesson>-q<n>` or `<topicId>-kuis-q<n>`, stable: answers are stored against it. */
  id: string;
  topicId: string;
  /** Set when the question checks one lesson; absent for module quiz questions. */
  lessonId?: string;
  difficulty: 1 | 2 | 3;
  prompt: string;
  /** 3 options in stored order; the app shuffles them for display. */
  options: string[];
  correctIndex: number;
  /** Shown after answering, right or wrong. Kind, never blaming. */
  explanation: string;
};

export type Topic = {
  id: string;
  /** 1–8 for the free daily-mission levels; null for premium library modules. */
  level: number | null;
  tier: Tier;
  title: string;
  tagline: string;
  /** "Rangkuman singkat" shown in Ulas level. */
  summary: string[];
  sourceIds: string[];
  lessons: Lesson[];
  questions: Question[];
};

export type Source = { id: string; title: string; publisher: string; url: string };

export type Illustration = { id: string; description: string };
