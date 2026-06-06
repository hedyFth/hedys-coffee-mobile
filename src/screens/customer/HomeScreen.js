import React, {useEffect, useState, useRef} from 'react';
import {View, Text, ScrollView, TouchableOpacity, FlatList, RefreshControl, Animated} from 'react-native';
import {useColors} from '../../theme';
import api from '../../api';
import ProductCard from '../../components/ProductCard';
import {ProductCardSkeleton} from '../../components/Skeleton';
import {useCartStore} from '../../store/cartStore';
import {useAuthStore} from '../../store/authStore';
import {showToast} from '../../components/Toast';

export default function HomeScreen({navigation}) {
  const C = useColors();
  const user = useAuthStore(s => s.user);
  const addItem = useCartStore(s => s.addItem);
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const heroFade = useRef(new Animated.Value(0)).current;
  const heroSlide = useRef(new Animated.Value(30)).current;
  const catFade = useRef(new Animated.Value(0)).current;
  const prodFade = useRef(new Animated.Value(0)).current;

  const animateIn = () => {
    Animated.stagger(200, [
      Animated.parallel([Animated.timing(heroFade, {toValue: 1, duration: 600, useNativeDriver: true}), Animated.spring(heroSlide, {toValue: 0, useNativeDriver: true, tension: 50, friction: 8})]),
      Animated.timing(catFade, {toValue: 1, duration: 400, useNativeDriver: true}),
      Animated.timing(prodFade, {toValue: 1, duration: 400, useNativeDriver: true}),
    ]).start();
  };

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([api.get('/products?featured=true&limit=6'), api.get('/categories')]);
      setFeatured(prodRes.data.products || []); setCategories(catRes.data.categories || []);
    } catch {}
    setLoading(false); setRefreshing(false); animateIn();
  };

  useEffect(() => { fetchData(); }, []);
  const onRefresh = () => { setRefreshing(true); fetchData(); };
  const handleAddToCart = (product) => { addItem(product); showToast(`${product.name} ajouté au panier`, 'cart'); };
  const getGreeting = () => { const h = new Date().getHours(); if (h < 12) return 'Bonjour'; if (h < 18) return 'Bon après-midi'; return 'Bonsoir'; };

  if (loading) {
    return (
      <ScrollView style={{flex: 1, backgroundColor: C.bg}}>
        <View style={{padding: 24, paddingTop: 20, paddingBottom: 28, backgroundColor: C.surface, borderBottomLeftRadius: 24, borderBottomRightRadius: 24}}>
          <View style={{height: 14, width: 180, backgroundColor: C.surface3, borderRadius: 7, marginBottom: 8}} />
          <View style={{height: 30, width: '90%', backgroundColor: C.surface3, borderRadius: 8, marginBottom: 6}} />
          <View style={{height: 30, width: '60%', backgroundColor: C.surface3, borderRadius: 8, marginBottom: 18}} />
          <View style={{height: 44, width: 140, backgroundColor: C.surface3, borderRadius: 10}} />
        </View>
        <View style={{padding: 16}}><View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between'}}>{[1,2,3,4].map(i => <ProductCardSkeleton key={i} />)}</View></View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{flex: 1, backgroundColor: C.bg}} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} colors={[C.primary]} progressBackgroundColor={C.surface} />}>
      <Animated.View style={{padding: 24, paddingTop: 20, paddingBottom: 28, backgroundColor: C.surface, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, borderBottomWidth: 1, borderColor: C.border, opacity: heroFade, transform: [{translateY: heroSlide}]}}>
        <Text style={{fontSize: 14, color: C.textMuted, marginBottom: 6}}>{getGreeting()}{user?.name ? `, ${user.name.split(' ')[0]}` : ''} 👋</Text>
        <Text style={{fontSize: 28, fontWeight: '800', color: C.text, lineHeight: 36, marginBottom: 6}}>Trouvez votre café{'\n'}parfait</Text>
        <Text style={{fontSize: 13, color: C.textDim, marginBottom: 18}}>Découvrez nos {featured.length > 0 ? `${featured.length} produits populaires` : 'délicieux cafés'}</Text>
        <TouchableOpacity style={{backgroundColor: C.primary, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 10, alignSelf: 'flex-start', shadowColor: C.primary, shadowOffset: {width: 0, height: 4}, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6}} onPress={() => navigation.navigate('Menu')} activeOpacity={0.8}>
          <Text style={{color: C.bg, fontWeight: '700', fontSize: 14}}>Explorer le menu →</Text>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View style={{flexDirection: 'row', paddingHorizontal: 16, marginTop: 16, gap: 8, opacity: catFade}}>
        {[{n: categories.length, l: 'Catégories'}, {n: `${featured.length}+`, l: 'Produits'}, {n: '5', l: 'DT livraison'}].map((s, i) => (
          <View key={i} style={{flex: 1, backgroundColor: C.surface, borderRadius: 12, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: C.border}}>
            <Text style={{fontSize: 20, fontWeight: '800', color: C.primary}}>{s.n}</Text>
            <Text style={{fontSize: 10, color: C.textDim, marginTop: 2, fontWeight: '600'}}>{s.l}</Text>
          </View>
        ))}
      </Animated.View>

      {categories.length > 0 && (
        <Animated.View style={{marginTop: 24, opacity: catFade}}>
          <Text style={{fontSize: 18, fontWeight: '700', color: C.text, paddingHorizontal: 16, marginBottom: 12}}>📂 Catégories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 16}}>
            {categories.map(cat => (
              <TouchableOpacity key={cat._id} style={{backgroundColor: C.surface2, borderRadius: 14, padding: 14, marginRight: 10, alignItems: 'center', width: 90, borderWidth: 1, borderColor: C.border}} onPress={() => navigation.navigate('Menu', {categoryId: cat._id})} activeOpacity={0.7}>
                <View style={{width: 44, height: 44, borderRadius: 22, backgroundColor: C.primary+'20', alignItems: 'center', justifyContent: 'center', marginBottom: 8}}>
                  <Text style={{fontSize: 22}}>☕</Text>
                </View>
                <Text style={{fontSize: 11, color: C.text, fontWeight: '600', textAlign: 'center'}} numberOfLines={1}>{cat.name}</Text>
                <Text style={{fontSize: 10, color: C.textDim, marginTop: 2}}>{cat.productCount || ''}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      )}

      {featured.length > 0 && (
        <Animated.View style={{marginTop: 24, opacity: prodFade}}>
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginBottom: 12}}>
            <Text style={{fontSize: 18, fontWeight: '700', color: C.text}}>⭐ Populaires</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Menu')} activeOpacity={0.7}><Text style={{color: C.primary, fontSize: 13, fontWeight: '600'}}>Voir tout →</Text></TouchableOpacity>
          </View>
          <FlatList data={featured} keyExtractor={item => item._id} numColumns={2} scrollEnabled={false} contentContainerStyle={{paddingHorizontal: 10}}
            renderItem={({item}) => <ProductCard product={item} onPress={() => navigation.navigate('Product', {productId: item._id})} onAdd={() => handleAddToCart(item)} />} />
        </Animated.View>
      )}
      <View style={{height: 30}} />
    </ScrollView>
  );
}
