import React, {useEffect} from 'react';
import {StatusBar, ActivityIndicator, View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {useAuthStore} from './src/store/authStore';
import {useNotificationStore} from './src/store/notificationStore';
import {useThemeStore} from './src/store/themeStore';
import {useColors, STATUS_LABELS} from './src/theme';
import socket from './src/socket';
import AuthStack from './src/navigation/AuthStack';
import CustomerTabs from './src/navigation/CustomerTabs';
import DeliveryTabs from './src/navigation/DeliveryTabs';
import ToastProvider from './src/components/Toast';

export default function App() {
  const user = useAuthStore(s => s.user);
  const token = useAuthStore(s => s.token);
  const loaded = useAuthStore(s => s.loaded);
  const init = useAuthStore(s => s.init);
  const addNotification = useNotificationStore(s => s.addNotification);
  const themeLoaded = useThemeStore(s => s.loaded);
  const initTheme = useThemeStore(s => s.init);
  const C = useColors();

  // Load token + user + theme from AsyncStorage on app start
  useEffect(() => {
    init();
    initTheme();
  }, [init, initTheme]);

  // Connect socket when token is available
  useEffect(() => {
    if (token) {
      socket.auth = {token};
      socket.connect();
    } else {
      socket.disconnect();
    }
    return () => socket.disconnect();
  }, [token]);

  // Listen for real-time notification events
  useEffect(() => {
    if (!token) return;

    const handleStatusUpdate = (data) => {
      const statusLabel = STATUS_LABELS[data.status] || data.status;
      addNotification({
        type: data.status === 'LIVREE' ? 'order-delivered' : 'order-status',
        title: `Commande ${data.orderCode}`,
        body: `Statut mis à jour : ${statusLabel}`,
        orderId: data.orderId,
      });
    };

    const handleNewMessage = (data) => {
      if (data.senderId !== user?._id) {
        addNotification({
          type: 'new-message',
          title: `Message de ${data.senderName}`,
          body: data.message.length > 80 ? data.message.slice(0, 80) + '…' : data.message,
          orderId: data.order,
        });
      }
    };

    socket.on('order-status-update', handleStatusUpdate);
    socket.on('new-message', handleNewMessage);

    return () => {
      socket.off('order-status-update', handleStatusUpdate);
      socket.off('new-message', handleNewMessage);
    };
  }, [token, user?._id, addNotification]);

  // Show loading screen while checking AsyncStorage
  if (!loaded || !themeLoaded) {
    return (
      <View style={{flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center'}}>
        <StatusBar barStyle={C.statusBar} backgroundColor={C.bg} />
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  return (
    <ToastProvider>
      <NavigationContainer theme={{
        dark: C.navThemeDark,
        colors: {
          primary: C.primary,
          background: C.bg,
          card: C.surface,
          text: C.text,
          border: C.border,
          notification: C.primary,
        },
        fonts: {
          regular: {fontFamily: 'System', fontWeight: '400'},
          medium: {fontFamily: 'System', fontWeight: '500'},
          bold: {fontFamily: 'System', fontWeight: '700'},
          heavy: {fontFamily: 'System', fontWeight: '800'},
        },
      }}>
        <StatusBar barStyle={C.statusBar} backgroundColor={C.surface} />
        {!user ? (
          <AuthStack />
        ) : user.role === 'DELIVERY' ? (
          <DeliveryTabs />
        ) : (
          <CustomerTabs />
        )}
      </NavigationContainer>
    </ToastProvider>
  );
}
