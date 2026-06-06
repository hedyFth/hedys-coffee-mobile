import React from 'react';
import {View, Text, Image, TouchableOpacity} from 'react-native';
import {useColors} from '../theme';
import {API_BASE_URL} from '../config';

function getImageUri(image) {
  if (!image) return null;
  if (image.startsWith('http')) return image;
  return `${API_BASE_URL}${image}`;
}

export default function ProductCard({product, onPress, onAdd}) {
  const C = useColors();
  const uri = getImageUri(product.image);
  return (
    <TouchableOpacity style={{backgroundColor: C.surface2, borderRadius: 14, borderWidth: 1, borderColor: C.border, overflow: 'hidden', flex: 1, margin: 6, maxWidth: '48%'}} onPress={onPress} activeOpacity={0.7}>
      <View style={{height: 120, backgroundColor: C.surface3}}>
        {uri ? (
          <Image source={{uri}} style={{width: '100%', height: '100%', resizeMode: 'cover'}} />
        ) : (
          <View style={{flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface3}}>
            <Text style={{fontSize: 32}}>☕</Text>
          </View>
        )}
        {product.isFeatured && (
          <View style={{position: 'absolute', top: 8, left: 8, backgroundColor: C.primary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6}}>
            <Text style={{color: '#fff', fontSize: 10, fontWeight: '700'}}>⭐ Populaire</Text>
          </View>
        )}
      </View>
      <View style={{padding: 10}}>
        <Text style={{fontSize: 10, color: C.primary, fontWeight: '600', marginBottom: 2}} numberOfLines={1}>{product.category?.name || ''}</Text>
        <Text style={{fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 6}} numberOfLines={1}>{product.name}</Text>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
          <Text style={{fontSize: 15, fontWeight: '800', color: C.primary}}>{product.price?.toFixed(2)} DT</Text>
          {onAdd && (
            <TouchableOpacity style={{width: 30, height: 30, borderRadius: 15, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center'}} onPress={onAdd}>
              <Text style={{color: '#fff', fontSize: 18, fontWeight: '700', marginTop: -1}}>+</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}
