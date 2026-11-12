import { useMemo } from "react";

import { summarizeMonth } from "@/features/expenses/summary";
import { jajanStatus } from "@/features/home/jajan-left";
import { monthOf } from "@/lib/dates";

import { useEntries } from "./entries-context";
import { useProfile } from "./profile-context";

/** Jajan budget, spending and status for the month that contains `today`. */
export function useJajan(today: string) {
  const { profile } = useProfile();
  const { entries } = useEntries();
  return useMemo(() => {
    const budget = profile?.jajanBudget ?? 0;
    const summary = summarizeMonth(entries, monthOf(today));
    return { budget, summary, status: jajanStatus(budget, summary.jajanSpent) };
  }, [profile, entries, today]);
}
