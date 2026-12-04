import { Feather } from "@expo/vector-icons";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppText, Button, Mascot, TextAction } from "@/components";
import { FREE_ACTIVE_GOAL_LIMIT, premiumPerks } from "@/features/premium/premium";
import { colors, layout } from "@/theme";

type Props = { visible: boolean; onSeePremium: () => void; onClose: () => void };

/**
 * Shown instead of the goal form when a free user already has the maximum active goals
 * (docs/decisions/0007-free-goal-limit.md). Friendly, never blocking what they already have.
 */
export function GoalLimitSheet({ visible, onSeePremium, onClose }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.flex} accessibilityRole="button" accessibilityLabel="Tutup" onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: 16 + insets.bottom }]} accessibilityViewIsModal>
          <View style={styles.handle} />
          <ScrollView contentContainerStyle={styles.content} bounces={false}>
            <Mascot pose="juara" height={112} float={false} />
            <AppText variant="heading" align="center" accessibilityRole="header">
              Impianmu lebih dari {FREE_ACTIVE_GOAL_LIMIT}? Keren!
            </AppText>
            <AppText align="center">
              Versi gratis bisa {FREE_ACTIVE_GOAL_LIMIT} tujuan aktif. Dengan Premium, semua impianmu bisa jalan bareng.
            </AppText>
            <View style={styles.perks}>
              {premiumPerks.map((perk) => (
                <View key={perk} style={styles.perk}>
                  <View style={styles.check}>
                    <Feather name="check" size={14} color={colors.white} />
                  </View>
                  <AppText variant="label" style={styles.flex}>
                    {perk}
                  </AppText>
                </View>
              ))}
            </View>
            <View style={styles.tip}>
              <AppText variant="caption">
                Tujuan yang sudah tercapai tidak dihitung, jadi slot gratismu bisa kosong lagi.
              </AppText>
            </View>
          </ScrollView>
          <View style={styles.actions}>
            <View style={styles.stretch}>
              <Button label="Lihat Premium" onPress={onSeePremium} />
            </View>
            <TextAction label="Nanti dulu" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.scrim },
  flex: { flex: 1 },
  sheet: {
    maxHeight: "88%",
    backgroundColor: colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 10,
    paddingHorizontal: layout.sideMargin + 4,
  },
  handle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.accent },
  content: { alignItems: "center", gap: 10, paddingTop: 8, paddingBottom: 8 },
  perks: { alignSelf: "stretch", gap: 10, marginTop: 8 },
  perk: { flexDirection: "row", alignItems: "center", gap: 10 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.success,
    alignItems: "center",
    justifyContent: "center",
  },
  tip: { alignSelf: "stretch", backgroundColor: colors.bg2, borderRadius: 12, padding: 12, marginTop: 4 },
  actions: { gap: 4, paddingTop: 8, alignItems: "center" },
  stretch: { alignSelf: "stretch" },
});
