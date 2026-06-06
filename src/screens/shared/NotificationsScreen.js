import React from 'react';
import {View, Text, FlatList, TouchableOpacity} from 'react-native';
import {useColors} from '../../theme';
import {useNotificationStore} from '../../store/notificationStore';
import {useAuthStore} from '../../store/authStore';

function getTimeAgo(timestamp) {
  const diff = Date.now() - new Date(timestamp).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'À l\'instant';
  if (mins < 60) return `Il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Il y a ${hours}h`;
  return `Il y a ${Math.floor(hours / 24)}j`;
}

function getIcon(type) {
  switch (type) { case 'order-status': return '📦'; case 'new-message': return '💬'; case 'order-claimed': return '🚴'; case 'order-delivered': return '✅'; default: return '🔔'; }
}

export default function NotificationsScreen({navigation}) {
  const C = useColors();
  const notifications = useNotificationStore(s => s.notifications);
  const markAsRead = useNotificationStore(s => s.markAsRead);
  const markAllAsRead = useNotificationStore(s => s.markAllAsRead);
  const clearAll = useNotificationStore(s => s.clearAll);
  const unreadCount = useNotificationStore(s => s.unreadCount);
  const user = useAuthStore(s => s.user);
  const isDelivery = user?.role === 'DELIVERY';

  const handlePress = (notif) => {
    markAsRead(notif.id);
    if (notif.orderId) {
      if (isDelivery) navigation.navigate('MyDelTab', {screen: 'DeliveryDetail', params: {orderId: notif.orderId}});
      else navigation.navigate('OrdersTab', {screen: 'OrderDetail', params: {orderId: notif.orderId}});
    }
  };

  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      {notifications.length > 0 && (
        <View style={{flexDirection: 'row', justifyContent: 'flex-end', gap: 16, paddingHorizontal: 16, paddingVertical: 10}}>
          {unreadCount > 0 && <TouchableOpacity onPress={markAllAsRead}><Text style={{fontSize: 13, fontWeight: '600', color: C.primary}}>Tout marquer lu</Text></TouchableOpacity>}
          <TouchableOpacity onPress={clearAll}><Text style={{fontSize: 13, fontWeight: '600', color: C.error}}>Tout effacer</Text></TouchableOpacity>
        </View>
      )}
      <FlatList data={notifications} keyExtractor={item => String(item.id)} contentContainerStyle={{paddingHorizontal: 16, paddingBottom: 20}}
        renderItem={({item}) => (
          <TouchableOpacity
            style={{flexDirection: 'row', alignItems: 'center', backgroundColor: item.read ? C.surface : C.surface2, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: item.read ? C.border : C.primary+'40'}}
            onPress={() => handlePress(item)} activeOpacity={0.7}>
            <View style={{width: 48, height: 48, borderRadius: 12, backgroundColor: C.surface3, alignItems: 'center', justifyContent: 'center', marginRight: 12}}>
              <Text style={{fontSize: 24}}>{getIcon(item.type)}</Text>
            </View>
            <View style={{flex: 1}}>
              <Text style={{fontSize: 14, fontWeight: '700', color: item.read ? C.textMuted : C.text, marginBottom: 2}}>{item.title}</Text>
              <Text style={{fontSize: 13, color: C.textDim, lineHeight: 18, marginBottom: 4}} numberOfLines={2}>{item.body}</Text>
              <Text style={{fontSize: 11, color: C.textDim}}>{getTimeAgo(item.timestamp)}</Text>
            </View>
            {!item.read && <View style={{width: 10, height: 10, borderRadius: 5, backgroundColor: C.primary, marginLeft: 8}} />}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={{alignItems: 'center', padding: 40, marginTop: 40}}>
            <Text style={{fontSize: 48, marginBottom: 12}}>🔔</Text>
            <Text style={{fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 6}}>Aucune notification</Text>
            <Text style={{fontSize: 13, color: C.textDim, textAlign: 'center', lineHeight: 20}}>Vous recevrez ici les mises à jour de vos commandes et messages</Text>
          </View>
        }
      />
    </View>
  );
}
