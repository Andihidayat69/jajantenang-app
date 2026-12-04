import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components";
import { formatRupiah } from "@/lib/money";
import { colors, fontFamily, shadow } from "@/theme";

import { goalImages } from "./goal-images";
import { goalProgress, type GoalIcon } from "./goals";

type Props = {
  name: string;
  icon: GoalIcon;
  saved: number;
  target: number;
  /** Small pill above the name. Defaults to "Sedang jalan" or "Tercapai". */
  badge?: string;
  onPress?: () => void;
  testID?: string;
};

// The picture covers the right part; a stepped blue fade blends its left edge into the card,
// so the text always sits on solid blue whatever the screen width.
const IMAGE_WIDTH = 64; // percent of the card
const FADE_STEPS = 10;

/**
 * Big blue goal card with the goal's picture (docs/specs/smart-saving.md, "Goal Pictures").
 * Height follows its content, so it grows with the phone's font size instead of clipping.
 */
export function GoalHeroCard({ name, icon, saved, target, badge, onPress, testID }: Props) {
  // A form preview can have no target yet: show an empty bar, not 100%.
  const p = target > 0 ? goalProgress(target, saved) : { share: 0, percent: 0, reached: false };
  const label = badge ?? (p.reached ? "Tercapai" : "Sedang jalan");
  const money = `${formatRupiah(saved)} / ${formatRupiah(target)}`;

  const body = (
    <>
      <Image source={goalImages[icon]} contentFit="cover" style={styles.image} accessible={false} />
      <View style={styles.fade} pointerEvents="none">
        {Array.from({ length: FADE_STEPS }, (_, i) => (
          <View key={i} style={[styles.fadeStep, { opacity: 1 - (i + 1) / (FADE_STEPS + 1) }]} />
        ))}
      </View>
      <View style={styles.content}>
        <View style={styles.badge}>
          <AppText variant="label" color={colors.white}>
            {label}
          </AppText>
        </View>
        <View style={styles.text}>
          <AppText variant="title" color={colors.white} numberOfLines={1} style={styles.name}>
            {name}
          </AppText>
          <AppText variant="label" color={colors.white} numberOfLines={1}>
            {money}
          </AppText>
        </View>
        <View style={styles.progressRow}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${p.share * 100}%` }]} />
          </View>
          <View style={styles.pct}>
            <AppText variant="label" color={colors.primary}>
              {p.percent}%
            </AppText>
          </View>
        </View>
      </View>
    </>
  );

  const a11y = `${name}, ${p.percent} persen, ${formatRupiah(saved)} dari ${formatRupiah(target)}`;
  if (onPress) {
    return (
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={a11y}
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      >
        {body}
      </Pressable>
    );
  }
  return (
    <View testID={testID} accessible accessibilityLabel={a11y} style={styles.card}>
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 150,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: colors.primary,
    ...shadow,
  },
  pressed: { opacity: 0.9 },
  image: { position: "absolute", top: 0, bottom: 0, right: 0, width: `${IMAGE_WIDTH}%` },
  fade: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: `${100 - IMAGE_WIDTH}%`,
    width: "28%",
    flexDirection: "row",
  },
  fadeStep: { flex: 1, backgroundColor: colors.primary },
  content: { padding: 18, gap: 10 },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.whiteTint,
  },
  text: { width: "62%", gap: 2 },
  name: { fontFamily: fontFamily.extraBold },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  track: { flex: 1, height: 8, borderRadius: 999, backgroundColor: colors.whiteTint, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 999, backgroundColor: colors.white },
  pct: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 999, backgroundColor: colors.white },
});
