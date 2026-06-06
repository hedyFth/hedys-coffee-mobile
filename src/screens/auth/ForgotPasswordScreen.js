import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator} from 'react-native';
import {useColors} from '../../theme';
import api from '../../api';
import {alertError} from '../../components/Toast';

export default function ForgotPasswordScreen({navigation}) {
  const C = useColors();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim()) { alertError('Email requis', 'Veuillez entrer votre email.'); return; }
    setLoading(true);
    try { await api.post('/auth/forgot-password', {email: email.trim().toLowerCase()}); setSent(true); }
    catch (err) { alertError('Erreur', err.response?.data?.message || 'Erreur lors de la demande.'); }
    finally { setLoading(false); }
  };

  if (sent) {
    return (
      <View style={{flex: 1, backgroundColor: C.bg, justifyContent: 'center', padding: 24}}>
        <View style={{backgroundColor: C.surface, borderRadius: 16, padding: 24, borderWidth: 1, borderColor: C.border}}>
          <Text style={{fontSize: 48, textAlign: 'center', marginBottom: 16}}>📧</Text>
          <Text style={{fontSize: 20, fontWeight: '800', color: C.text, textAlign: 'center', marginBottom: 8}}>Email envoyé !</Text>
          <Text style={{fontSize: 13, color: C.textMuted, textAlign: 'center', marginBottom: 20, lineHeight: 20}}>Si un compte existe avec cet email, vous recevrez un lien de réinitialisation. Vérifiez votre boîte mail.</Text>
          <TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 10, paddingVertical: 14, alignItems: 'center'}} onPress={() => navigation.goBack()}>
            <Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>Retour à la connexion</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={{flex: 1, backgroundColor: C.bg}} contentContainerStyle={{flexGrow: 1, justifyContent: 'center', padding: 24}} keyboardShouldPersistTaps="handled">
      <View style={{backgroundColor: C.surface, borderRadius: 16, padding: 24, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 40, textAlign: 'center', marginBottom: 12}}>🔑</Text>
        <Text style={{fontSize: 20, fontWeight: '800', color: C.text, textAlign: 'center', marginBottom: 8}}>Mot de passe oublié</Text>
        <Text style={{fontSize: 13, color: C.textMuted, textAlign: 'center', marginBottom: 20, lineHeight: 20}}>Entrez votre adresse email, nous vous enverrons un lien pour réinitialiser votre mot de passe.</Text>
        <Text style={{fontSize: 13, fontWeight: '600', color: C.textMuted, marginBottom: 6}}>Email</Text>
        <TextInput style={{backgroundColor: C.surface2, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 15, borderWidth: 1, borderColor: C.border, marginBottom: 16}}
          placeholder="votre@email.com" placeholderTextColor={C.textDim} keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
        <TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 10, paddingVertical: 14, alignItems: 'center', opacity: loading ? 0.6 : 1}} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color={C.bg} /> : <Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>Envoyer le lien</Text>}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{marginTop: 16, alignSelf: 'center'}}><Text style={{color: C.primary, fontWeight: '600', fontSize: 13}}>← Retour</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
}
