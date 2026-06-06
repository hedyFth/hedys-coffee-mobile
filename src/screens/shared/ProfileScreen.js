import React from 'react';
import {View, Text, TouchableOpacity, ScrollView} from 'react-native';
import {useColors} from '../../theme';
import {alertError, alertSuccess, alertConfirm, showAlert} from '../../components/Toast';
import {useAuthStore} from '../../store/authStore';
import {useCartStore} from '../../store/cartStore';
import {useThemeStore} from '../../store/themeStore';
import socket from '../../socket';
import {showToast} from '../../components/Toast';

export default function ProfileScreen({navigation}) {
  const C = useColors();
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const clearCart = useCartStore(s => s.clearCart);
  const themeMode = useThemeStore(s => s.mode);
  const toggleTheme = useThemeStore(s => s.toggle);

  const handleLogout = () => {
    alertConfirm('Déconnexion', 'Voulez-vous vous déconnecter ?', async () => { socket.disconnect(); clearCart(); await logout(); showToast('Déconnecté avec succès', 'info'); }, 'Déconnexion', 'Annuler');
  };

  const roleLabel = user?.role === 'DELIVERY' ? '🚴 Livreur' : '☕ Client';
  const roleColor = user?.role === 'DELIVERY' ? '#8b5cf6' : C.primary;
  const isGoogleUser = !!user?.googleId;

  return (
    <ScrollView style={{flex: 1, backgroundColor: C.bg}} contentContainerStyle={{paddingBottom: 40}}>
      {/* Avatar & name */}
      <View style={{alignItems: 'center', paddingVertical: 28}}>
        <View style={{width: 80, height: 80, borderRadius: 40, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14, borderWidth: 3, borderColor: roleColor, shadowColor: C.primary, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8}}>
          <Text style={{fontSize: 32, fontWeight: '800', color: C.bg}}>{user?.name?.charAt(0)?.toUpperCase() || '?'}</Text>
        </View>
        <Text style={{fontSize: 22, fontWeight: '800', color: C.text, marginBottom: 6}}>{user?.name || 'Utilisateur'}</Text>
        <View style={{paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20, borderWidth: 1, backgroundColor: roleColor+'20', borderColor: roleColor+'40'}}>
          <Text style={{fontSize: 13, fontWeight: '700', color: roleColor}}>{roleLabel}</Text>
        </View>
      </View>

      {/* Info */}
      <Section title="📋 Informations personnelles" C={C}>
        <InfoRow icon="📧" label="Email" value={user?.email || '—'} C={C} />
        <InfoRow icon="📱" label="Téléphone" value={user?.phone || 'Non renseigné'} C={C} />
        <InfoRow icon="📍" label="Adresse" value={user?.address || 'Non renseignée'} C={C} />
        <InfoRow icon="🎭" label="Rôle" value={roleLabel} C={C} />
        <InfoRow icon={user?.isActive !== false ? '✅' : '❌'} label="Statut" value={user?.isActive !== false ? 'Actif' : 'Désactivé'} C={C} last />
      </Section>

      {/* Profile management */}
      <Section title="✏️ Gestion du profil" C={C}>
        <ActionButton icon="✏️" label="Modifier le profil" desc="Nom, téléphone, adresse" onPress={() => navigation.navigate('EditProfile')} C={C} />
        {!isGoogleUser && <ActionButton icon="🔐" label="Changer le mot de passe" desc="Mettre à jour votre mot de passe" onPress={() => navigation.navigate('ChangePassword')} C={C} last />}
        {isGoogleUser && (
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 4}}>
            <Text style={{fontSize: 16}}>🔗</Text>
            <Text style={{fontSize: 12, color: C.textDim, fontStyle: 'italic', flex: 1}}>Connecté via Google — pas de mot de passe à gérer</Text>
          </View>
        )}
      </Section>

      {/* Theme toggle */}
      <Section title="🎨 Apparence" C={C}>
        <TouchableOpacity style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 12}} onPress={toggleTheme} activeOpacity={0.6}>
          <View style={{width: 40, height: 40, borderRadius: 12, backgroundColor: C.primary+'15', alignItems: 'center', justifyContent: 'center'}}>
            <Text style={{fontSize: 18}}>{themeMode === 'dark' ? '🌙' : '☀️'}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text style={{fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 1}}>Thème {themeMode === 'dark' ? 'sombre' : 'clair'}</Text>
            <Text style={{fontSize: 12, color: C.textDim}}>Appuyez pour passer en mode {themeMode === 'dark' ? 'clair' : 'sombre'}</Text>
          </View>
          <View style={{width: 50, height: 28, borderRadius: 14, backgroundColor: themeMode === 'dark' ? C.primary : C.surface3, justifyContent: 'center', paddingHorizontal: 3}}>
            <View style={{width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', alignSelf: themeMode === 'dark' ? 'flex-end' : 'flex-start', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 2, elevation: 2}} />
          </View>
        </TouchableOpacity>
      </Section>

      {/* Account */}
      <Section title="⚙️ Compte" C={C}>
        <InfoRow icon="📅" label="Membre depuis" value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString('fr-FR', {day: 'numeric', month: 'long', year: 'numeric'}) : '—'} C={C} />
        <InfoRow icon="🆔" label="ID utilisateur" value={user?._id?.slice(-8)?.toUpperCase() || '—'} C={C} last />
      </Section>

      {/* About */}
      <Section title="ℹ️ À propos" C={C}>
        <InfoRow icon="📱" label="Version" value="v1.0.0" C={C} last />
      </Section>

      {/* Logout */}
      <View style={{paddingHorizontal: 16, marginBottom: 6}}>
        <TouchableOpacity style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 1, borderColor: C.error+'50', borderRadius: 14, paddingVertical: 16, backgroundColor: C.error+'10'}} onPress={handleLogout} activeOpacity={0.7}>
          <Text style={{fontSize: 18}}>🚪</Text>
          <Text style={{color: C.error, fontWeight: '700', fontSize: 15}}>Déconnexion</Text>
        </TouchableOpacity>
      </View>

      <Text style={{textAlign: 'center', color: C.textDim, fontSize: 14, fontWeight: '700', marginTop: 24}}>Hedy's Coffee ☕</Text>
      <Text style={{textAlign: 'center', color: C.textDim+'80', fontSize: 12, marginTop: 4}}>Fait avec ❤️ pour votre café</Text>
    </ScrollView>
  );
}

