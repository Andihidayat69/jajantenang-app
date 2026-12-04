// The education bank and question bank, bundled with the app (no network; decision 0002).
// Spec: docs/specs/daily-habit-mission.md and docs/specs/education-library.md.

import illustrationsJson from "./content/illustrations.json";
import sourcesJson from "./content/sources.json";
import anggaran from "./content/topics/anggaran.json";
import arusKas from "./content/topics/arus-kas.json";
import danaDarurat from "./content/topics/dana-darurat.json";
import diskon from "./content/topics/diskon.json";
import inflasi from "./content/topics/inflasi.json";
import investasi2l from "./content/topics/investasi-2l.json";
import kebutuhanKeinginan from "./content/topics/kebutuhan-keinginan.json";
import lps from "./content/topics/lps.json";
import menabungTarget from "./content/topics/menabung-target.json";
import mencatat from "./content/topics/mencatat.json";
import paylater from "./content/topics/paylater.json";
import pinjol from "./content/topics/pinjol.json";
import tahanDulu from "./content/topics/tahan-dulu.json";
import type { Illustration, Question, Source, Topic } from "./types";

export type * from "./types";

/** Every topic. Free levels first in level order, then premium modules in library order. */
export const topics: readonly Topic[] = [
  arusKas,
  kebutuhanKeinginan,
  mencatat,
  anggaran,
  tahanDulu,
  diskon,
  menabungTarget,
  paylater,
  danaDarurat,
  pinjol,
  investasi2l,
  inflasi,
  lps,
] as Topic[];

/** Free topics that make up the daily-mission levels, ordered by level. */
export const levels: readonly Topic[] = topics.filter((t) => t.tier === "free");

/** Premium topics shown in the Belajar library. */
export const premiumModules: readonly Topic[] = topics.filter((t) => t.tier === "premium");

export const sources: Readonly<Record<string, Source>> = sourcesJson;
export const illustrations: Readonly<Record<string, Illustration>> = illustrationsJson;

export function topicById(id: string): Topic | undefined {
  return topics.find((t) => t.id === id);
}

export function questionsForLesson(lessonId: string): Question[] {
  return topics.flatMap((t) => t.questions).filter((q) => q.lessonId === lessonId);
}
