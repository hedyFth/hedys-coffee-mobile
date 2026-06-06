import React, {useEffect, useState, useCallback} from 'react';
import {View, Text, FlatList, TouchableOpacity, RefreshControl} from 'react-native';
import {useColors} from '../../theme';
import {alertError, alertSuccess, alertConfirm, showAlert} from '../../components/Toast';
import api from '../../api';
import StatusBadge from '../../components/StatusBadge';
import {OrderCardSkeleton} from '../../components/Skeleton';

export default function MyDeliveriesScreen({navigation}) {
  const C = useColors();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('active');

  const fetchOrders = useCallback(async () => {
    try {
      const [activeRes, deliveredRes, cancelledRes] = await Promise.all([
        api.get('/delivery/orders'), api.get('/delivery/orders', {params: {status: 'LIVREE'}}), api.get('/delivery/orders', {params: {status: 'ANNULEE'}}),
      ]);
      setOrders([...(activeRes.data.orders||[]), ...(deliveredRes.data.orders||[]), ...(cancelledRes.data.orders||[])]);
    } catch { alertError('Erreur', 'Impossible de charger.'); }
    setLoading(false); setRefreshing(false);
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);
  const onRefresh = () => { setRefreshing(true); fetchOrders(); };
  const active = orders.filter(o => !['LIVREE','ANNULEE'].includes(o.status));
  const done = orders.filter(o => ['LIVREE','ANNULEE'].includes(o.status));
  const displayOrders = filter==='active'?active:filter==='done'?done:orders;
  const getIcon = s => ({EN_ATTENTE:'⏳',EN_PREPARATION:'👨‍🍳',EN_LIVRAISON:'🚴',LIVREE:'✅',ANNULEE:'❌'}[s]||'📦');

  if (loading) return <View style={{flex:1,backgroundColor:C.bg,padding:16}}>{[1,2,3].map(i=><OrderCardSkeleton key={i} />)}</View>;

  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <View style={{flexDirection:'row',paddingHorizontal:16,paddingVertical:10,gap:8,borderBottomWidth:1,borderColor:C.border,backgroundColor:C.surface}}>
        {[{key:'active',label:`En cours (${active.length})`},{key:'done',label:`Terminées (${done.length})`},{key:'all',label:`Toutes (${orders.length})`}].map(f=>(
          <TouchableOpacity key={f.key} style={{flex:1,paddingVertical:7,borderRadius:8,alignItems:'center',borderWidth:1,backgroundColor:filter===f.key?C.primary+'20':C.surface2,borderColor:filter===f.key?C.primary:C.border}} onPress={()=>setFilter(f.key)}>
            <Text style={{fontSize:11,fontWeight:filter===f.key?'700':'600',color:filter===f.key?C.primary:C.textDim}}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList data={displayOrders} keyExtractor={i=>i._id} contentContainerStyle={{padding:16,paddingBottom:20}}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} colors={[C.primary]} progressBackgroundColor={C.surface} />}
        renderItem={({item}) => {
          const cnt = item.items?.reduce((a,i)=>a+i.qty,0)||0;
          return (
            <TouchableOpacity style={{backgroundColor:C.surface,borderRadius:14,padding:14,marginBottom:10,borderWidth:1,borderColor:C.border}} onPress={()=>navigation.navigate('DeliveryDetail',{orderId:item._id,order:item})}>
              <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
                <View style={{flex:1}}>
                  <View style={{flexDirection:'row',alignItems:'center',gap:6,marginBottom:3}}><Text style={{fontSize:16}}>{getIcon(item.status)}</Text><Text style={{fontSize:16,fontWeight:'800',color:C.primary}}>{item.orderCode}</Text></View>
                  <Text style={{fontSize:13,color:C.textMuted,marginBottom:2}}>👤 {item.customerName}</Text>
                  {item.address?<Text style={{fontSize:12,color:C.textDim}} numberOfLines={1}>📍 {item.address}</Text>:null}
                </View>
                <StatusBadge status={item.status} />
              </View>
              <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
                <View style={{backgroundColor:C.surface2,paddingHorizontal:8,paddingVertical:3,borderRadius:6,borderWidth:1,borderColor:C.border}}><Text style={{fontSize:11,color:C.textDim,fontWeight:'600'}}>🛒 {cnt}</Text></View>
                <Text style={{fontSize:16,fontWeight:'800',color:C.text}}>{item.totalPrice?.toFixed(2)} DT</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={<View style={{alignItems:'center',padding:40}}><Text style={{fontSize:48,marginBottom:12}}>🚴</Text><Text style={{fontSize:18,fontWeight:'700',color:C.text,marginBottom:6}}>{filter==='active'?'Aucune livraison en cours':filter==='done'?'Aucune terminée':'Aucune livraison'}</Text><Text style={{fontSize:13,color:C.textMuted,textAlign:'center'}}>{filter==='active'?'Consultez "Disponibles"':'Vos livraisons apparaîtront ici'}</Text></View>}
      />
    </View>
  );
}
