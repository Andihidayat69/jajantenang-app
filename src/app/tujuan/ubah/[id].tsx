import { Redirect, router, useLocalSearchParams } from "expo-router";

import { useToast } from "@/components";
import { GoalForm } from "@/features/saving/GoalForm";
import { savedByGoal } from "@/features/saving/goals";
import { useSavings } from "@/state/savings-context";

export default function EditGoal() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { goals, deposits, updateGoal } = useSavings();
  const toast = useToast();
  const goal = goals.find((g) => g.id === id);
  if (!goal) return <Redirect href="/tabung" />;

  return (
    <GoalForm
      title="Ubah tujuan"
      submitLabel="Simpan"
      initial={goal}
      saved={savedByGoal(deposits).get(goal.id) ?? 0}
      onBack={() => router.back()}
      onSave={async (input) => {
        await updateGoal(goal.id, input);
        toast("Tujuan diperbarui.");
        router.back();
      }}
    />
  );
}
