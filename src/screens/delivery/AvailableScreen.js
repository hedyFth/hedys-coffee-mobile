import React, {useEffect, useState, useCallback} from 'react';
import {View, Text, FlatList, TouchableOpacity, RefreshControl} from 'react-native';
import {useColors} from '../../theme';
import {alertError, alertSuccess, alertConfirm, showAlert} from '../../components/Toast';
import api from '../../api';
import {showToast} from '../../components/Toast';

function getTimeSince(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'À l\'instant';
  if (mins < 60) return `${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}j`;
}

export default function AvailableScreen() {
  const C = useColors();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [claiming, setClaiming] = useState(null);

  const fetchOrders = useCallback(async () => {
    try { const {data} = await api.get('/delivery/orders/available'); setOrders(data.orders || []); } catch {}
    setLoading(false); setRefreshing(false);
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);
  const onRefresh = () => { setRefreshing(true); fetchOrders(); };

  const handleClaim = async (order) => {
    alertConfirm(
      'Prendre cette commande ?',
      `${order.orderCode}\n${order.address||'Pas d\'adresse'}\n\nTotal : ${order.totalPrice?.toFixed(2)} DT`,
      async () => {
        setClaiming(order._id);
        try { await api.patch(`/delivery/orders/${order._id}/claim`); showToast(`Commande ${order.orderCode} prise en charge !`, 'success'); setOrders(prev => prev.filter(o => o._id !== order._id)); }
        catch (err) { showToast(err.response?.data?.message || 'Impossible de prendre la commande', 'error'); fetchOrders(); }
        finally { setClaiming(null); }
      },
    );
  };

  if (loading) return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:C.bg}}><Text style={{fontSize:36,marginBottom:12}}>🔍</Text><Text style={{color:C.textMuted,fontSize:14}}>Recherche de commandes...</Text></View>;

  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      {orders.length > 0 && (
        <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:16,paddingVertical:10,borderBottomWidth:1,borderColor:C.border,backgroundColor:C.surface}}>
          <Text style={{fontSize:13,color:C.textMuted,fontWeight:'600'}}>{orders.length} commande{orders.length>1?'s':''} disponible{orders.length>1?'s':''}</Text>
          <TouchableOpacity onPress={onRefresh}><Text style={{fontSize:12,color:C.primary,fontWeight:'600'}}>🔄 Actualiser</Text></TouchableOpacity>
        </View>
      )}
      <FlatList data={orders} keyExtractor={i=>i._id} contentContainerStyle={{padding:16,paddingBottom:20}}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} colors={[C.primary]} progressBackgroundColor={C.surface} />}
        renderItem={({item}) => {
          const cnt = item.items?.reduce((a,i)=>a+i.qty,0)||0;
          return (
            <View style={{backgroundColor:C.surface,borderRadius:14,padding:14,marginBottom:12,borderWidth:1,borderColor:C.border}}>
              <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                <View style={{flex:1}}>
                  <View style={{flexDirection:'row',alignItems:'center',gap:8,marginBottom:3}}>
                    <Text style={{fontSize:16,fontWeight:'800',color:C.primary}}>{item.orderCode}</Text>
                    <View style={{backgroundColor:C.surface3,paddingHorizontal:6,paddingVertical:2,borderRadius:4}}><Text style={{fontSize:10,color:C.textDim,fontWeight:'600'}}>⏱ {getTimeSince(item.createdAt)}</Text></View>
                  </View>
                  <Text style={{fontSize:13,color:C.textMuted}}>👤 {item.customerName}</Text>
                </View>
                <Text style={{fontSize:18,fontWeight:'800',color:C.primary}}>{item.totalPrice?.toFixed(2)} DT</Text>
              </View>
              {item.address?<View style={{flexDirection:'row',alignItems:'flex-start',gap:6,marginBottom:10,backgroundColor:C.surface2,padding:10,borderRadius:10}}><Text style={{fontSize:14,marginTop:1}}>📍</Text><Text style={{fontSize:13,color:C.textMuted,flex:1,lineHeight:19}} numberOfLines={2}>{item.address}</Text></View>:null}
              <View style={{flexDirection:'row',gap:8,marginBottom:12,flexWrap:'wrap'}}>
                <View style={{backgroundColor:C.surface2,paddingHorizontal:8,paddingVertical:4,borderRadius:6,borderWidth:1,borderColor:C.border}}><Text style={{fontSize:11,color:C.textDim,fontWeight:'600'}}>🛒 {cnt} article{cnt>1?'s':''}</Text></View>
                {item.deliveryFee>0&&<View style={{backgroundColor:C.surface2,paddingHorizontal:8,paddingVertical:4,borderRadius:6,borderWidth:1,borderColor:C.border}}><Text style={{fontSize:11,color:C.textDim,fontWeight:'600'}}>🚴 {item.deliveryFee?.toFixed(2)} DT</Text></View>}
                {item.notes&&<View style={{backgroundColor:C.surface2,paddingHorizontal:8,paddingVertical:4,borderRadius:6,borderWidth:1,borderColor:C.border}}><Text style={{fontSize:11,color:C.textDim,fontWeight:'600'}}>📝 Notes</Text></View>}
              </View>
              <TouchableOpacity style={{backgroundColor:C.primary,borderRadius:10,paddingVertical:14,alignItems:'center',opacity:claiming===item._id?0.6:1}} onPress={()=>handleClaim(item)} disabled={claiming===item._id}>
                <Text style={{color:C.bg,fontWeight:'800',fontSize:14}}>{claiming===item._id?'⏳ Prise en charge...':'✋ Prendre cette commande'}</Text>
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={<View style={{alignItems:'center',padding:40}}><Text style={{fontSize:48,marginBottom:12}}>✅</Text><Text style={{fontSize:18,fontWeight:'700',color:C.text,marginBottom:6}}>Aucune commande disponible</Text><Text style={{fontSize:13,color:C.textMuted}}>Tirez vers le bas pour actualiser</Text></View>}
      />
    </View>
  );
}
