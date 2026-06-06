import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator} from 'react-native';
import {useColors} from '../../theme';
import api from '../../api';
import {useAuthStore} from '../../store/authStore';
import {alertError} from '../../components/Toast';
import socket from '../../socket';

export default function RegisterScreen({navigation}) {
  const C = useColors();
  const login = useAuthStore(s => s.login);
  const [form, setForm] = useState({name: '', email: '', password: '', confirmPassword: '', phone: ''});
  const [loading, setLoading] = useState(false);
  const update = (key, val) => setForm(f => ({...f, [key]: val}));

  const handleRegister = async () => {
    const {name, email, password, confirmPassword, phone} = form;
    if (!name.trim() || !email.trim() || !password) { alertError('Champs requis', 'Veuillez remplir les champs obligatoires.'); return; }
    if (password.length < 6) { alertError('Mot de passe court', 'Le mot de passe doit contenir au moins 6 caractères.'); return; }
    if (password !== confirmPassword) { alertError('Mots de passe différents', 'Les mots de passe ne correspondent pas.'); return; }
    setLoading(true);
    try {
      const payload = {name: name.trim(), email: email.trim().toLowerCase(), password};
      if (phone.trim()) payload.phone = phone.trim();
      const {data} = await api.post('/auth/register', payload);
      await login(data.user, data.token);
      socket.auth = {token: data.token}; socket.connect();
    } catch (err) { alertError('Inscription échouée', err.response?.data?.message || "Erreur lors de l'inscription."); }
    finally { setLoading(false); }
  };

  return (
    <ScrollView style={{flex: 1, backgroundColor: C.bg}} contentContainerStyle={{flexGrow: 1, justifyContent: 'center', padding: 24}} keyboardShouldPersistTaps="handled">
      <View style={{alignItems: 'center', marginBottom: 28}}>
        <Text style={{fontSize: 40, marginBottom: 6}}>☕</Text>
        <Text style={{fontSize: 22, fontWeight: '800', color: C.primary}}>Créer un compte</Text>
        <Text style={{fontSize: 13, color: C.textMuted, marginTop: 4}}>Rejoignez Hedy's Coffee</Text>
      </View>
      <View style={{backgroundColor: C.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: C.border}}>
        {[{key: 'name', label: 'Nom complet *', ph: 'Votre nom'}, {key: 'email', label: 'Email *', ph: 'votre@email.com', kb: 'email-address', cap: 'none'}, {key: 'phone', label: 'Téléphone', ph: '+216 XX XXX XXX', kb: 'phone-pad'}, {key: 'password', label: 'Mot de passe *', ph: 'Min. 6 caractères', sec: true}, {key: 'confirmPassword', label: 'Confirmer *', ph: 'Retapez le mot de passe', sec: true}].map(f => (
          <View key={f.key}>
            <Text style={{fontSize: 13, fontWeight: '600', color: C.textMuted, marginBottom: 6, marginTop: 10}}>{f.label}</Text>
            <TextInput style={{backgroundColor: C.surface2, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 15, borderWidth: 1, borderColor: C.border, marginBottom: 4}}
              placeholder={f.ph} placeholderTextColor={C.textDim} keyboardType={f.kb || 'default'} autoCapitalize={f.cap} secureTextEntry={f.sec} value={form[f.key]} onChangeText={v => update(f.key, v)} />
          </View>
        ))}
        <TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginTop: 18, opacity: loading ? 0.6 : 1}} onPress={handleRegister} disabled={loading}>
          {loading ? <ActivityIndicator color={C.bg} /> : <Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>S'inscrire</Text>}
        </TouchableOpacity>
      </View>
      <View style={{flexDirection: 'row', justifyContent: 'center', marginTop: 20, alignItems: 'center'}}>
        <Text style={{color: C.textMuted, fontSize: 13}}>Déjà un compte ?</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}><Text style={{color: C.primary, fontWeight: '600', fontSize: 13}}> Se connecter</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
}
