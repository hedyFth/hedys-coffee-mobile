import React, {useEffect, useState} from 'react';
import {View, Text, ScrollView, ActivityIndicator, TouchableOpacity} from 'react-native';
import {useColors, STATUS_LABELS, STATUS_COLORS} from '../../theme';
import api from '../../api';
import StatusBadge from '../../components/StatusBadge';
import OrderTimeline from '../../components/OrderTimeline';
import ChatPanel from '../../components/ChatPanel';
import {useAuthStore} from '../../store/authStore';
import {showToast} from '../../components/Toast';

export default function OrderDetailScreen({route, navigation}) {
  const C = useColors();
  const {orderId} = route.params;
  const user = useAuthStore(s => s.user);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('detail');
  const [deliveryReview, setDeliveryReview] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    api.get(`/orders/my/${orderId}`).then(r => {
      setOrder(r.data.order);
      if (r.data.order?.status === 'LIVREE' && r.data.order?.assignedTo) {
        setReviewLoading(true);
        api.get(`/orders/my/${orderId}/review`).then(rr => setDeliveryReview(rr.data.review)).catch(() => {}).finally(() => setReviewLoading(false));
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [orderId]);

  const handleCancel = () => {
    alertConfirm('Annuler la commande', `Annuler ${order.orderCode} ?`, async () => {
      setCancelling(true);
      try { const {data} = await api.post(`/orders/my/${order._id}/cancel`); setOrder(data.order); showToast('Commande annulée', 'info'); }
      catch (err) { showToast(err.response?.data?.message || "Impossible d'annuler", 'error'); }
      finally { setCancelling(false); }
    }, 'Oui, annuler', 'Non');
  };

  if (loading) return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:C.bg}}><ActivityIndicator size="large" color={C.primary} /><Text style={{color:C.textDim,marginTop:12}}>Chargement...</Text></View>;
  if (!order) return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:C.bg}}><Text style={{fontSize:48,marginBottom:12}}>😕</Text><Text style={{color:C.textMuted,fontSize:16}}>Commande introuvable</Text></View>;

  const isDelivered = order.status === 'LIVREE';
  const canCancel = order.status === 'EN_ATTENTE';
  const hasLivreur = !!order.assignedTo;
  const card = {backgroundColor: C.surface, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: C.border};

  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <View style={{flexDirection: 'row', borderBottomWidth: 1, borderColor: C.border, backgroundColor: C.surface}}>
        {[{id:'detail',l:'📦 Détails'},{id:'timeline',l:'📋 Suivi'},{id:'chat',l:'💬 Chat'}].map(t => (
          <TouchableOpacity key={t.id} style={{flex:1,paddingVertical:12,alignItems:'center',borderBottomWidth:2,borderColor:tab===t.id?C.primary:'transparent'}} onPress={()=>setTab(t.id)}>
            <Text style={{fontSize:13,fontWeight:tab===t.id?'700':'600',color:tab===t.id?C.primary:C.textMuted}}>{t.l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'detail' ? (
        <ScrollView contentContainerStyle={{padding: 16}}>
          <View style={card}>
            <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
              <View><Text style={{fontSize:18,fontWeight:'800',color:C.primary}}>{order.orderCode}</Text><Text style={{fontSize:12,color:C.textDim,marginTop:4}}>{new Date(order.createdAt).toLocaleString('fr-FR')}</Text></View>
              <StatusBadge status={order.status} />
            </View>
          </View>
          <View style={card}><Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>📍 Progression</Text><OrderTimeline status={order.status} /></View>
          <View style={card}>
            <Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>🛒 Articles ({order.items?.reduce((a,i)=>a+i.qty,0)})</Text>
            {order.items?.map((item,i) => (
              <View key={i} style={{flexDirection:'row',justifyContent:'space-between',marginBottom:6,...(i<order.items.length-1&&{borderBottomWidth:1,borderColor:C.border,paddingBottom:8,marginBottom:8})}}>
                <View style={{flex:1}}><Text style={{fontSize:14,color:C.text}}>{item.qty}× {item.name}</Text>{item.notes?<Text style={{fontSize:11,color:C.textDim,fontStyle:'italic',marginTop:2}}>📝 {item.notes}</Text>:null}</View>
                <Text style={{fontSize:14,color:C.primary,fontWeight:'600'}}>{(item.price*item.qty).toFixed(2)} DT</Text>
              </View>
            ))}
            <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-end',borderTopWidth:1,borderColor:C.border,paddingTop:10,marginTop:6}}>
              <View><Text style={{fontSize:15,fontWeight:'800',color:C.text}}>Total</Text>{order.deliveryFee>0&&<Text style={{fontSize:11,color:C.textDim,marginTop:2}}>dont livraison {order.deliveryFee?.toFixed(2)} DT</Text>}</View>
              <Text style={{fontSize:18,fontWeight:'800',color:C.primary}}>{order.totalPrice?.toFixed(2)} DT</Text>
            </View>
          </View>
          {order.address?<View style={card}><Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>📍 Livraison</Text><View style={{flexDirection:'row',gap:8}}><Text style={{fontSize:18}}>🏠</Text><Text style={{fontSize:14,color:C.textMuted,lineHeight:20}}>{order.address}</Text></View>
            {order.assignedTo&&<View style={{flexDirection:'row',alignItems:'center',gap:12,marginTop:12,paddingTop:12,borderTopWidth:1,borderColor:C.border}}>
              <View style={{width:40,height:40,borderRadius:20,backgroundColor:C.primary+'25',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:16,fontWeight:'800',color:C.primary}}>{order.assignedTo.name?.charAt(0)?.toUpperCase()}</Text></View>
              <View><Text style={{fontSize:11,color:C.textDim,fontWeight:'600'}}>Livreur</Text><Text style={{fontSize:14,fontWeight:'700',color:C.primary}}>{order.assignedTo.name}</Text></View>
            </View>}
          </View>:null}
          <View style={card}><Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>💳 Paiement</Text><View style={{flexDirection:'row',alignItems:'center',gap:10}}><Text style={{fontSize:24}}>{order.paymentMethod==='CASH'?'💵':'💳'}</Text><Text style={{fontSize:14,color:C.textMuted,fontWeight:'600'}}>{order.paymentMethod==='CASH'?'Espèces':'En ligne'}</Text></View></View>
          {isDelivered&&hasLivreur&&<View style={card}><Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>⭐ Avis livraison</Text>
            {reviewLoading?<ActivityIndicator size="small" color={C.primary} />:deliveryReview?<View>
              <View style={{flexDirection:'row',gap:4,marginBottom:8}}>{[1,2,3,4,5].map(s=><Text key={s} style={{fontSize:22,color:s<=deliveryReview.rating?'#f59e0b':C.textDim}}>{s<=deliveryReview.rating?'★':'☆'}</Text>)}</View>
              {deliveryReview.comment?<Text style={{fontSize:13,color:C.textMuted,lineHeight:19,marginBottom:6,fontStyle:'italic'}}>« {deliveryReview.comment} »</Text>:null}
              <Text style={{fontSize:11,color:C.textDim}}>Publié le {new Date(deliveryReview.createdAt).toLocaleDateString('fr-FR')}</Text>
            </View>:<TouchableOpacity style={{backgroundColor:C.primary+'20',borderRadius:10,paddingVertical:12,alignItems:'center',borderWidth:1,borderColor:C.primary+'40'}} onPress={()=>navigation.navigate('DeliveryReview',{orderId:order._id,orderCode:order.orderCode,livreurName:order.assignedTo?.name})}><Text style={{fontSize:14,fontWeight:'700',color:C.primary}}>🚴 Noter le livreur</Text></TouchableOpacity>}
          </View>}
          {canCancel&&<TouchableOpacity style={{borderWidth:1,borderColor:C.error+'60',borderRadius:12,paddingVertical:14,alignItems:'center',marginBottom:12,backgroundColor:C.error+'10',opacity:cancelling?0.5:1}} onPress={handleCancel} disabled={cancelling}><Text style={{fontSize:14,fontWeight:'700',color:C.error}}>{cancelling?'⏳ Annulation...':'❌ Annuler cette commande'}</Text></TouchableOpacity>}
          {order.notes?<View style={card}><Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>📝 Notes</Text><Text style={{fontSize:14,color:C.textMuted,lineHeight:20}}>{order.notes}</Text></View>:null}
          <View style={{height:20}} />
        </ScrollView>
      ) : tab === 'timeline' ? (
        <ScrollView contentContainerStyle={{padding: 16}}>
          <View style={card}><Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>📋 Suivi</Text><OrderTimeline status={order.status} /></View>
          {order.statusHistory?.length>0&&<View style={card}><Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>🕐 Journal</Text>
            {order.statusHistory.map((h,i)=><View key={i} style={{flexDirection:'row',alignItems:'center',marginBottom:12,gap:10}}><View style={{width:10,height:10,borderRadius:5,backgroundColor:STATUS_COLORS[h.status]||'#888'}} /><View style={{flex:1}}><Text style={{fontSize:13,fontWeight:'700',color:C.text}}>{STATUS_LABELS[h.status]||h.status}</Text><Text style={{fontSize:11,color:C.textDim}}>{h.actorName} · {new Date(h.timestamp).toLocaleString('fr-FR',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'short'})}</Text></View></View>)}
          </View>}
        </ScrollView>
      ) : (
        <ChatPanel orderId={orderId} currentUserId={user?._id} historyEndpoint={`/orders/chat/${orderId}`} />
      )}
    </View>
  );
}
