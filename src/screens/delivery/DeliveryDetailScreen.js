import React, {useEffect, useState} from 'react';
import {View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Linking} from 'react-native';
import {useColors, STATUS_LABELS, STATUS_COLORS} from '../../theme';
import api from '../../api';
import StatusBadge from '../../components/StatusBadge';
import OrderTimeline from '../../components/OrderTimeline';
import ChatPanel from '../../components/ChatPanel';
import {useAuthStore} from '../../store/authStore';
import {showToast} from '../../components/Toast';

const NEXT_STATUS = {
  EN_PREPARATION: {value: 'EN_LIVRAISON', label: '🚴 Démarrer la livraison'},
  EN_LIVRAISON: {value: 'LIVREE', label: '✅ Marquer comme livrée'},
};

export default function DeliveryDetailScreen({route}) {
  const C = useColors();
  const {orderId, order: passedOrder} = route.params;
  const user = useAuthStore(s => s.user);
  const [order, setOrder] = useState(passedOrder || null);
  const [loading, setLoading] = useState(!passedOrder);
  const [updating, setUpdating] = useState(false);
  const [tab, setTab] = useState('detail');

  useEffect(() => {
    if (!passedOrder) {
      api.get('/delivery/orders').then(r => { const f = (r.data.orders||[]).find(o=>o._id===orderId); if (f) setOrder(f); }).catch(()=>{}).finally(()=>setLoading(false));
    }
  }, [orderId]);

  const handleStatusUpdate = async () => {
    if (!order) return;
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    alertConfirm(
      'Confirmer le changement',
      `Changer vers "${STATUS_LABELS[next.value]}" ?`,
      async () => {
        setUpdating(true);
        try { const {data} = await api.patch(`/delivery/orders/${order._id}/status`, {status: next.value}); setOrder(data.order); showToast(`Statut : ${STATUS_LABELS[next.value]}`, 'success'); }
        catch (err) { showToast(err.response?.data?.message || 'Erreur', 'error'); }
        finally { setUpdating(false); }
      },
    );
  };

  const handleCall = () => { if (order?.customerPhone) Linking.openURL(`tel:${order.customerPhone}`); };

  if (loading) return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:C.bg}}><ActivityIndicator size="large" color={C.primary} /><Text style={{color:C.textDim,marginTop:12}}>Chargement...</Text></View>;
  if (!order) return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:C.bg}}><Text style={{fontSize:48,marginBottom:12}}>😕</Text><Text style={{color:C.textMuted,fontSize:16}}>Commande introuvable</Text></View>;

  const next = NEXT_STATUS[order.status];
  const card = {backgroundColor:C.surface,borderRadius:14,padding:14,marginBottom:12,borderWidth:1,borderColor:C.border};

  return (
    <View style={{flex:1,backgroundColor:C.bg}}>
      <View style={{flexDirection:'row',borderBottomWidth:1,borderColor:C.border,backgroundColor:C.surface}}>
        {[{id:'detail',l:'📦 Détails'},{id:'chat',l:'💬 Chat'}].map(t=>(
          <TouchableOpacity key={t.id} style={{flex:1,paddingVertical:12,alignItems:'center',borderBottomWidth:2,borderColor:tab===t.id?C.primary:'transparent'}} onPress={()=>setTab(t.id)}>
            <Text style={{fontSize:14,fontWeight:tab===t.id?'700':'600',color:tab===t.id?C.primary:C.textMuted}}>{t.l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === 'detail' ? (
        <ScrollView contentContainerStyle={{padding:16}}>
          <View style={card}>
            <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
              <Text style={{fontSize:18,fontWeight:'800',color:C.primary}}>{order.orderCode}</Text>
              <StatusBadge status={order.status} />
            </View>
          </View>

          <View style={card}><Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>📍 Progression</Text><OrderTimeline status={order.status} /></View>

          <View style={card}>
            <Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>👤 Client</Text>
            <View style={{flexDirection:'row',alignItems:'center',gap:12,marginBottom:4}}>
              <View style={{width:44,height:44,borderRadius:22,backgroundColor:C.primary+'25',alignItems:'center',justifyContent:'center'}}><Text style={{fontSize:18,fontWeight:'800',color:C.primary}}>{order.customerName?.charAt(0)?.toUpperCase()}</Text></View>
              <View style={{flex:1}}>
                <Text style={{fontSize:15,fontWeight:'700',color:C.text,marginBottom:2}}>{order.customerName}</Text>
                {order.customerPhone&&<TouchableOpacity onPress={handleCall}><Text style={{fontSize:13,color:C.primary,fontWeight:'600'}}>📞 {order.customerPhone}</Text></TouchableOpacity>}
              </View>
              {order.customerPhone&&<TouchableOpacity style={{backgroundColor:C.primary+'20',paddingHorizontal:12,paddingVertical:6,borderRadius:8,borderWidth:1,borderColor:C.primary+'40'}} onPress={handleCall}><Text style={{fontSize:12,fontWeight:'700',color:C.primary}}>📱 Appeler</Text></TouchableOpacity>}
            </View>
            {order.address&&<View style={{flexDirection:'row',alignItems:'flex-start',gap:8,marginTop:10,backgroundColor:C.surface2,padding:12,borderRadius:10}}><Text style={{fontSize:14,marginTop:2}}>📍</Text><Text style={{fontSize:13,color:C.textMuted,flex:1,lineHeight:19}}>{order.address}</Text></View>}
          </View>

          <View style={card}>
            <Text style={{fontSize:14,fontWeight:'700',color:C.text,marginBottom:10}}>🛒 Articles ({order.items?.reduce((a,i)=>a+i.qty,0)})</Text>
            {order.items?.map((item,i)=>(
              <View key={i} style={{flexDirection:'row',justifyContent:'space-between',marginBottom:6,...(i<order.items.length-1&&{borderBottomWidth:1,borderColor:C.border,paddingBottom:8,marginBottom:8})}}>
                <View style={{flex:1}}><Text style={{fontSize:14,color:C.text}}>{item.qty}× {item.name}</Text>{item.notes?<Text style={{fontSize:11,color:C.textDim,fontStyle:'italic',marginTop:2}}>📝 {item.notes}</Text>:null}</View>
                <Text style={{fontSize:14,color:C.primary,fontWeight:'600'}}>{(item.price*item.qty).toFixed(2)} DT</Text>
              </View>
            ))}
            <View style={{flexDirection:'row',justifyContent:'space-between',borderTopWidth:1,borderColor:C.border,paddingTop:8,marginTop:6}}>
              <Text style={{fontSize:15,fontWeight:'800',color:C.text}}>Total</Text>
              <Text style={{fontSize:16,fontWeight:'800',color:C.primary}}>{order.totalPrice?.toFixed(2)} DT</Text>
            </View>
            {order.notes&&<Text style={{fontSize:13,color:C.textDim,fontStyle:'italic',marginTop:8}}>📝 {order.notes}</Text>}
          </View>

          {next&&<TouchableOpacity style={{backgroundColor:C.primary,borderRadius:12,paddingVertical:18,alignItems:'center',marginTop:4,opacity:updating?0.6:1}} onPress={handleStatusUpdate} disabled={updating}><Text style={{color:C.bg,fontWeight:'800',fontSize:16}}>{updating?'⏳ Mise à jour...':next.label}</Text></TouchableOpacity>}
          {order.status==='LIVREE'&&<View style={{alignItems:'center',backgroundColor:C.primary+'15',borderRadius:14,padding:20,marginTop:8,borderWidth:1,borderColor:C.primary+'30'}}><Text style={{fontSize:36,marginBottom:8}}>🎉</Text><Text style={{fontSize:18,fontWeight:'800',color:C.primary,marginBottom:4}}>Livraison terminée !</Text><Text style={{fontSize:13,color:C.textMuted}}>Merci pour cette livraison</Text></View>}
          <View style={{height:20}} />
        </ScrollView>
      ) : (
        <ChatPanel orderId={orderId} currentUserId={user?._id} historyEndpoint={`/delivery/orders/${orderId}/chat`} />
      )}
    </View>
  );
}
