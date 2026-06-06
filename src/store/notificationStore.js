import {create} from 'zustand';

let _nextId = 1;

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,

  addNotification: (notification) => {
    const id = _nextId++;
    const entry = {
      id,
      read: false,
      timestamp: new Date().toISOString(),
      ...notification,
    };
    set(state => ({
      notifications: [entry, ...state.notifications].slice(0, 50), // keep last 50
      unreadCount: state.unreadCount + 1,
    }));
  },

  markAsRead: (id) => {
    set(state => {
      const updated = state.notifications.map(n =>
        n.id === id && !n.read ? {...n, read: true} : n,
      );
      const wasUnread = state.notifications.find(n => n.id === id && !n.read);
      return {
        notifications: updated,
        unreadCount: wasUnread ? state.unreadCount - 1 : state.unreadCount,
      };
    });
  },

  markAllAsRead: () => {
    set(state => ({
      notifications: state.notifications.map(n => ({...n, read: true})),
      unreadCount: 0,
    }));
  },

  clearAll: () => {
    set({notifications: [], unreadCount: 0});
  },
}));
