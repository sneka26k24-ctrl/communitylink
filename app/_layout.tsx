import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import 'react-native-reanimated';

import { CommunityStoreProvider, useCommunityStore } from '../components/CommunityStore';
import { Button, LoadingScreen, palette } from '../components/communityUi';

void SplashScreen.preventAutoHideAsync();

export {
  ErrorBoundary,
} from 'expo-router';

function AppNavigation() {
  const { ready, errorMessage, clearError, retryLoad } = useCommunityStore();

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return <LoadingScreen />;
  if (errorMessage?.startsWith('Could not load saved')) {
    return (
      <View style={styles.storageError}>
        <Text style={styles.errorTitle}>Your saved kitchen data could not be loaded</Text>
        <Text style={styles.errorBody}>{errorMessage}</Text>
        <Button title="Try again" icon="refresh" onPress={retryLoad} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ contentStyle: { backgroundColor: palette.cream } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="registration"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen name="+not-found" options={{ title: 'Not found' }} />
      </Stack>
      {errorMessage ? (
        <View accessibilityLiveRegion="polite" style={styles.inlineError}>
          <Text onPress={clearError} style={styles.inlineErrorText}>{errorMessage}  ×</Text>
        </View>
      ) : null}
    </>
  );
}

export default function RootLayout() {
  return (
    <CommunityStoreProvider>
      <AppNavigation />
    </CommunityStoreProvider>
  );
}

const styles = StyleSheet.create({
  storageError: { flex: 1, backgroundColor: palette.cream, justifyContent: 'center', padding: 28, gap: 14 },
  errorTitle: { color: palette.ink, fontWeight: '800', fontSize: 22, lineHeight: 28 },
  errorBody: { color: palette.muted, fontSize: 14, lineHeight: 21, marginBottom: 8 },
  inlineError: { position: 'absolute', bottom: 10, left: 16, right: 16, padding: 12, borderRadius: 12, backgroundColor: '#FFF0EE' },
  inlineErrorText: { color: palette.red, fontSize: 12, fontWeight: '600' },
});
