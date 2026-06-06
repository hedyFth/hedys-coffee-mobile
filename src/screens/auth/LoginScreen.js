import React, {useState, useRef, useEffect} from 'react';
import {View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Animated, Keyboard} from 'react-native';
import {useColors} from '../../theme';
import api from '../../api';
import {useAuthStore} from '../../store/authStore';
import {alertError, showAlert} from '../../components/Toast';
import socket from '../../socket';

export default function LoginScreen({navigation}) {
  const C = useColors();
  const login = useAuthStore(s => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const logoScale = useRef(new Animated.Value(0)).current;
  const formFade = useRef(new Animated.Value(0)).current;
  const formSlide = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.spring(logoScale, {toValue: 1, useNativeDriver: true, tension: 50, friction: 7}),
      Animated.parallel([
        Animated.timing(formFade, {toValue: 1, duration: 400, useNativeDriver: true}),
        Animated.spring(formSlide, {toValue: 0, useNativeDriver: true, tension: 50, friction: 8}),
      ]),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password) { alertError('Champs requis', 'Veuillez remplir tous les champs.'); return; }
    Keyboard.dismiss();
    setLoading(true);
    try {
      const {data} = await api.post('/auth/login', {email: email.trim().toLowerCase(), password});
      if (data.user.role === 'ADMIN') { showAlert({title:'Accès refusé',message:"L'interface admin est disponible uniquement sur le web.",type:'warning',icon:'🚫',buttons:[{text:'OK'}]}); setLoading(false); return; }
      await login(data.user, data.token);
      socket.auth = {token: data.token};
      socket.connect();
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur de connexion.';
      if (err.response?.data?.code === 'ACCOUNT_DISABLED') showAlert({title:'Compte désactivé',message:'Votre compte a été désactivé par un administrateur.',type:'error',icon:'🔒',buttons:[{text:'OK'}]});
      else alertError('Connexion échouée', msg);
    } finally { setLoading(false); }
  };

  return (
    <ScrollView style={{flex: 1, backgroundColor: C.bg}} contentContainerStyle={{flexGrow: 1, justifyContent: 'center', padding: 24}} keyboardShouldPersistTaps="handled">
      <Animated.View style={{alignItems: 'center', marginBottom: 36, transform: [{scale: logoScale}]}}>
        <View style={{width: 80, height: 80, borderRadius: 40, backgroundColor: C.primary+'20', alignItems: 'center', justifyContent: 'center', marginBottom: 12, borderWidth: 2, borderColor: C.primary+'40'}}>
          <Text style={{fontSize: 42}}>☕</Text>
        </View>
        <Text style={{fontSize: 28, fontWeight: '800', color: C.primary, letterSpacing: 2}}>HEDY'S COFFEE</Text>
        <Text style={{fontSize: 14, color: C.textMuted, marginTop: 6}}>Connectez-vous à votre compte</Text>
      </Animated.View>
      <Animated.View style={{backgroundColor: C.surface, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: C.border, shadowColor: '#000', shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.15, shadowRadius: 12, elevation: 6, opacity: formFade, transform: [{translateY: formSlide}]}}>
        <Text style={{fontSize: 13, fontWeight: '600', color: C.textMuted, marginBottom: 6, marginTop: 12}}>Email</Text>
        <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface2, borderRadius: 12, borderWidth: 1, borderColor: C.border, marginBottom: 12, paddingHorizontal: 12}}>
          <Text style={{fontSize: 16, marginRight: 8}}>📧</Text>
          <TextInput style={{flex: 1, paddingVertical: 12, color: C.text, fontSize: 15}} placeholder="votre@email.com" placeholderTextColor={C.textDim} keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} returnKeyType="next" />
        </View>
        <Text style={{fontSize: 13, fontWeight: '600', color: C.textMuted, marginBottom: 6, marginTop: 12}}>Mot de passe</Text>
        <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface2, borderRadius: 12, borderWidth: 1, borderColor: C.border, marginBottom: 12, paddingHorizontal: 12}}>
          <Text style={{fontSize: 16, marginRight: 8}}>🔒</Text>
          <TextInput style={{flex: 1, paddingVertical: 12, color: C.text, fontSize: 15}} placeholder="••••••••" placeholderTextColor={C.textDim} secureTextEntry={!showPassword} value={password} onChangeText={setPassword} returnKeyType="go" onSubmitEditing={handleLogin} />
          <TouchableOpacity style={{padding: 4}} onPress={() => setShowPassword(p => !p)}><Text style={{fontSize: 18}}>{showPassword ? '🙈' : '👁️'}</Text></TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')} style={{alignSelf: 'flex-end', marginBottom: 20}} activeOpacity={0.7}>
          <Text style={{color: C.primary, fontWeight: '600', fontSize: 13}}>Mot de passe oublié ?</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center', shadowColor: C.primary, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6, opacity: loading ? 0.6 : 1}} onPress={handleLogin} disabled={loading} activeOpacity={0.8}>
          {loading ? <ActivityIndicator color={C.bg} /> : <Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>Se connecter →</Text>}
        </TouchableOpacity>
      </Animated.View>
      <View style={{flexDirection: 'row', justifyContent: 'center', marginTop: 24, alignItems: 'center'}}>
        <Text style={{color: C.textMuted, fontSize: 13}}>Pas encore de compte ?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Register')} activeOpacity={0.7}><Text style={{color: C.primary, fontWeight: '600', fontSize: 13}}> Créer un compte</Text></TouchableOpacity>
      </View>
      <Text style={{textAlign: 'center', color: C.textDim+'60', fontSize: 11, marginTop: 16}}>v1.0.0</Text>
    </ScrollView>
  );
}
