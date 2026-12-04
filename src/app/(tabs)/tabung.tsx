import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText, Button, Card, Hero, Mascot, MoneyText, Pad } from "@/components";
import { FREE_ACTIVE_GOAL_LIMIT } from "@/features/premium/premium";
import { GoalHeroCard } from "@/features/saving/GoalHeroCard";
import { GoalLimitSheet } from "@/features/saving/GoalLimitSheet";
import { GoalRow } from "@/features/saving/GoalRow";
import { activeGoalCount, canCreateGoal, mainGoal, savedByGoal, sortGoals, totalSaved } from "@/features/saving/goals";
import { usePremium } from "@/state/premium-context";
import { useSavings } from "@/state/savings-context";
import { colors, layout } from "@/theme";

export default function Tabung() {
  const { goals, deposits } = useSavings();
  const { isPremium } = usePremium();
  const insets = useSafeAreaInsets();
  const [limitOpen, setLimitOpen] = useState(false);

  const saved = savedByGoal(deposits);
  const ordered = sortGoals(goals, saved);
  const main = mainGoal(goals, saved);
  const others = ordered.filter((g) => g.id !== main?.id);
  const hasGoals = goals.length > 0;
  const active = activeGoalCount(goals, saved);
  const canCreate = canCreateGoal(goals, saved, isPremium, FREE_ACTIVE_GOAL_LIMIT);

  const openGoal = (id: string) => router.push({ pathname: "/tujuan/[id]", params: { id } });
  const newGoal = () => (canCreate ? router.push("/tujuan/baru") : setLimitOpen(true));

  return (
    <View style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Hero tone="soft" align="start" topInset={insets.top}>
          <View style={styles.heroRow}>
            <View style={styles.grow}>
              <AppText variant="caption">Total tabunganmu</AppText>
              <MoneyText amount={totalSaved(deposits)} />
              <AppText variant="caption">di {goals.length} tujuan</AppText>
            </View>
            <Mascot pose="menabung" height={104} />
          </View>
        </Hero>

        <Pad gap={16}>
          <View style={{ marginTop: 16 }}>
            {hasGoals ? (
              <Button label="Catat setoran" onPress={() => router.push("/setoran/baru")} />
            ) : (
              <Button label="Buat tujuan baru" onPress={newGoal} />
            )}
          </View>

          {main ? (
            <GoalHeroCard
              testID="main-goal-hero"
              name={main.name}
              icon={main.icon}
              saved={saved.get(main.id) ?? 0}
              target={main.target}
              onPress={() => openGoal(main.id)}
            />
          ) : null}

          {hasGoals && !isPremium ? <QuotaRow active={active} limit={FREE_ACTIVE_GOAL_LIMIT} /> : null}

          {hasGoals ? (
            <Card>
              <AppText variant="title">{main ? "Tujuan lain" : "Tujuanmu"}</AppText>
              {others.length === 0 ? <AppText variant="caption">Belum ada tujuan lain.</AppText> : null}
              {others.map((g) => (
                <GoalRow key={g.id} goal={g} saved={saved.get(g.id) ?? 0} onPress={() => openGoal(g.id)} />
              ))}
              {!canCreate ? <LockedGoalRow nextNumber={FREE_ACTIVE_GOAL_LIMIT + 1} onPress={newGoal} /> : null}
              <Button label="Buat tujuan baru" variant="secondary" onPress={newGoal} />
            </Card>
          ) : (
            <View style={styles.empty}>
              <AppText align="center">Belum ada tujuan tabungan. Buat yang pertama, yuk.</AppText>
            </View>
          )}
        </Pad>
      </ScrollView>

      <GoalLimitSheet
        visible={limitOpen}
        onClose={() => setLimitOpen(false)}
        onSeePremium={() => {
          setLimitOpen(false);
          router.push("/premium");
        }}
      />
    </View>
  );
}

/** "Tujuan aktif 2 dari 3" with one bar per free slot (free users only). */
function QuotaRow({ active, limit }: { active: number; limit: number }) {
  const full = active >= limit;
  return (
    <View style={styles.quota} testID="goal-quota" accessible accessibilityLabel={`Tujuan aktif ${active} dari ${limit}`}>
      <View style={styles.grow}>
        <AppText variant="label">
          Tujuan aktif {Math.min(active, limit)} dari {limit}
        </AppText>
        <AppText variant="caption">{full ? "Slot gratis penuh" : `Sisa ${limit - active} slot gratis`}</AppText>
      </View>
      <View style={styles.slots}>
        {Array.from({ length: limit }, (_, i) => (
          <View key={i} style={[styles.slot, i < active && styles.slotOn]} />
        ))}
      </View>
    </View>
  );
}

function LockedGoalRow({ nextNumber, onPress }: { nextNumber: number; onPress: () => void }) {
  return (
    <Pressable
      testID="locked-goal-row"
      accessibilityRole="button"
      accessibilityLabel={`Tujuan ke-${nextNumber} dan seterusnya, khusus Premium`}
      onPress={onPress}
      style={({ pressed }) => [styles.locked, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.crown}>
        <MaterialCommunityIcons name="crown-outline" size={26} color={colors.text} />
      </View>
      <View style={styles.grow}>
        <AppText variant="label">Tujuan ke-{nextNumber} dan seterusnya</AppText>
        <AppText variant="caption">Punya banyak impian? Buka tanpa batas.</AppText>
      </View>
      <View style={styles.premiumBadge}>
        <AppText variant="label">Premium</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg2 },
  content: { paddingBottom: 24 },
  heroRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  grow: { flex: 1 },
  empty: { alignItems: "center", paddingVertical: 24 },
  quota: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.card,
    borderRadius: layout.radius,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  slots: { flexDirection: "row", gap: 4 },
  slot: { width: 18, height: 8, borderRadius: 4, backgroundColor: colors.bg1 },
  slotOn: { backgroundColor: colors.primary },
  locked: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 72,
    padding: 12,
    borderRadius: layout.radius,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.highlight,
    backgroundColor: colors.bg2,
  },
  crown: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.highlight,
    alignItems: "center",
    justifyContent: "center",
  },
  premiumBadge: { backgroundColor: colors.highlight, borderRadius: layout.pill, paddingHorizontal: 10, paddingVertical: 2 },
});
