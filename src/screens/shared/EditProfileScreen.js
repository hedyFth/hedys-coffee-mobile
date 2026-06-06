import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator} from 'react-native';
import {useColors} from '../../theme';
import {alertError, alertSuccess, alertConfirm, showAlert} from '../../components/Toast';
import {useAuthStore} from '../../store/authStore';
import api from '../../api';
import {showToast} from '../../components/Toast';

export default function EditProfileScreen({navigation}) {
  const C = useColors();
  const user = useAuthStore(s => s.user);
  const token = useAuthStore(s => s.token);
  const login = useAuthStore(s => s.login);
  const [form, setForm] = useState({name: user?.name || '', phone: user?.phone || '', address: user?.address || ''});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const updateField = (key, val) => { setForm(f => ({...f, [key]: val})); setDirty(true); };

  const handleSave = async () => {
    if (!form.name.trim()) return alertError('Erreur', 'Le nom est obligatoire.');
    if (form.name.trim().length < 2) return alertError('Erreur', 'Le nom doit contenir au moins 2 caractères.');
    setSaving(true);
    try {
      const {data} = await api.put('/auth/me', {name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim()});
      await login(data.user, token);
      showToast('Profil mis à jour ✓', 'success');
      setDirty(false);
      navigation.goBack();
    } catch (err) { alertError('Erreur', err.response?.data?.message || 'Erreur lors de la mise à jour.'); }
    finally { setSaving(false); }
  };

  return (
    <ScrollView style={{flex: 1, backgroundColor: C.bg}} contentContainerStyle={{padding: 16, paddingBottom: 40}} keyboardShouldPersistTaps="handled">
      <View style={{alignItems: 'center', marginBottom: 24}}>
        <View style={{width: 64, height: 64, borderRadius: 32, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 10}}>
          <Text style={{fontSize: 28, fontWeight: '800', color: C.bg}}>{user?.name?.charAt(0)?.toUpperCase() || '?'}</Text>
        </View>
        <Text style={{fontSize: 18, fontWeight: '700', color: C.text}}>{user?.name}</Text>
        <Text style={{fontSize: 13, color: C.textDim}}>{user?.email}</Text>
      </View>
      <View style={{backgroundColor: C.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 16}}>Informations personnelles</Text>
        {[{key: 'name', label: 'Nom complet', ph: 'Votre nom'}, {key: 'phone', label: 'Téléphone', ph: '+216 XX XXX XXX', kb: 'phone-pad'}, {key: 'address', label: 'Adresse de livraison', ph: 'Votre adresse', multi: true}].map(f => (
          <View key={f.key} style={{marginBottom: 14}}>
            <Text style={{fontSize: 12, fontWeight: '600', color: C.textMuted, marginBottom: 6}}>{f.label}</Text>
            <TextInput style={{backgroundColor: C.surface2, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 14, borderWidth: 1, borderColor: C.border, ...(f.multi && {minHeight: 60, textAlignVertical: 'top'})}}
              value={form[f.key]} onChangeText={v => updateField(f.key, v)} placeholder={f.ph} placeholderTextColor={C.textDim} keyboardType={f.kb || 'default'} multiline={f.multi} />
          </View>
        ))}
        <View style={{marginBottom: 14}}>
          <Text style={{fontSize: 12, fontWeight: '600', color: C.textMuted, marginBottom: 6}}>Email 🔒</Text>
          <View style={{backgroundColor: C.surface3, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, borderColor: C.border}}>
            <Text style={{color: C.textDim, fontSize: 14}}>{user?.email}</Text>
          </View>
          <Text style={{fontSize: 11, color: C.textDim, marginTop: 4}}>L'email ne peut pas être modifié</Text>
        </View>
      </View>
      <TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 16, opacity: (!dirty || saving) ? 0.5 : 1}} onPress={handleSave} disabled={!dirty || saving}>
        {saving ? <ActivityIndicator color={C.bg} /> : <Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>💾 Sauvegarder</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}
