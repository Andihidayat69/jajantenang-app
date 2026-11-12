import type { HabitSignal, HabitType } from "./habit-types";
import { questions, type Question } from "./questions";

/** Tie-break order when two habits have the same number of signals. */
const tieBreakOrder: HabitSignal[] = ["impulsive", "hard_to_save", "not_tracking"];

/**
 * answers[i] is the index of the chosen answer for question i.
 * The habit with the most signals wins; ties follow tieBreakOrder; no signals → steady.
 */
export function scoreHabitCheck(answers: number[], qs: Question[] = questions): HabitType {
  if (answers.length !== qs.length) {
    throw new Error(`Expected ${qs.length} answers, got ${answers.length}`);
  }
  const counts = new Map<HabitSignal, number>();
  answers.forEach((answerIndex, i) => {
    const answer = qs[i].answers[answerIndex];
    if (!answer) throw new Error(`Question ${i} has no answer ${answerIndex}`);
    if (answer.signal) counts.set(answer.signal, (counts.get(answer.signal) ?? 0) + 1);
  });

  let best: HabitType = "steady";
  let bestCount = 0;
  for (const habit of tieBreakOrder) {
    const count = counts.get(habit) ?? 0;
    if (count > bestCount) {
      best = habit;
      bestCount = count;
    }
  }
  return best;
}
