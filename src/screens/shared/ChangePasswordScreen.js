import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator} from 'react-native';
import {useColors} from '../../theme';
import {alertError, alertSuccess, alertConfirm, showAlert} from '../../components/Toast';
import api from '../../api';
import {showToast} from '../../components/Toast';

export default function ChangePasswordScreen({navigation}) {
  const C = useColors();
  const [pw, setPw] = useState({current: '', newPass: '', confirm: ''});
  const [saving, setSaving] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const update = (key, val) => setPw(f => ({...f, [key]: val}));

  const getStrength = () => {
    const p = pw.newPass;
    if (!p) return null;
    if (p.length < 6) return {label: 'Trop court', color: C.error, pct: 20};
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    if (score <= 1) return {label: 'Faible', color: C.error, pct: 40};
    if (score === 2) return {label: 'Moyen', color: '#f59e0b', pct: 60};
    if (score === 3) return {label: 'Fort', color: C.success, pct: 80};
    return {label: 'Très fort', color: C.success, pct: 100};
  };
  const strength = getStrength();
  const valid = pw.current && pw.newPass.length >= 6 && pw.newPass === pw.confirm;

  const handleSubmit = async () => {
    if (!pw.current) return alertError('Erreur', 'Entrez votre mot de passe actuel.');
    if (pw.newPass.length < 6) return alertError('Erreur', 'Au moins 6 caractères.');
    if (pw.newPass !== pw.confirm) return alertError('Erreur', 'Les mots de passe ne correspondent pas.');
    setSaving(true);
    try {
      const {data} = await api.post('/auth/change-password', {currentPassword: pw.current, newPassword: pw.newPass});
      showToast(data.message || 'Mot de passe modifié ✓', 'success');
      navigation.goBack();
    } catch (err) { alertError('Erreur', err.response?.data?.message || 'Erreur.'); }
    finally { setSaving(false); }
  };

  return (
    <ScrollView style={{flex: 1, backgroundColor: C.bg}} contentContainerStyle={{padding: 16, paddingBottom: 40}} keyboardShouldPersistTaps="handled">
      <View style={{backgroundColor: C.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 16}}>🔐 Changer le mot de passe</Text>
        <Text style={{fontSize: 12, fontWeight: '600', color: C.textMuted, marginBottom: 6}}>Mot de passe actuel</Text>
        <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface2, borderRadius: 10, borderWidth: 1, borderColor: C.border, marginBottom: 14, paddingRight: 8}}>
          <TextInput style={{flex: 1, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 14}} secureTextEntry={!showPw} value={pw.current} onChangeText={v => update('current', v)} placeholder="••••••••" placeholderTextColor={C.textDim} />
          <TouchableOpacity onPress={() => setShowPw(p => !p)}><Text style={{fontSize: 18}}>{showPw ? '🙈' : '👁️'}</Text></TouchableOpacity>
        </View>
        <Text style={{fontSize: 12, fontWeight: '600', color: C.textMuted, marginBottom: 6}}>Nouveau mot de passe</Text>
        <TextInput style={{backgroundColor: C.surface2, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 14, borderWidth: 1, borderColor: C.border, marginBottom: 6}}
          secureTextEntry={!showPw} value={pw.newPass} onChangeText={v => update('newPass', v)} placeholder="Min. 6 caractères" placeholderTextColor={C.textDim} />
        {strength && (
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10}}>
            <View style={{flex: 1, height: 4, backgroundColor: C.surface3, borderRadius: 2, overflow: 'hidden'}}>
              <View style={{width: `${strength.pct}%`, height: '100%', backgroundColor: strength.color, borderRadius: 2}} />
            </View>
            <Text style={{fontSize: 11, fontWeight: '700', color: strength.color, minWidth: 60}}>{strength.label}</Text>
          </View>
        )}
        <Text style={{fontSize: 12, fontWeight: '600', color: C.textMuted, marginBottom: 6}}>Confirmer</Text>
        <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface2, borderRadius: 10, borderWidth: 1, borderColor: C.border, marginBottom: 14, paddingRight: 12}}>
          <TextInput style={{flex: 1, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 14}} secureTextEntry={!showPw} value={pw.confirm} onChangeText={v => update('confirm', v)} placeholder="Retapez" placeholderTextColor={C.textDim} />
          {pw.confirm ? <Text style={{fontSize: 16}}>{pw.confirm === pw.newPass ? '✅' : '❌'}</Text> : null}
        </View>
        <View style={{backgroundColor: C.surface2, borderRadius: 10, padding: 12, marginTop: 4}}>
          <Text style={{fontSize: 12, fontWeight: '700', color: C.text, marginBottom: 4}}>💡 Conseils</Text>
          <Text style={{fontSize: 11, color: C.textMuted, lineHeight: 18}}>• Au moins 6 caractères{'\n'}• Mélangez majuscules, chiffres{'\n'}• Ajoutez des caractères spéciaux</Text>
        </View>
      </View>
      <TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 16, opacity: (!valid || saving) ? 0.5 : 1}} onPress={handleSubmit} disabled={!valid || saving}>
        {saving ? <ActivityIndicator color={C.bg} /> : <Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>🔐 Modifier le mot de passe</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}
