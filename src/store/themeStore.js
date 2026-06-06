import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useThemeStore = create((set, get) => ({
  mode: 'dark', // 'dark' | 'light'
  loaded: false,

  init: async () => {
    try {
      const stored = await AsyncStorage.getItem('themeMode');
      if (stored === 'light' || stored === 'dark') {
        set({mode: stored, loaded: true});
      } else {
        set({loaded: true});
      }
    } catch {
      set({loaded: true});
    }
  },

  toggle: async () => {
    const next = get().mode === 'dark' ? 'light' : 'dark';
    await AsyncStorage.setItem('themeMode', next);
    set({mode: next});
  },

  setMode: async (mode) => {
    await AsyncStorage.setItem('themeMode', mode);
    set({mode});
  },
}));
