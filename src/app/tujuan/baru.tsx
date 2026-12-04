import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";

import { useToast } from "@/components";
import { FREE_ACTIVE_GOAL_LIMIT } from "@/features/premium/premium";
import { GoalForm } from "@/features/saving/GoalForm";
import { GoalLimitSheet } from "@/features/saving/GoalLimitSheet";
import { canCreateGoal, savedByGoal } from "@/features/saving/goals";
import { usePremium } from "@/state/premium-context";
import { useSavings } from "@/state/savings-context";

type Params = { next?: string; goalId?: string; pauseId?: string; amount?: string };

export default function NewGoal() {
  const params = useLocalSearchParams<Params>();
  const { goals, deposits, createGoal } = useSavings();
  const { isPremium } = usePremium();
  const toast = useToast();
  const continueToDeposit = params.next === "setoran";
  // Checked once on open, so creating the goal that fills the last slot does not flash the sheet.
  const [allowed] = useState(() => canCreateGoal(goals, savedByGoal(deposits), isPremium, FREE_ACTIVE_GOAL_LIMIT));

  // Entry points open the sheet themselves; this covers any other way into the form.
  if (!allowed) {
    return (
      <GoalLimitSheet
        visible
        onClose={() => router.back()}
        onSeePremium={() => router.replace("/premium")}
      />
    );
  }

  return (
    <GoalForm
      title="Tujuan baru"
      submitLabel="Buat tujuan"
      intro={continueToDeposit ? "Buat tujuan dulu, yuk." : undefined}
      onBack={() => router.back()}
      onSave={async (input) => {
        const goal = await createGoal(input);
        toast(`Tujuan "${goal.name}" dibuat.`);
        if (continueToDeposit) {
          router.replace({
            pathname: "/setoran/baru",
            params: { goalId: goal.id, ...(params.pauseId ? { pauseId: params.pauseId, amount: params.amount } : {}) },
          });
        } else {
          router.replace({ pathname: "/tujuan/[id]", params: { id: goal.id } });
        }
      }}
    />
  );
}
