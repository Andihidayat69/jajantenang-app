import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { AppText, Button, MoneyInput, Pad, Screen, StepHeader } from "@/components";
import { parseRupiahInput } from "@/lib/money";
import { colors, fontFamily, layout, maxFontSizeMultiplier } from "@/theme";

import { GoalHeroCard } from "./GoalHeroCard";
import {
  DEFAULT_GOAL_ICON,
  GOAL_NAME_MAX_LENGTH,
  goalIconCodes,
  goalIconLabels,
  validateGoalName,
  validateGoalTarget,
  type GoalIcon,
  type GoalInput,
  type SavingGoal,
} from "./goals";

type Props = {
  title: string;
  submitLabel: string;
  initial?: SavingGoal;
  intro?: string;
  /** Saved so far, for the preview card when editing. */
  saved?: number;
  onBack: () => void;
  onSave: (input: GoalInput) => Promise<void>;
};

/** Create or edit a saving goal (docs/specs/smart-saving.md). */
export function GoalForm({ title, submitLabel, initial, intro, saved = 0, onBack, onSave }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [digits, setDigits] = useState(initial ? String(initial.target) : "");
  const [icon, setIcon] = useState<GoalIcon>(initial?.icon ?? DEFAULT_GOAL_ICON);
  const [nameError, setNameError] = useState<string | null>(null);
  const [targetError, setTargetError] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const n = validateGoalName(name);
    const t = validateGoalTarget(digits);
    setNameError(n.ok ? null : n.error);
    setTargetError(t.ok ? null : t.error);
    if (!n.ok || !t.ok) return;
    setBusy(true);
    setFailed(false);
    try {
      await onSave({ name: n.value, target: t.value, icon });
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  return (
    <Screen
      header={<StepHeader label={title} onBack={onBack} />}
      actions={<Button label={submitLabel} onPress={save} disabled={busy} />}
    >
      <Pad gap={20}>
        {intro ? (
          <AppText variant="title" style={{ marginTop: 12 }}>
            {intro}
          </AppText>
        ) : null}
        <View style={!intro && { marginTop: 12 }}>
          <GoalHeroCard
            testID="goal-preview"
            badge="Pratinjau"
            name={name.trim() || "Nama tujuanmu"}
            icon={icon}
            saved={saved}
            target={parseRupiahInput(digits) ?? 0}
          />
        </View>

        <View style={styles.field}>
          <AppText variant="label">Nama tujuan</AppText>
          <TextInput
            testID="goal-name-input"
            accessibilityLabel="Nama tujuan"
            value={name}
            onChangeText={(v) => {
              setName(v);
              setNameError(null);
            }}
            placeholder="HP baru"
            placeholderTextColor={colors.secondary}
            maxLength={GOAL_NAME_MAX_LENGTH}
            maxFontSizeMultiplier={maxFontSizeMultiplier}
            autoFocus={!initial}
            style={[styles.textInput, nameError && { borderColor: colors.dangerSoft }]}
          />
          {nameError ? (
            <AppText variant="caption" color={colors.dangerSoft}>
              {nameError}
            </AppText>
          ) : null}
        </View>

        <MoneyInput
          testID="goal-target-input"
          label="Target"
          value={digits}
          onChangeText={(v) => {
            setDigits(v);
            setTargetError(null);
          }}
          placeholder="4.000.000"
          error={targetError}
        />

        <View style={styles.field}>
          <AppText variant="label">Ikon</AppText>
          <AppText variant="caption">Gambar kartunya ikut ikon yang kamu pilih.</AppText>
          <View style={styles.icons} accessibilityRole="radiogroup">
            {goalIconCodes.map((code) => {
              const selected = icon === code;
              return (
                <Pressable
                  key={code}
                  accessibilityRole="radio"
                  accessibilityLabel={goalIconLabels[code]}
                  accessibilityState={{ selected, checked: selected }}
                  onPress={() => setIcon(code)}
                  style={styles.iconCell}
                >
                  <View style={[styles.iconTile, selected && styles.iconTileOn]}>
                    <Feather name={code} size={24} color={selected ? colors.primary : colors.text} />
                  </View>
                  <AppText
                    variant={selected ? "label" : "caption"}
                    color={colors.text}
                    align="center"
                    numberOfLines={2}
                  >
                    {goalIconLabels[code]}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {failed ? (
          <AppText color={colors.dangerSoft} accessibilityLiveRegion="polite">
            Maaf, belum berhasil disimpan. Coba lagi, ya.
          </AppText>
        ) : null}
      </Pad>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  // Four per row on every phone width: each cell takes a quarter, the tile stays 52 px.
  icons: { flexDirection: "row", flexWrap: "wrap", rowGap: 12 },
  iconCell: { width: "25%", alignItems: "center", gap: 6, paddingHorizontal: 2, minHeight: layout.touchTarget },
  iconTile: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "transparent",
    backgroundColor: colors.bg1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconTileOn: { backgroundColor: colors.accent, borderColor: colors.primary },
  textInput: {
    height: layout.controlHeight,
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: layout.radius,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    fontFamily: fontFamily.regular,
    fontSize: 16,
    color: colors.text,
  },
});
