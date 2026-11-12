import type { HabitSignal } from "./habit-types";

export type Answer = { label: string; signal: HabitSignal | null };
export type Question = { text: string; answers: Answer[] };

// From the v0.1 prototype; see docs/specs/financial-habit-check.md.
export const questions: Question[] = [
  {
    text: "Pas gajian, uangmu biasanya…",
    answers: [
      { label: "Langsung kepakai semua", signal: "hard_to_save" },
      { label: "Sebagian kusisihkan dulu", signal: null },
      { label: "Tahu-tahu habis aja", signal: "not_tracking" },
    ],
  },
  {
    text: "Lihat promo, kamu biasanya…",
    answers: [
      { label: "Langsung checkout", signal: "impulsive" },
      { label: "Masuk keranjang dulu", signal: null },
      { label: "Ikut beli kalau teman beli", signal: "impulsive" },
    ],
  },
  {
    text: "Tahu uangmu ke mana bulan lalu?",
    answers: [
      { label: "Tahu, aku catat", signal: null },
      { label: "Kira-kira tahu", signal: "hard_to_save" },
      { label: "Nggak tahu sama sekali", signal: "not_tracking" },
    ],
  },
];
