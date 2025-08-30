import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Theme {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  cardBackground: string;
  text: string;
  textSecondary: string;
  accent: string;
  border: string;
  error: string;
  success: string;
  warning: string;
}

export const lightTheme: Theme = {
  primary: '#007AFF',
  secondary: '#5856D6',
  background: '#FFFFFF',
  surface: '#F2F2F7',
  cardBackground: '#FFFFFF',
  text: '#000000',
  textSecondary: '#6D6D70',
  accent: '#FF9500',
  border: '#E5E5EA',
  error: '#FF3B30',
  success: '#34C759',
  warning: '#FFCC00',
};

export const darkTheme: Theme = {
  primary: '#0A84FF',
  secondary: '#5E5CE6',
  background: '#000000',
  surface: '#1C1C1E',
  cardBackground: '#2C2C2E',
  text: '#FFFFFF',
  textSecondary: '#8E8E93',
  accent: '#FF9F0A',
  border: '#38383A',
  error: '#FF453A',
  success: '#32D74B',
  warning: '#FFD60A',
};

interface ThemeStore {
  isDarkMode: boolean;
  theme: Theme;
  
  // Actions
  toggleTheme: () => Promise<void>;
  setDarkMode: (isDark: boolean) => Promise<void>;
  loadTheme: () => Promise<void>;
}

const THEME_STORAGE_KEY = 'notes_app_theme';

export const useThemeStore = create<ThemeStore>((set, get) => ({
  isDarkMode: false,
  theme: lightTheme,

  loadTheme: async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      const isDarkMode = savedTheme === 'dark';
      set({ 
        isDarkMode,
        theme: isDarkMode ? darkTheme : lightTheme
      });
    } catch (error) {
      console.error('Failed to load theme:', error);
    }
  },

  toggleTheme: async () => {
    const { isDarkMode } = get();
    const newIsDarkMode = !isDarkMode;
    
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newIsDarkMode ? 'dark' : 'light');
      set({ 
        isDarkMode: newIsDarkMode,
        theme: newIsDarkMode ? darkTheme : lightTheme
      });
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  },

  setDarkMode: async (isDark: boolean) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
      set({ 
        isDarkMode: isDark,
        theme: isDark ? darkTheme : lightTheme
      });
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  },
}));