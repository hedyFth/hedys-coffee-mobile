import React, {useEffect, useState, useRef} from 'react';
import {View, Text, Image, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Animated} from 'react-native';
import {useColors} from '../../theme';
import api from '../../api';
import {API_BASE_URL} from '../../config';
import {useCartStore} from '../../store/cartStore';
import {useAuthStore} from '../../store/authStore';
import ReviewsList from '../../components/ReviewsList';
import {showToast} from '../../components/Toast';

function getImageUri(image) { if (!image) return null; if (image.startsWith('http')) return image; return `${API_BASE_URL}${image}`; }

export default function ProductScreen({route, navigation}) {
  const C = useColors();
  const {productId} = route.params;
  const addItem = useCartStore(s => s.addItem);
  const user = useAuthStore(s => s.user);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState('');
  const [imageLoaded, setImageLoaded] = useState(false);
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(40)).current;
  const btnScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    api.get(`/products/${productId}`).then(r => { setProduct(r.data.product); Animated.parallel([Animated.timing(fadeIn, {toValue: 1, duration: 500, useNativeDriver: true}), Animated.spring(slideUp, {toValue: 0, useNativeDriver: true, tension: 50, friction: 8})]).start(); }).catch(() => showToast('Produit non trouvé', 'error')).finally(() => setLoading(false));
  }, [productId]);

  const handleAdd = () => {
    if (!product) return;
    Animated.sequence([Animated.timing(btnScale, {toValue: 0.95, duration: 80, useNativeDriver: true}), Animated.spring(btnScale, {toValue: 1, useNativeDriver: true, tension: 300, friction: 10})]).start();
    addItem(product, notes.trim(), qty); showToast(`${qty}× ${product.name} ajouté au panier`, 'cart');
  };

  if (loading) return <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg}}><ActivityIndicator size="large" color={C.primary} /><Text style={{color: C.textDim, marginTop: 12, fontSize: 13}}>Chargement...</Text></View>;
  if (!product) return <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg}}><Text style={{fontSize: 48, marginBottom: 12}}>😕</Text><Text style={{color: C.textMuted, fontSize: 16, fontWeight: '600'}}>Produit introuvable</Text></View>;

  const uri = getImageUri(product.image);
  const total = (product.price * qty).toFixed(2);

  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <ScrollView style={{flex: 1}}>
        <View style={{height: 280, backgroundColor: C.surface3}}>
          {uri ? (<>{!imageLoaded && <View style={{width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface3}}><ActivityIndicator size="small" color={C.primary} /></View>}<Image source={{uri}} style={[{width: '100%', height: '100%', resizeMode: 'cover'}, !imageLoaded && {position: 'absolute', opacity: 0}]} onLoad={() => setImageLoaded(true)} /></>) : (<View style={{width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface3}}><Text style={{fontSize: 60}}>☕</Text></View>)}
          {product.isFeatured && <View style={{position: 'absolute', top: 12, left: 12, backgroundColor: C.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8}}><Text style={{color: '#fff', fontSize: 12, fontWeight: '700'}}>⭐ Populaire</Text></View>}
        </View>
        <Animated.View style={{padding: 20, paddingBottom: 100, opacity: fadeIn, transform: [{translateY: slideUp}]}}>
          <Text style={{fontSize: 12, color: C.primary, fontWeight: '600', marginBottom: 4}}>{product.category?.name || ''}</Text>
          <Text style={{fontSize: 26, fontWeight: '800', color: C.text, marginBottom: 8}}>{product.name}</Text>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14}}>
            <Text style={{fontSize: 24, fontWeight: '800', color: C.primary}}>{product.price?.toFixed(2)} DT</Text>
            {product.isFeatured && <Text style={{fontSize: 12, color: '#f59e0b', fontWeight: '700', backgroundColor: '#f59e0b20', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6}}>🔥 Best seller</Text>}
          </View>
          <Text style={{fontSize: 14, color: C.textMuted, lineHeight: 22, marginBottom: 16}}>{product.description}</Text>
          {product.tags?.length > 0 && <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 20}}>{product.tags.map((tag, i) => <View key={i} style={{backgroundColor: C.surface3, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8}}><Text style={{fontSize: 11, color: C.textMuted, fontWeight: '600'}}>{tag}</Text></View>)}</View>}
          <Text style={{fontSize: 13, fontWeight: '600', color: C.textMuted, marginBottom: 8}}>📝 Notes (optionnel)</Text>
          <TextInput style={{backgroundColor: C.surface2, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: C.text, fontSize: 14, borderWidth: 1, borderColor: C.border, marginBottom: 16, minHeight: 50}} placeholder="Ex: sans sucre, extra mousse..." placeholderTextColor={C.textDim} value={notes} onChangeText={setNotes} multiline />
          <Text style={{fontSize: 13, fontWeight: '600', color: C.textMuted, marginBottom: 8}}>📦 Quantité</Text>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24}}>
            <TouchableOpacity style={{width: 44, height: 44, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border, opacity: qty <= 1 ? 0.4 : 1}} onPress={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1}><Text style={{fontSize: 22, color: qty <= 1 ? C.textDim : C.text, fontWeight: '700'}}>−</Text></TouchableOpacity>
            <View style={{minWidth: 44, height: 44, borderRadius: 12, backgroundColor: C.primary+'15', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderWidth: 1, borderColor: C.primary+'40'}}><Text style={{fontSize: 20, fontWeight: '800', color: C.primary}}>{qty}</Text></View>
            <TouchableOpacity style={{width: 44, height: 44, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border}} onPress={() => setQty(q => q + 1)}><Text style={{fontSize: 22, color: C.text, fontWeight: '700'}}>+</Text></TouchableOpacity>
          </View>
          <View style={{marginTop: 28, paddingTop: 20, borderTopWidth: 1, borderColor: C.border}}>
            <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12}}>
              <Text style={{fontSize: 18, fontWeight: '800', color: C.text}}>⭐ Avis clients</Text>
              {user && <TouchableOpacity style={{backgroundColor: C.primary+'20', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: C.primary+'40'}} onPress={() => navigation.navigate('Review', {productId: product._id, productName: product.name})}><Text style={{fontSize: 12, fontWeight: '700', color: C.primary}}>Donner un avis</Text></TouchableOpacity>}
            </View>
            <ReviewsList productId={product._id} />
          </View>
        </Animated.View>
      </ScrollView>
      <View style={{position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingBottom: 20, backgroundColor: C.surface, borderTopWidth: 1, borderColor: C.border, shadowColor: '#000', shadowOffset: {width: 0, height: -4}, shadowOpacity: 0.2, shadowRadius: 8, elevation: 12}}>
        <View style={{alignItems: 'center', minWidth: 70}}><Text style={{fontSize: 10, color: C.textDim, fontWeight: '600'}}>Total</Text><Text style={{fontSize: 18, fontWeight: '800', color: C.primary}}>{total} DT</Text></View>
        <Animated.View style={{flex: 1, transform: [{scale: btnScale}]}}><TouchableOpacity style={{backgroundColor: C.primary, borderRadius: 12, paddingVertical: 16, alignItems: 'center', shadowColor: C.primary, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6}} onPress={handleAdd} activeOpacity={0.8}><Text style={{color: C.bg, fontWeight: '800', fontSize: 16}}>🛒 Ajouter au panier</Text></TouchableOpacity></Animated.View>
      </View>
    </View>
  );
}
