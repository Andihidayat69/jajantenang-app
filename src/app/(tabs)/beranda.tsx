import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText, Hero, Mascot, MoneyText, ProgressBar } from "@/components";
import { moodContent } from "@/features/home/jajan-left";
import { formatRupiah } from "@/lib/money";
import { useJajan } from "@/state/use-jajan";
import { useToday } from "@/state/use-today";
import { colors, layout } from "@/theme";

const logo = require("@/assets/brand/logo-horizontal.png");

export default function Beranda() {
  const today = useToday();
  const { budget, status } = useJajan(today);
  const mood = moodContent[status.mood];
  const over = status.mood === "over";
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.safe}>
      {/* The header's Ice Blue runs up behind the status bar, so there is no white strip. */}
      <View style={[styles.header, { paddingTop: insets.top + 4 }]}>
        <Image source={logo} style={styles.logo} contentFit="contain" accessibilityLabel="Jajan Tenang" />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Profil"
          onPress={() => router.push("/profil")}
          style={styles.profileButton}
          hitSlop={4}
        >
          <Feather name="user" size={24} color={colors.text} />
        </Pressable>
      </View>

      <Hero tone="soft" align="start">
        <AppText variant="title" testID="jajan-mood">
          {mood.line}
        </AppText>
        <View style={styles.heroRow}>
          <View style={styles.grow}>
            <AppText variant="caption">Sisa jajan bulan ini</AppText>
            <MoneyText amount={status.left} color={over ? colors.dangerSoft : colors.text} />
            <AppText variant="caption">dari kuota {formatRupiah(budget)}</AppText>
          </View>
          <Mascot pose={mood.mascot} height={112} />
        </View>
        <View style={{ marginTop: 8 }}>
          <ProgressBar value={status.spentShare} tone={status.mood === "safe" ? "default" : "danger"} onTinted />
        </View>
      </Hero>
      {/* Pause card and main saving goal card ship with their features (docs/specs/home.md, Delivery Order). */}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg2 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: layout.sideMargin,
    paddingRight: 8,
    paddingVertical: 4,
    backgroundColor: colors.bg1,
  },
  logo: { height: 32, width: 32 * (600 / 273) },
  profileButton: {
    width: layout.touchTarget,
    height: layout.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  heroRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  grow: { flex: 1, gap: 2 },
});
