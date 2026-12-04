import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText, ProgressBar } from "@/components";
import { formatRupiah } from "@/lib/money";
import { colors, layout } from "@/theme";

import { goalImages } from "./goal-images";
import { goalProgress, type SavingGoal } from "./goals";

type Props = { goal: SavingGoal; saved: number; onPress: () => void };

/** The goal's picture as a rounded square (docs/specs/smart-saving.md, "Goal Pictures"). */
export function GoalThumb({ icon, size = 52 }: { icon: SavingGoal["icon"]; size?: number }) {
  return (
    <Image
      source={goalImages[icon]}
      contentFit="cover"
      accessible={false}
      style={[styles.thumb, { width: size, height: size, borderRadius: Math.round(size * 0.27) }]}
    />
  );
}

export function ReachedBadge() {
  return (
    <View style={styles.badge} testID="reached-badge">
      <AppText variant="label">Tercapai</AppText>
    </View>
  );
}

export function GoalRow({ goal, saved, onPress }: Props) {
  const p = goalProgress(goal.target, saved);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${goal.name}, ${p.percent} persen, ${formatRupiah(saved)} dari ${formatRupiah(goal.target)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <GoalThumb icon={goal.icon} />
      <View style={styles.grow}>
        <View style={styles.titleRow}>
          <AppText numberOfLines={1} style={[styles.grow, styles.name]}>
            {goal.name}
          </AppText>
          {p.reached ? (
            <ReachedBadge />
          ) : (
            <AppText variant="label" color={colors.primary}>
              {p.percent}%
            </AppText>
          )}
        </View>
        <AppText variant="caption">
          {formatRupiah(saved)} dari {formatRupiah(goal.target)}
        </AppText>
        <View style={{ marginTop: 6 }}>
          <ProgressBar value={p.share} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8, minHeight: layout.touchTarget },
  thumb: { backgroundColor: colors.accent },
  grow: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { fontFamily: "PlusJakartaSans_600SemiBold" },
  badge: { backgroundColor: colors.highlight, borderRadius: layout.pill, paddingHorizontal: 10, paddingVertical: 2 },
});
