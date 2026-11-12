import { describe, expect, test } from "@jest/globals";

import { questions } from "../features/habit-check/questions";
import { scoreHabitCheck } from "../features/habit-check/scoring";

// Answer indexes per question (see questions.ts):
// Q1: 0 hard_to_save, 1 none, 2 not_tracking
// Q2: 0 impulsive,    1 none, 2 impulsive
// Q3: 0 none,         1 hard_to_save, 2 not_tracking

describe("scoreHabitCheck", () => {
  test("no signals → steady", () => {
    expect(scoreHabitCheck([1, 1, 0])).toBe("steady");
  });

  test("single signal wins", () => {
    expect(scoreHabitCheck([1, 0, 0])).toBe("impulsive");
    expect(scoreHabitCheck([0, 1, 0])).toBe("hard_to_save");
    expect(scoreHabitCheck([2, 1, 0])).toBe("not_tracking");
  });

  test("majority wins", () => {
    expect(scoreHabitCheck([0, 1, 1])).toBe("hard_to_save");
    expect(scoreHabitCheck([2, 1, 2])).toBe("not_tracking");
    expect(scoreHabitCheck([2, 0, 2])).toBe("not_tracking");
  });

  test("ties follow impulsive → hard_to_save → not_tracking", () => {
    expect(scoreHabitCheck([0, 0, 0])).toBe("impulsive"); // hard_to_save 1, impulsive 1
    expect(scoreHabitCheck([2, 2, 0])).toBe("impulsive"); // not_tracking 1, impulsive 1
    expect(scoreHabitCheck([0, 1, 2])).toBe("hard_to_save"); // hard_to_save 1, not_tracking 1
    expect(scoreHabitCheck([2, 0, 1])).toBe("impulsive"); // one of each
  });

  test("every combination returns a habit type", () => {
    for (let a = 0; a < 3; a++)
      for (let b = 0; b < 3; b++)
        for (let c = 0; c < 3; c++) expect(typeof scoreHabitCheck([a, b, c])).toBe("string");
  });

  test("rejects incomplete or invalid answers", () => {
    expect(() => scoreHabitCheck([0, 0])).toThrow();
    expect(() => scoreHabitCheck([0, 0, 5])).toThrow();
  });

  test("has three questions with three answers each", () => {
    expect(questions).toHaveLength(3);
    questions.forEach((q) => expect(q.answers).toHaveLength(3));
  });
});
