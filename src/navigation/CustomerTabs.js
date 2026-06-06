import React from 'react';
import {Text} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {useColors} from '../theme';
import {useCartStore} from '../store/cartStore';
import {useNotificationStore} from '../store/notificationStore';

import HomeScreen from '../screens/customer/HomeScreen';
import MenuScreen from '../screens/customer/MenuScreen';
import ProductScreen from '../screens/customer/ProductScreen';
import ReviewScreen from '../screens/customer/ReviewScreen';
import CartScreen from '../screens/customer/CartScreen';
import CheckoutScreen from '../screens/customer/CheckoutScreen';
import OrdersScreen from '../screens/customer/OrdersScreen';
import OrderDetailScreen from '../screens/customer/OrderDetailScreen';
import DeliveryReviewScreen from '../screens/customer/DeliveryReviewScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import EditProfileScreen from '../screens/shared/EditProfileScreen';
import ChangePasswordScreen from '../screens/shared/ChangePasswordScreen';
import NotificationsScreen from '../screens/shared/NotificationsScreen';

const Tab = createBottomTabNavigator();
const HomeStackNav = createNativeStackNavigator();
const CartStackNav = createNativeStackNavigator();
const OrderStackNav = createNativeStackNavigator();
const ProfileStackNav = createNativeStackNavigator();

function HomeStack() {
  const C = useColors();
  const scrOpts = {headerStyle: {backgroundColor: C.surface}, headerTintColor: C.text, headerTitleStyle: {fontWeight: '700'}, contentStyle: {backgroundColor: C.bg}};
  return (
    <HomeStackNav.Navigator screenOptions={scrOpts}>
      <HomeStackNav.Screen name="Home" component={HomeScreen} options={{title: "Hedy's Coffee ☕"}} />
      <HomeStackNav.Screen name="Menu" component={MenuScreen} options={{title: 'Menu'}} />
      <HomeStackNav.Screen name="Product" component={ProductScreen} options={{title: 'Produit'}} />
      <HomeStackNav.Screen name="Review" component={ReviewScreen} options={{title: 'Donner un avis'}} />
    </HomeStackNav.Navigator>
  );
}

function CartStack() {
  const C = useColors();
  const scrOpts = {headerStyle: {backgroundColor: C.surface}, headerTintColor: C.text, headerTitleStyle: {fontWeight: '700'}, contentStyle: {backgroundColor: C.bg}};
  return (
    <CartStackNav.Navigator screenOptions={scrOpts}>
      <CartStackNav.Screen name="Cart" component={CartScreen} options={{title: 'Mon Panier'}} />
      <CartStackNav.Screen name="Checkout" component={CheckoutScreen} options={{title: 'Commander'}} />
    </CartStackNav.Navigator>
  );
}

function OrderStack() {
  const C = useColors();
  const scrOpts = {headerStyle: {backgroundColor: C.surface}, headerTintColor: C.text, headerTitleStyle: {fontWeight: '700'}, contentStyle: {backgroundColor: C.bg}};
  return (
    <OrderStackNav.Navigator screenOptions={scrOpts}>
      <OrderStackNav.Screen name="Orders" component={OrdersScreen} options={{title: 'Mes Commandes'}} />
      <OrderStackNav.Screen name="OrderDetail" component={OrderDetailScreen} options={{title: 'Détails'}} />
      <OrderStackNav.Screen name="DeliveryReview" component={DeliveryReviewScreen} options={{title: 'Noter le livreur'}} />
    </OrderStackNav.Navigator>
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

export default function CustomerTabs() {
  const C = useColors();
  const totalItems = useCartStore(s => s.getTotalItems)();
  const unreadCount = useNotificationStore(s => s.unreadCount);

  return (
    <Tab.Navigator screenOptions={{
      headerShown: false,
      tabBarStyle: {backgroundColor: C.surface, borderTopColor: C.border, borderTopWidth: 1, height: 60, paddingBottom: 8},
      tabBarActiveTintColor: C.primary,
      tabBarInactiveTintColor: C.textDim,
      tabBarLabelStyle: {fontSize: 11, fontWeight: '600'},
    }}>
      <Tab.Screen name="HomeTab" component={HomeStack}
        options={{title: 'Accueil', tabBarIcon: () => <Text style={{fontSize: 20}}>🏠</Text>}} />
      <Tab.Screen name="CartTab" component={CartStack}
        options={{title: 'Panier', tabBarBadge: totalItems > 0 ? totalItems : undefined, tabBarBadgeStyle: {backgroundColor: C.primary, color: '#fff', fontSize: 10}, tabBarIcon: () => <Text style={{fontSize: 20}}>🛒</Text>}} />
      <Tab.Screen name="OrdersTab" component={OrderStack}
        options={{title: 'Commandes', tabBarIcon: () => <Text style={{fontSize: 20}}>📦</Text>}} />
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
