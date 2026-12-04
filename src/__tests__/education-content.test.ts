import { describe, expect, test } from "@jest/globals";

import { illustrations, levels, premiumModules, sources, topics } from "../features/education";

const POSES = [
  "sapa", "jempol", "semangat", "gembira", "juara", "keren", "berpikir", "kaget",
  "cek-hp", "menabung", "tabungan-aman", "sayang", "fokus", "ngantuk", "sedih",
];

describe("education bank", () => {
  test("free levels are 1..8 in order, premium modules have no level", () => {
    expect(levels.map((t) => t.level)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(premiumModules.length).toBeGreaterThan(0);
    for (const t of premiumModules) expect(t.level).toBeNull();
  });

  test("ids are unique", () => {
    const ids = [
      ...topics.map((t) => t.id),
      ...topics.flatMap((t) => t.lessons.map((l) => l.id)),
      ...topics.flatMap((t) => t.questions.map((q) => q.id)),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("every topic has a summary, sources that exist, and lessons with slides", () => {
    for (const t of topics) {
      expect(t.summary.length).toBeGreaterThanOrEqual(3);
      expect(t.sourceIds.length).toBeGreaterThan(0);
      for (const s of t.sourceIds) expect(sources[s]).toBeDefined();
      expect(t.lessons.map((l) => l.order)).toEqual(t.lessons.map((_, i) => i + 1));
      for (const l of t.lessons) {
        expect(l.slides.length).toBeGreaterThan(0);
        for (const s of l.slides) {
          expect(s.body.trim()).not.toBe("");
          if (s.image?.kind === "mascot") expect(POSES).toContain(s.image.pose);
          if (s.image?.kind === "illustration") expect(illustrations[s.image.id]).toBeDefined();
        }
      }
    }
  });

  test("each free lesson has 3 questions; each premium module has a quiz of 5", () => {
    for (const t of levels) {
      for (const l of t.lessons) {
        expect(t.questions.filter((q) => q.lessonId === l.id)).toHaveLength(3);
      }
    }
    for (const t of premiumModules) {
      expect(t.questions.filter((q) => q.lessonId === undefined)).toHaveLength(5);
    }
  });

  test("every question has distinct options, one valid correct answer, and an explanation", () => {
    for (const t of topics) {
      for (const q of t.questions) {
        expect(q.topicId).toBe(t.id);
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.trim()).not.toBe("");
        if (q.lessonId) expect(t.lessons.some((l) => l.id === q.lessonId)).toBe(true);
      }
    }
  });
});
