import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useThemeStore } from '../store/themeStore';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  const { loadTheme, isDarkMode } = useThemeStore();

  useEffect(() => {
    loadTheme();
  }, []);

  return (
    <>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="editor" />
        <Stack.Screen name="search" />
        <Stack.Screen name="settings" />
      </Stack>
    </>
  );
}