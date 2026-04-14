import {
  DarkTheme,
  ThemeProvider,
} from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';

import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import '@/global.css';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RootLayout() {
  const backgroundColor = '#000000';

  useEffect(() => {
    if (Platform.OS === 'android') {
      NavigationBar.setBackgroundColorAsync(
        backgroundColor,
      );
      NavigationBar.setButtonStyleAsync('light');
    }
  }, []);

  return (
    <GluestackUIProvider mode="dark">
      <ThemeProvider value={DarkTheme}>
        <StatusBar style="light" />

        {/* Le quitamos el py-4 y aplicamos el negro puro */}
        <SafeAreaView
          className="flex-1 py-8"
          style={{ backgroundColor }}
        >
          <Stack screenOptions={{ headerShown: false }} />
        </SafeAreaView>
      </ThemeProvider>
    </GluestackUIProvider>
  );
}
