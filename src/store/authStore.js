import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  loaded: false, // true once we've checked AsyncStorage

  init: async () => {
    try {
      const [token, userStr] = await Promise.all([
        AsyncStorage.getItem('token'),
        AsyncStorage.getItem('user'),
      ]);
      const user = userStr ? JSON.parse(userStr) : null;
      set({user, token, loaded: true});
    } catch {
      set({loaded: true});
    }
  },

  login: async (user, token) => {
    await Promise.all([
      AsyncStorage.setItem('token', token),
      AsyncStorage.setItem('user', JSON.stringify(user)),
    ]);
    set({user, token});
  },

  logout: async () => {
    await Promise.all([
      AsyncStorage.removeItem('token'),
      AsyncStorage.removeItem('user'),
    ]);
    set({user: null, token: null});
  },
}));
