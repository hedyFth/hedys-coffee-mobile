import React from 'react';
import {View, Text, FlatList, TouchableOpacity, Image} from 'react-native';
import {useColors} from '../../theme';
import {useCartStore} from '../../store/cartStore';
import {API_BASE_URL} from '../../config';
import {showToast} from '../../components/Toast';

function getImageUri(img) {
  if (!img) return null;
  return img.startsWith('http') ? img : `${API_BASE_URL}${img}`;
}

function CartItem({item, removeItem, updateQty, C}) {
  const uri = getImageUri(item.image);
  return (
    <View style={{backgroundColor: C.surface, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border}}>
      <View style={{flexDirection: 'row', marginBottom: 12}}>
        {uri ? <Image source={{uri}} style={{width: 60, height: 60, borderRadius: 10, marginRight: 12}} />
             : <View style={{width: 60, height: 60, borderRadius: 10, marginRight: 12, backgroundColor: C.surface3, alignItems: 'center', justifyContent: 'center'}}><Text style={{fontSize: 20}}>☕</Text></View>}
        <View style={{flex: 1}}>
          <Text style={{fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 3}} numberOfLines={1}>{item.name}</Text>
          {item.notes ? <Text style={{fontSize: 11, color: C.textDim, fontStyle: 'italic', marginBottom: 3}} numberOfLines={1}>📝 {item.notes}</Text> : null}
          <Text style={{fontSize: 13, color: C.primary, fontWeight: '600'}}>{item.price.toFixed(2)} DT</Text>
        </View>
        <TouchableOpacity onPress={() => { removeItem(item.productId); showToast(`${item.name} retiré`, 'info'); }} style={{padding: 4}}><Text style={{fontSize: 16}}>🗑️</Text></TouchableOpacity>
      </View>
      <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 8}}>
          <TouchableOpacity style={{width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, backgroundColor: item.qty <= 1 ? C.error+'15' : C.surface2, borderColor: item.qty <= 1 ? C.error+'40' : C.border}}
            onPress={() => { if (item.qty <= 1) { removeItem(item.productId); showToast(`${item.name} retiré`, 'info'); } else updateQty(item.productId, item.qty - 1); }}>
            <Text style={{fontSize: 16, color: item.qty <= 1 ? C.error : C.text, fontWeight: '700'}}>{item.qty <= 1 ? '🗑' : '−'}</Text>
          </TouchableOpacity>
          <View style={{minWidth: 36, height: 34, borderRadius: 10, backgroundColor: C.primary+'15', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, borderWidth: 1, borderColor: C.primary+'30'}}>
            <Text style={{fontSize: 15, fontWeight: '800', color: C.primary}}>{item.qty}</Text>
          </View>
          <TouchableOpacity style={{width: 34, height: 34, borderRadius: 10, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border}}
            onPress={() => updateQty(item.productId, item.qty + 1)}>
            <Text style={{fontSize: 16, color: C.text, fontWeight: '700'}}>+</Text>
          </TouchableOpacity>
        </View>
        <View style={{alignItems: 'flex-end'}}>
          <Text style={{fontSize: 10, color: C.textDim, marginBottom: 2}}>Sous-total</Text>
          <Text style={{fontSize: 16, fontWeight: '800', color: C.primary}}>{(item.price * item.qty).toFixed(2)} DT</Text>
        </View>
      </View>
    </View>
  );
}

export default function CartScreen({navigation}) {
  const C = useColors();
  const items = useCartStore(s => s.items);
  const removeItem = useCartStore(s => s.removeItem);
  const updateQty = useCartStore(s => s.updateQty);
  const clearCart = useCartStore(s => s.clearCart);
  const subtotal = useCartStore(s => s.getSubtotal)();
  const deliveryFee = useCartStore(s => s.getDeliveryFee)();
  const totalItems = useCartStore(s => s.getTotalItems)();

  if (items.length === 0) {
    return (
      <View style={{flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', padding: 30}}>
        <Text style={{fontSize: 64, marginBottom: 16}}>🛒</Text>
        <Text style={{fontSize: 20, fontWeight: '700', color: C.text, marginBottom: 8}}>Votre panier est vide</Text>
        <Text style={{fontSize: 13, color: C.textMuted, marginBottom: 24, textAlign: 'center'}}>Explorez notre menu</Text>
        <TouchableOpacity style={{backgroundColor: C.primary, paddingVertical: 14, paddingHorizontal: 28, borderRadius: 12}} onPress={() => navigation.navigate('HomeTab')}>
          <Text style={{color: C.bg, fontWeight: '700', fontSize: 15}}>Explorer le menu →</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderColor: C.border, backgroundColor: C.surface}}>
        <Text style={{fontSize: 13, color: C.textMuted, fontWeight: '600'}}>{totalItems} article{totalItems > 1 ? 's' : ''}</Text>
        <TouchableOpacity onPress={() => { clearCart(); showToast('Panier vidé', 'info'); }}><Text style={{fontSize: 12, color: C.error, fontWeight: '700'}}>Vider tout</Text></TouchableOpacity>
      </View>
      <FlatList data={items} keyExtractor={i => i.productId} renderItem={({item}) => <CartItem item={item} removeItem={removeItem} updateQty={updateQty} C={C} />} contentContainerStyle={{padding: 16, paddingBottom: 8}} />
      <View style={{backgroundColor: C.surface, padding: 20, borderTopWidth: 1, borderColor: C.border, elevation: 10}}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8}}><Text style={{fontSize: 14, color: C.textMuted}}>Sous-total</Text><Text style={{fontSize: 14, color: C.text, fontWeight: '600'}}>{subtotal.toFixed(2)} DT</Text></View>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8}}><Text style={{fontSize: 14, color: C.textMuted}}>🚴 Livraison</Text><Text style={{fontSize: 14, color: C.text, fontWeight: '600'}}>{deliveryFee.toFixed(2)} DT</Text></View>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border, paddingTop: 10, marginTop: 4, marginBottom: 16}}>
          <Text style={{fontSize: 16, fontWeight: '800', color: C.text}}>Total</Text>
          <Text style={{fontSize: 20, fontWeight: '800', color: C.primary}}>{(subtotal + deliveryFee).toFixed(2)} DT</Text>
        </View>
        <TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center'}} onPress={() => navigation.navigate('Checkout')}>
          <Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>Commander — {(subtotal + deliveryFee).toFixed(2)} DT →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
