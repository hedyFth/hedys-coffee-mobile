import React, {useState} from 'react';
import {View, Text, TextInput, TouchableOpacity, ActivityIndicator, ScrollView} from 'react-native';
import {useColors} from '../../theme';
import {alertError, alertSuccess, alertConfirm, showAlert} from '../../components/Toast';
import api from '../../api';

export default function DeliveryReviewScreen({route, navigation}) {
  const C = useColors();
  const {orderId, orderCode, livreurName} = route.params;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (rating < 1) { alertError('Erreur', 'Veuillez sélectionner une note.'); return; }
    setLoading(true);
    try { await api.post(`/orders/my/${orderId}/review`, {rating, comment: comment.trim()}); alertSuccess('Merci ! 🚴', 'Votre avis sur le livreur a été ajouté.', () => navigation.goBack()); }
    catch (err) { alertError('Erreur', err.response?.data?.message || "Impossible d'ajouter l'avis."); }
    finally { setLoading(false); }
  };

  return (
    <ScrollView style={{flex: 1, backgroundColor: C.bg}} keyboardShouldPersistTaps="handled">
      <View style={{alignItems: 'center', paddingVertical: 28}}>
        <Text style={{fontSize: 48, marginBottom: 8}}>🚴</Text>
        <Text style={{fontSize: 22, fontWeight: '800', color: C.text, marginBottom: 4}}>Noter le livreur</Text>
        <Text style={{fontSize: 16, color: C.primary, fontWeight: '700'}}>{livreurName || 'Livreur'}</Text>
        <Text style={{fontSize: 12, color: C.textDim, marginTop: 4}}>Commande {orderCode}</Text>
      </View>
      <View style={{backgroundColor: C.surface, borderRadius: 14, padding: 16, marginHorizontal: 16, marginBottom: 14, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 13, fontWeight: '700', color: C.textMuted, marginBottom: 12}}>Votre note</Text>
        <View style={{flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 8}}>
          {[1,2,3,4,5].map(star => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Text style={{fontSize: 40, color: star <= rating ? '#f59e0b' : C.textDim}}>{star <= rating ? '★' : '☆'}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={{textAlign: 'center', fontSize: 13, color: C.textMuted, fontWeight: '600'}}>{rating===0?'Appuyez sur une étoile':rating===1?'Mauvais':rating===2?'Moyen':rating===3?'Bien':rating===4?'Très bien':'Excellent !'}</Text>
      </View>
      <View style={{backgroundColor: C.surface, borderRadius: 14, padding: 16, marginHorizontal: 16, marginBottom: 14, borderWidth: 1, borderColor: C.border}}>
        <Text style={{fontSize: 13, fontWeight: '700', color: C.textMuted, marginBottom: 12}}>Commentaire (optionnel)</Text>
        <TextInput style={{backgroundColor: C.surface2, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 14, borderWidth: 1, borderColor: C.border, minHeight: 100}} placeholder="Comment était la livraison ?" placeholderTextColor={C.textDim} value={comment} onChangeText={setComment} multiline maxLength={500} textAlignVertical="top" />
        <Text style={{textAlign: 'right', fontSize: 11, color: C.textDim, marginTop: 6}}>{comment.length}/500</Text>
      </View>
      <TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginHorizontal: 16, marginTop: 4, opacity: (rating<1||loading)?0.5:1}} onPress={handleSubmit} disabled={rating<1||loading}>
        {loading ? <ActivityIndicator color={C.bg} /> : <Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>Publier l'avis</Text>}
      </TouchableOpacity>
      <View style={{height: 30}} />
    </ScrollView>
  );
}
