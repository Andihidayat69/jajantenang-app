import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import { AppText, Mascot } from "@/components";
import { openAppStores } from "@/db/open";
import type { Profile, ProfileStore } from "@/db/profile-store";
import { ProfileProvider, useProfile } from "@/state/profile-context";
import { colors, layout } from "@/theme";
import { appFonts } from "@/theme/fonts";

SplashScreen.preventAutoHideAsync().catch(() => {});

type Ready = { store: ProfileStore; profile: Profile | null };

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
        const profile = await stores.profile.getProfile();
        if (!cancelled) setReady({ store: stores.profile, profile });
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
    <ProfileProvider store={ready.store} initialProfile={ready.profile}>
      <StatusBar style="dark" />
      <RootStack />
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
