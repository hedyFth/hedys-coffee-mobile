import React from 'react';
import {Text} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useColors} from '../theme';
import {useNotificationStore} from '../store/notificationStore';

import MyDeliveriesScreen from '../screens/delivery/MyDeliveriesScreen';
import AvailableScreen from '../screens/delivery/AvailableScreen';
import DeliveryDetailScreen from '../screens/delivery/DeliveryDetailScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import EditProfileScreen from '../screens/shared/EditProfileScreen';
import ChangePasswordScreen from '../screens/shared/ChangePasswordScreen';
import NotificationsScreen from '../screens/shared/NotificationsScreen';

const Tab = createBottomTabNavigator();
const MyDelStackNav = createNativeStackNavigator();
const AvailStackNav = createNativeStackNavigator();
const ProfileStackNav = createNativeStackNavigator();

function MyDeliveriesStack() {
  const C = useColors();
  const scrOpts = {headerStyle: {backgroundColor: C.surface}, headerTintColor: C.text, headerTitleStyle: {fontWeight: '700'}, contentStyle: {backgroundColor: C.bg}};
  return (
    <MyDelStackNav.Navigator screenOptions={scrOpts}>
      <MyDelStackNav.Screen name="MyDeliveries" component={MyDeliveriesScreen} options={{title: 'Mes Livraisons'}} />
      <MyDelStackNav.Screen name="DeliveryDetail" component={DeliveryDetailScreen} options={{title: 'Détails'}} />
    </MyDelStackNav.Navigator>
  );
}

function AvailableStack() {
  const C = useColors();
  const scrOpts = {headerStyle: {backgroundColor: C.surface}, headerTintColor: C.text, headerTitleStyle: {fontWeight: '700'}, contentStyle: {backgroundColor: C.bg}};
  return (
    <AvailStackNav.Navigator screenOptions={scrOpts}>
      <AvailStackNav.Screen name="Available" component={AvailableScreen} options={{title: 'Disponibles'}} />
    </AvailStackNav.Navigator>
  );
}

function ProfileStack() {
  const C = useColors();
  const scrOpts = {headerStyle: {backgroundColor: C.surface}, headerTintColor: C.text, headerTitleStyle: {fontWeight: '700'}, contentStyle: {backgroundColor: C.bg}};
  return (
    <ProfileStackNav.Navigator screenOptions={scrOpts}>
      <ProfileStackNav.Screen name="Profile" component={ProfileScreen} options={{title: 'Mon Profil'}} />
      <ProfileStackNav.Screen name="EditProfile" component={EditProfileScreen} options={{title: 'Modifier le profil'}} />
      <ProfileStackNav.Screen name="ChangePassword" component={ChangePasswordScreen} options={{title: 'Mot de passe'}} />
    </ProfileStackNav.Navigator>
  );
}

export default function DeliveryTabs() {
  const C = useColors();
  const unreadCount = useNotificationStore(s => s.unreadCount);

  return (
    <Tab.Navigator screenOptions={{
      headerShown: false,
      tabBarStyle: {backgroundColor: C.surface, borderTopColor: C.border, borderTopWidth: 1, height: 60, paddingBottom: 8},
      tabBarActiveTintColor: C.primary,
      tabBarInactiveTintColor: C.textDim,
      tabBarLabelStyle: {fontSize: 11, fontWeight: '600'},
    }}>
      <Tab.Screen name="MyDelTab" component={MyDeliveriesStack}
        options={{title: 'Livraisons', tabBarIcon: () => <Text style={{fontSize: 20}}>📦</Text>}} />
      <Tab.Screen name="AvailTab" component={AvailableStack}
        options={{title: 'Disponibles', tabBarIcon: () => <Text style={{fontSize: 20}}>🔍</Text>}} />
      <Tab.Screen name="NotifTab" component={NotificationsScreen}
        options={{
          title: 'Notifs', headerShown: true, headerTitle: 'Notifications',
          headerStyle: {backgroundColor: C.surface}, headerTintColor: C.text,
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarBadgeStyle: {backgroundColor: C.error, color: '#fff', fontSize: 10},
          tabBarIcon: () => <Text style={{fontSize: 20}}>🔔</Text>,
        }} />
      <Tab.Screen name="ProfileTab" component={ProfileStack}
        options={{title: 'Profil', tabBarIcon: () => <Text style={{fontSize: 20}}>👤</Text>}} />
    </Tab.Navigator>
  );
}
