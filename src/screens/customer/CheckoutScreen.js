import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator} from 'react-native';
import {useColors} from '../../theme';
import {alertError, alertSuccess, alertConfirm, showAlert} from '../../components/Toast';
import api from '../../api';
import {useCartStore} from '../../store/cartStore';
import {useAuthStore} from '../../store/authStore';
import {showToast} from '../../components/Toast';

export default function CheckoutScreen({navigation}) {
  const C = useColors();
  const user = useAuthStore(s => s.user);
  const items = useCartStore(s => s.items);
  const getSubtotal = useCartStore(s => s.getSubtotal);
  const getDeliveryFee = useCartStore(s => s.getDeliveryFee);
  const getTotalItems = useCartStore(s => s.getTotalItems);
  const clearCart = useCartStore(s => s.clearCart);
  const [form, setForm] = useState({name: user?.name||'', phone: user?.phone||'', email: user?.email||'', address: '', notes: ''});
  const [deliveryType, setDeliveryType] = useState('LIVRAISON');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);
  const update = (k, v) => setForm(f => ({...f, [k]: v}));
  const subtotal = getSubtotal();
  const deliveryFee = deliveryType === 'LIVRAISON' ? getDeliveryFee() : 0;
  const total = subtotal + deliveryFee;
  const totalItems = getTotalItems();
  const isValid = form.name.trim() && form.phone.trim() && (deliveryType !== 'LIVRAISON' || form.address.trim()) && items.length > 0;

  const handleOrder = async () => {
    if (!form.name.trim() || !form.phone.trim()) { showToast('Nom et téléphone obligatoires', 'warning'); return; }
    if (deliveryType === 'LIVRAISON' && !form.address.trim()) { showToast('Adresse requise', 'warning'); return; }
    if (items.length === 0) { showToast('Panier vide', 'error'); return; }
    setLoading(true);
    try {
      const payload = {items: items.map(i => ({productId: i.productId, name: i.name, price: i.price, qty: i.qty, notes: i.notes||''})), customerName: form.name.trim(), customerPhone: form.phone.trim(), customerEmail: form.email.trim()||undefined, deliveryType, address: deliveryType==='LIVRAISON'?form.address.trim():'', paymentMethod, notes: form.notes.trim()||undefined};
      const {data} = await api.post('/orders', payload);
      clearCart();
      alertSuccess('✅ Commande confirmée !', `Code : ${data.orderCode}\nTotal : ${data.totalPrice.toFixed(2)} DT\n\nSuivez dans "Commandes".`, () => navigation.navigate('OrdersTab'));
    } catch (err) { showToast(err.response?.data?.message || 'Erreur', 'error'); }
    finally { setLoading(false); }
  };

  const inp = {backgroundColor: C.surface2, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 11, color: C.text, fontSize: 14, borderWidth: 1, borderColor: C.border};

  return (
    <ScrollView style={{flex: 1, backgroundColor: C.bg}} keyboardShouldPersistTaps="handled">
      <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, paddingHorizontal: 40}}>
        <View style={{width: 36, height: 36, borderRadius: 18, backgroundColor: C.primary+'30', borderWidth: 2, borderColor: C.primary, alignItems: 'center', justifyContent: 'center'}}><Text style={{fontSize: 16}}>🛒</Text></View>
        <View style={{flex: 1, height: 3, backgroundColor: C.primary, marginHorizontal: 4, borderRadius: 2}} />
        <View style={{width: 40, height: 40, borderRadius: 20, backgroundColor: C.primary, borderWidth: 2, borderColor: C.primary, alignItems: 'center', justifyContent: 'center'}}><Text style={{fontSize: 16}}>📋</Text></View>
        <View style={{flex: 1, height: 3, backgroundColor: C.textDim+'30', marginHorizontal: 4, borderRadius: 2}} />
        <View style={{width: 36, height: 36, borderRadius: 18, backgroundColor: C.surface3, borderWidth: 2, borderColor: C.textDim+'40', alignItems: 'center', justifyContent: 'center'}}><Text style={{fontSize: 16}}>✅</Text></View>
      </View>

      <View style={{margin: 16, marginBottom: 0, backgroundColor: C.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 12}}>👤 Informations</Text>
        {[{k:'name',l:'Nom *',ph:'Votre nom'},{k:'phone',l:'Téléphone *',ph:'+216...',kb:'phone-pad'},{k:'email',l:'Email',ph:'email@exemple.com',kb:'email-address',cap:'none'}].map(f=>(
          <View key={f.k}><Text style={{fontSize: 12, fontWeight: '600', color: C.textMuted, marginBottom: 6, marginTop: 8}}>{f.l}</Text><TextInput style={inp} value={form[f.k]} onChangeText={v=>update(f.k,v)} placeholder={f.ph} placeholderTextColor={C.textDim} keyboardType={f.kb} autoCapitalize={f.cap} /></View>
        ))}
      </View>

      <View style={{margin: 16, marginBottom: 0, backgroundColor: C.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 12}}>🚴 Mode de réception</Text>
        <View style={{flexDirection: 'row', gap: 10}}>
          {[{val:'LIVRAISON',label:'🚴 Livraison',sub:`+${getDeliveryFee()} DT`},{val:'RETRAIT',label:'🏠 Retrait',sub:'Gratuit'}].map(o=>(
            <TouchableOpacity key={o.val} style={{flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, backgroundColor: deliveryType===o.val?C.primary:C.surface2, borderColor: deliveryType===o.val?C.primary:C.border}} onPress={()=>setDeliveryType(o.val)}>
              <Text style={{fontSize: 14, fontWeight: '700', color: deliveryType===o.val?C.bg:C.textMuted}}>{o.label}</Text>
              <Text style={{fontSize: 11, color: deliveryType===o.val?C.bg:C.textDim, marginTop: 2}}>{o.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {deliveryType==='LIVRAISON'&&<><Text style={{fontSize: 12, fontWeight: '600', color: C.textMuted, marginBottom: 6, marginTop: 8}}>Adresse *</Text><TextInput style={inp} value={form.address} onChangeText={v=>update('address',v)} placeholder="Votre adresse" placeholderTextColor={C.textDim} multiline /></>}
      </View>

      <View style={{margin: 16, marginBottom: 0, backgroundColor: C.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 12}}>💳 Paiement</Text>
        <View style={{flexDirection: 'row', gap: 10}}>
          {[{val:'CASH',label:'💵 Espèces'},{val:'ONLINE',label:'💳 En ligne'}].map(o=>(
            <TouchableOpacity key={o.val} style={{flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1, backgroundColor: paymentMethod===o.val?C.primary:C.surface2, borderColor: paymentMethod===o.val?C.primary:C.border}} onPress={()=>setPaymentMethod(o.val)}>
              <Text style={{fontSize: 14, fontWeight: '700', color: paymentMethod===o.val?C.bg:C.textMuted}}>{o.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={{margin: 16, marginBottom: 0, backgroundColor: C.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 12, fontWeight: '600', color: C.textMuted, marginBottom: 6}}>📝 Notes (optionnel)</Text>
        <TextInput style={{...inp, minHeight: 60}} value={form.notes} onChangeText={v=>update('notes',v)} placeholder="Instructions spéciales..." placeholderTextColor={C.textDim} multiline />
      </View>

      <View style={{margin: 16, backgroundColor: C.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 12}}>📦 Récapitulatif</Text>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6}}><Text style={{fontSize: 14, color: C.textMuted}}>Articles ({totalItems})</Text><Text style={{fontSize: 14, color: C.text, fontWeight: '600'}}>{subtotal.toFixed(2)} DT</Text></View>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6}}><Text style={{fontSize: 14, color: C.textMuted}}>Livraison</Text><Text style={{fontSize: 14, color: C.text, fontWeight: '600'}}>{deliveryFee.toFixed(2)} DT</Text></View>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border, paddingTop: 10, marginTop: 4}}><Text style={{fontSize: 16, fontWeight: '800', color: C.text}}>Total</Text><Text style={{fontSize: 20, fontWeight: '800', color: C.primary}}>{total.toFixed(2)} DT</Text></View>
        <TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 16, opacity: (!isValid||loading)?0.5:1}} onPress={handleOrder} disabled={!isValid||loading}>
          {loading ? <ActivityIndicator color={C.bg} /> : <Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>✅ Confirmer — {total.toFixed(2)} DT</Text>}
        </TouchableOpacity>
      </View>
      <View style={{height: 30}} />
    </ScrollView>
  );
}
