import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useThemeStore } from '../store/themeStore';
import { useNotesStore } from '../store/notesStore';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  const { loadTheme, isDarkMode } = useThemeStore();
  const { loadNotes } = useNotesStore();

  useEffect(() => {
    // Initialize theme and notes on app start
    loadTheme();
    loadNotes();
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