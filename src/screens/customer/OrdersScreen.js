import React, {useEffect, useState, useCallback} from 'react';
import {View, Text, FlatList, TouchableOpacity, RefreshControl} from 'react-native';
import {useColors, STATUS_COLORS, STATUS_LABELS} from '../../theme';
import api from '../../api';
import StatusBadge from '../../components/StatusBadge';
import {OrderCardSkeleton} from '../../components/Skeleton';

export default function OrdersScreen({navigation}) {
  const C = useColors();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');

  const fetchOrders = useCallback(async () => {
    try { const {data} = await api.get('/orders/my?limit=100'); setOrders(data.orders || []); } catch {}
    setLoading(false); setRefreshing(false);
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);
  const onRefresh = () => { setRefreshing(true); fetchOrders(); };

  const filteredOrders = orders.filter(o => {
    if (filter === 'active') return !['LIVREE', 'ANNULEE'].includes(o.status);
    if (filter === 'done') return ['LIVREE', 'ANNULEE'].includes(o.status);
    return true;
  });
  const activeCount = orders.filter(o => !['LIVREE', 'ANNULEE'].includes(o.status)).length;
  const doneCount = orders.filter(o => ['LIVREE', 'ANNULEE'].includes(o.status)).length;
  const getStatusIcon = (s) => ({EN_ATTENTE:'⏳',EN_PREPARATION:'👨‍🍳',EN_LIVRAISON:'🚴',LIVREE:'✅',ANNULEE:'❌'}[s]||'📦');

  if (loading) return <View style={{flex: 1, backgroundColor: C.bg, padding: 16}}>{[1,2,3,4].map(i => <OrderCardSkeleton key={i} />)}</View>;

  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      {orders.length > 0 && (
        <View style={{flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 8, borderBottomWidth: 1, borderColor: C.border, backgroundColor: C.surface}}>
          {[{key:'all',label:`Toutes (${orders.length})`},{key:'active',label:`En cours (${activeCount})`},{key:'done',label:`Terminées (${doneCount})`}].map(f => (
            <TouchableOpacity key={f.key} style={{flex: 1, paddingVertical: 7, borderRadius: 8, alignItems: 'center', borderWidth: 1, backgroundColor: filter===f.key ? C.primary+'20' : C.surface2, borderColor: filter===f.key ? C.primary : C.border}} onPress={() => setFilter(f.key)}>
              <Text style={{fontSize: 11, fontWeight: filter===f.key ? '700' : '600', color: filter===f.key ? C.primary : C.textDim}}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      <FlatList data={filteredOrders} keyExtractor={i => i._id} contentContainerStyle={{padding: 16, paddingBottom: 20}}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} colors={[C.primary]} progressBackgroundColor={C.surface} />}
        renderItem={({item}) => {
          const cnt = item.items?.reduce((a,i)=>a+i.qty,0)||0;
          return (
            <TouchableOpacity style={{backgroundColor: C.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border}} onPress={() => navigation.navigate('OrderDetail', {orderId: item._id})}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12}}>
                <View style={{flex: 1}}>
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3}}><Text style={{fontSize: 16}}>{getStatusIcon(item.status)}</Text><Text style={{fontSize: 16, fontWeight: '800', color: C.primary}}>{item.orderCode}</Text></View>
                  <Text style={{fontSize: 12, color: C.textDim}}>{new Date(item.createdAt).toLocaleDateString('fr-FR', {day:'2-digit',month:'long',year:'numeric'})} · {new Date(item.createdAt).toLocaleTimeString('fr-FR', {hour:'2-digit',minute:'2-digit'})}</Text>
                </View>
                <StatusBadge status={item.status} />
              </View>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                <View style={{flexDirection: 'row', gap: 6}}>
                  <View style={{backgroundColor: C.surface2, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, borderColor: C.border}}><Text style={{fontSize: 11, color: C.textMuted, fontWeight: '600'}}>🛒 {cnt} article{cnt>1?'s':''}</Text></View>
                  <View style={{backgroundColor: C.surface2, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, borderColor: C.border}}><Text style={{fontSize: 11, color: C.textMuted, fontWeight: '600'}}>{item.deliveryType==='RETRAIT'?'🏠 Retrait':'🚴 Livraison'}</Text></View>
                </View>
                <Text style={{fontSize: 16, fontWeight: '800', color: C.text}}>{item.totalPrice?.toFixed(2)} DT</Text>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={<View style={{alignItems: 'center', padding: 40}}><Text style={{fontSize: 48, marginBottom: 12}}>📦</Text><Text style={{fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 6}}>{filter==='active'?'Aucune commande en cours':filter==='done'?'Aucune commande terminée':'Aucune commande'}</Text><Text style={{fontSize: 13, color: C.textMuted, textAlign: 'center'}}>{filter==='all'?'Passez votre première commande':'Changez de filtre'}</Text></View>}
      />
    </View>
  );
}
