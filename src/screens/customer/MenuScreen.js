import React, {useEffect, useState, useMemo, useRef, useCallback} from 'react';
import {View, Text, TextInput, FlatList, TouchableOpacity, ActivityIndicator, Animated} from 'react-native';
import {useColors} from '../../theme';
import api from '../../api';
import ProductCard from '../../components/ProductCard';
import {ProductCardSkeleton} from '../../components/Skeleton';
import {useCartStore} from '../../store/cartStore';
import {showToast} from '../../components/Toast';

export default function MenuScreen({navigation, route}) {
  const C = useColors();
  const addItem = useCartStore(s => s.addItem);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(route.params?.categoryId || null);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('');
  const listFade = useRef(new Animated.Value(0)).current;

  useEffect(() => { const t = setTimeout(() => setDebouncedSearch(search), 400); return () => clearTimeout(t); }, [search]);
  useEffect(() => { api.get('/categories').then(r => setCategories(r.data.categories || [])).catch(() => {}); }, []);
  useEffect(() => {
    setLoading(true); listFade.setValue(0);
    const params = new URLSearchParams({limit: '100'});
    if (activeCategory) params.set('category', activeCategory);
    if (debouncedSearch) params.set('search', debouncedSearch);
    api.get(`/products?${params}`).then(r => { setProducts(r.data.products || []); Animated.timing(listFade, {toValue: 1, duration: 300, useNativeDriver: true}).start(); }).catch(() => {}).finally(() => setLoading(false));
  }, [activeCategory, debouncedSearch]);

  const filtered = useMemo(() => {
    let result = [...products];
    switch (sortBy) { case 'price_asc': result.sort((a, b) => a.price - b.price); break; case 'price_desc': result.sort((a, b) => b.price - a.price); break; case 'popular': result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)); break; }
    return result;
  }, [products, sortBy]);

  const handleAddToCart = useCallback((product) => { addItem(product); showToast(`${product.name} ajouté au panier`, 'cart'); }, [addItem]);

  return (
    <View style={{flex: 1, backgroundColor: C.bg}}>
      <View style={{padding: 12, paddingBottom: 6}}>
        <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface2, borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 12}}>
          <Text style={{fontSize: 16, marginRight: 8}}>🔍</Text>
          <TextInput style={{flex: 1, paddingVertical: 11, color: C.text, fontSize: 14}} placeholder="Rechercher un produit..." placeholderTextColor={C.textDim} value={search} onChangeText={setSearch} returnKeyType="search" />
          {search.length > 0 && <TouchableOpacity onPress={() => setSearch('')} style={{padding: 6}}><Text style={{color: C.textDim, fontSize: 14, fontWeight: '700'}}>✕</Text></TouchableOpacity>}
        </View>
      </View>
      <View style={{marginBottom: 4}}>
        <FlatList horizontal showsHorizontalScrollIndicator={false} data={[{_id: null, name: 'Tous'}, ...categories]} keyExtractor={item => item._id || 'all'} contentContainerStyle={{paddingHorizontal: 12}}
          renderItem={({item}) => (
            <TouchableOpacity style={{paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginHorizontal: 4, borderWidth: 1, backgroundColor: activeCategory === item._id ? C.primary : C.surface2, borderColor: activeCategory === item._id ? C.primary : C.border}} onPress={() => setActiveCategory(item._id)} activeOpacity={0.7}>
              <Text style={{fontSize: 12, fontWeight: '600', color: activeCategory === item._id ? C.bg : C.textMuted}}>{item.name}</Text>
            </TouchableOpacity>
          )} />
      </View>
      <View style={{flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, gap: 6, alignItems: 'center'}}>
        {[{val: '', label: 'Défaut'}, {val: 'popular', label: '⭐ Pop.'}, {val: 'price_asc', label: 'Prix ↑'}, {val: 'price_desc', label: 'Prix ↓'}].map(opt => (
          <TouchableOpacity key={opt.val} style={{paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, borderWidth: 1, backgroundColor: sortBy === opt.val ? C.primary+'20' : C.surface, borderColor: sortBy === opt.val ? C.primary : C.border}} onPress={() => setSortBy(opt.val)} activeOpacity={0.7}>
            <Text style={{fontSize: 11, fontWeight: '600', color: sortBy === opt.val ? C.primary : C.textDim}}>{opt.label}</Text>
          </TouchableOpacity>
        ))}
        <View style={{flex: 1, alignItems: 'flex-end'}}><Text style={{fontSize: 11, color: C.textDim, fontWeight: '600'}}>{loading ? '...' : `${filtered.length} produit${filtered.length !== 1 ? 's' : ''}`}</Text></View>
      </View>
      {loading ? (
        <View style={{flexDirection: 'row', flexWrap: 'wrap', padding: 10}}>{[1,2,3,4,5,6].map(i => <ProductCardSkeleton key={i} />)}</View>
      ) : filtered.length === 0 ? (
        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30}}>
          <Text style={{fontSize: 48, marginBottom: 12}}>☕</Text>
          <Text style={{fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 6}}>Aucun produit trouvé</Text>
          <Text style={{fontSize: 13, color: C.textMuted, textAlign: 'center', marginBottom: 16}}>{search ? `Aucun résultat pour "${search}"` : 'Essayez une autre catégorie'}</Text>
          {search.length > 0 && <TouchableOpacity style={{backgroundColor: C.primary+'20', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 10, borderWidth: 1, borderColor: C.primary+'40'}} onPress={() => setSearch('')}><Text style={{color: C.primary, fontWeight: '700', fontSize: 13}}>Effacer la recherche</Text></TouchableOpacity>}
        </View>
      ) : (
        <Animated.View style={{flex: 1, opacity: listFade}}>
          <FlatList data={filtered} keyExtractor={item => item._id} numColumns={2} contentContainerStyle={{paddingHorizontal: 10, paddingBottom: 20}}
            renderItem={({item}) => <ProductCard product={item} onPress={() => navigation.navigate('Product', {productId: item._id})} onAdd={() => handleAddToCart(item)} />} />
        </Animated.View>
      )}
    </View>
  );
}
