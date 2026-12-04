import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

import { AppText, Button, Card, Mascot, Pad, Screen, StepHeader } from "@/components";
import { premiumPerks } from "@/features/premium/premium";
import { usePremium } from "@/state/premium-context";
import { colors, layout } from "@/theme";

/**
 * Premium offer screen. How to subscribe is not decided yet (decision 0006), so it describes
 * what premium adds and says the subscription is coming soon.
 */
export default function Premium() {
  const { isPremium } = usePremium();
  return (
    <Screen
      header={<StepHeader label="Premium" onBack={() => router.back()} />}
      actions={<Button label="Kembali" variant="secondary" onPress={() => router.back()} />}
    >
      <Pad gap={16}>
        <View style={styles.top}>
          <Mascot pose="juara" height={140} />
          <View style={styles.badge}>
            <AppText variant="label">Premium</AppText>
          </View>
          <AppText variant="heading" align="center" accessibilityRole="header">
            Jajan Tenang Premium
          </AppText>
          <AppText align="center">Buat kamu yang punya banyak impian dan mau belajar lebih dalam.</AppText>
        </View>
        <Card>
          {premiumPerks.map((perk) => (
            <View key={perk} style={styles.perk}>
              <View style={styles.check}>
                <Feather name="check" size={14} color={colors.white} />
              </View>
              <AppText variant="label" style={styles.grow}>
                {perk}
              </AppText>
            </View>
          ))}
        </Card>
        <AppText variant="caption" align="center" testID="premium-status">
          {isPremium
            ? "Premium aktif di perangkat ini."
            : "Cara berlangganan segera hadir. Semua fitur dasar tetap gratis."}
        </AppText>
      </Pad>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { alignItems: "center", gap: 10, marginTop: 8 },
  badge: { backgroundColor: colors.highlight, borderRadius: layout.pill, paddingHorizontal: 12, paddingVertical: 2 },
  perk: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 32 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.success,
    alignItems: "center",
    justifyContent: "center",
  },
  grow: { flex: 1 },
});
