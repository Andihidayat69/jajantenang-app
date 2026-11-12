import { router } from "expo-router";

import { useToast } from "@/components";
import { EntryForm } from "@/features/expenses/EntryForm";
import { summarizeMonth } from "@/features/expenses/summary";
import { savedMessage } from "@/features/expenses/toast-message";
import { monthOf } from "@/lib/dates";
import { useEntries } from "@/state/entries-context";
import { useProfile } from "@/state/profile-context";
import { useToday } from "@/state/use-today";

export default function NewEntry() {
  const today = useToday();
  const { entries, addEntry } = useEntries();
  const { profile } = useProfile();
  const toast = useToast();

  return (
    <EntryForm
      title="Catat"
      today={today}
      onBack={() => router.back()}
      onSave={async (input) => {
        const saved = await addEntry(input);
        const jajanSpent = summarizeMonth([...entries, saved], monthOf(today)).jajanSpent;
        toast(savedMessage(input, (profile?.jajanBudget ?? 0) - jajanSpent));
        router.back();
      }}
    />
  );
}
