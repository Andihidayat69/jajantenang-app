import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Mascot, ToastProvider } from "@/components";
import type { EntryStore } from "@/db/entry-store";
import { openAppStores } from "@/db/open";
import type { Profile, ProfileStore } from "@/db/profile-store";
import type { Entry } from "@/features/expenses/entry";
import { EntriesProvider } from "@/state/entries-context";
import { ProfileProvider, useProfile } from "@/state/profile-context";
import { colors, layout } from "@/theme";
import { appFonts } from "@/theme/fonts";

SplashScreen.preventAutoHideAsync().catch(() => {});

type Ready = { profileStore: ProfileStore; profile: Profile | null; entryStore: EntryStore; entries: Entry[] };

export default function RootLayout() {
  // Fonts that fail to load fall back to the system font (error is non-null), not a blank screen.
  const [fontsLoaded, fontError] = useFonts(appFonts);
  const [ready, setReady] = useState<Ready | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stores = await openAppStores();
        const [profile, entries] = await Promise.all([stores.profile.getProfile(), stores.entries.listAll()]);
        if (!cancelled) setReady({ profileStore: stores.profile, profile, entryStore: stores.entries, entries });
      } catch {
        // Never log details: the error may carry user data.
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const fontsDone = fontsLoaded || fontError !== null;
  const done = fontsDone && (ready !== null || failed);

  useEffect(() => {
    if (done) SplashScreen.hideAsync().catch(() => {});
  }, [done]);

  if (!done) return null;
  if (failed || !ready) return <StartupError />;

  return (
    <ProfileProvider store={ready.profileStore} initialProfile={ready.profile}>
      <EntriesProvider store={ready.entryStore} initialEntries={ready.entries}>
        <ToastProvider>
          <StatusBar style="dark" />
          <RootStack />
        </ToastProvider>
      </EntriesProvider>
    </ProfileProvider>
  );
}

function RootStack() {
  const { profile } = useProfile();
  const onboarded = profile !== null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg2 } }}>
      <Stack.Protected guard={!onboarded}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="profil" />
        <Stack.Screen name="kuota" />
        <Stack.Screen name="catatan/baru" />
        <Stack.Screen name="catatan/[id]" />
        <Stack.Screen name="riwayat" />
      </Stack.Protected>
    </Stack>
  );
}

function StartupError() {
  return (
    <View style={styles.error}>
      <Mascot pose="sedih" height={160} float={false} />
      <AppText variant="title" align="center">
        Maaf, aplikasinya belum bisa dibuka.
      </AppText>
      <AppText align="center">Tutup lalu buka lagi, ya.</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  error: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: layout.sideMargin,
    backgroundColor: colors.bg2,
  },
});