function Section({title, children, C}) {
  return (
    <View style={{paddingHorizontal: 16, marginBottom: 6}}>
      <Text style={{fontSize: 13, fontWeight: '700', color: C.textDim, marginBottom: 8, marginLeft: 4}}>{title}</Text>
      <View style={{backgroundColor: C.surface, borderRadius: 14, paddingHorizontal: 16, borderWidth: 1, borderColor: C.border}}>{children}</View>
    </View>
  );
}

function InfoRow({icon, label, value, C, last}) {
  return (
    <View style={{paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12, ...(!last && {borderBottomWidth: 1, borderColor: C.border})}}>
      <Text style={{fontSize: 18}}>{icon}</Text>
      <View style={{flex: 1}}>
        <Text style={{fontSize: 11, color: C.textDim, fontWeight: '600', marginBottom: 2}}>{label}</Text>
        <Text style={{fontSize: 14, color: C.text, fontWeight: '500'}}>{value}</Text>
      </View>
    </View>
  );
}

function ActionButton({icon, label, desc, onPress, C, last}) {
  return (
    <TouchableOpacity style={{flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 12, ...(!last && {borderBottomWidth: 1, borderColor: C.border})}} onPress={onPress} activeOpacity={0.6}>
      <View style={{width: 40, height: 40, borderRadius: 12, backgroundColor: C.primary+'15', alignItems: 'center', justifyContent: 'center'}}>
        <Text style={{fontSize: 18}}>{icon}</Text>
      </View>
      <View style={{flex: 1}}>
        <Text style={{fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 1}}>{label}</Text>
        <Text style={{fontSize: 12, color: C.textDim}}>{desc}</Text>
      </View>
      <Text style={{fontSize: 16, color: C.textDim, fontWeight: '700'}}>→</Text>
    </TouchableOpacity>
  );
}
