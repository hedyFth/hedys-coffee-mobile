import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ActivityIndicator} from 'react-native';
import {useColors} from '../theme';
import api from '../api';

function StarRating({rating, size = 14, dimColor}) {
  return (
    <View style={{flexDirection: 'row', gap: 2}}>
      {[1,2,3,4,5].map(star => (
        <Text key={star} style={{fontSize: size, color: star <= rating ? '#f59e0b' : (dimColor || '#665e54')}}>{star <= rating ? '★' : '☆'}</Text>
      ))}
    </View>
  );
}

export default function ReviewsList({productId}) {
  const C = useColors();
  const [reviews, setReviews] = useState([]);
  const [average, setAverage] = useState(0);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) return;
    api.get(`/reviews/${productId}`).then(r => { setReviews(r.data.reviews||[]); setAverage(r.data.average||0); setCount(r.data.count||0); }).catch(()=>{}).finally(()=>setLoading(false));
  }, [productId]);

  if (loading) return <View style={{padding: 20, alignItems: 'center'}}><ActivityIndicator size="small" color={C.primary} /></View>;

  return (
    <View style={{marginTop: 8}}>
      <View style={{flexDirection: 'row', backgroundColor: C.surface, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: C.border, gap: 16}}>
        <View style={{alignItems: 'center', justifyContent: 'center', minWidth: 70}}>
          <Text style={{fontSize: 32, fontWeight: '800', color: C.primary, marginBottom: 2}}>{average}</Text>
          <StarRating rating={Math.round(average)} size={18} dimColor={C.textDim} />
          <Text style={{fontSize: 11, color: C.textDim, marginTop: 4}}>{count} avis</Text>
        </View>
        <View style={{flex: 1, justifyContent: 'center', gap: 3}}>
          {[5,4,3,2,1].map(star => {
            const starCount = reviews.filter(r => r.rating === star).length;
            const pct = count > 0 ? (starCount / count) * 100 : 0;
            return (
              <View key={star} style={{flexDirection: 'row', alignItems: 'center', gap: 6}}>
                <Text style={{fontSize: 11, color: C.textMuted, width: 22, textAlign: 'right'}}>{star}★</Text>
                <View style={{flex: 1, height: 6, backgroundColor: C.surface3, borderRadius: 3, overflow: 'hidden'}}>
                  <View style={{height: '100%', width: `${pct}%`, backgroundColor: '#f59e0b', borderRadius: 3}} />
                </View>
                <Text style={{fontSize: 10, color: C.textDim, width: 16}}>{starCount}</Text>
              </View>
            );
          })}
        </View>
      </View>
      {reviews.length === 0 ? (
        <Text style={{textAlign: 'center', color: C.textDim, fontSize: 13, paddingVertical: 16}}>Aucun avis pour le moment.</Text>
      ) : reviews.slice(0, 5).map((review, i) => (
        <View key={review._id || i} style={{backgroundColor: C.surface, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: C.border}}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6}}>
            <View style={{width: 32, height: 32, borderRadius: 16, backgroundColor: C.primary+'30', alignItems: 'center', justifyContent: 'center'}}>
              <Text style={{fontSize: 14, fontWeight: '700', color: C.primary}}>{review.customerName?.charAt(0)?.toUpperCase()}</Text>
            </View>
            <View style={{flex: 1}}>
              <Text style={{fontSize: 13, fontWeight: '700', color: C.text, marginBottom: 2}}>{review.customerName}</Text>
              <StarRating rating={review.rating} size={12} dimColor={C.textDim} />
            </View>
            <Text style={{fontSize: 11, color: C.textDim}}>{new Date(review.createdAt).toLocaleDateString('fr-FR', {day: '2-digit', month: 'short'})}</Text>
          </View>
          {review.comment ? <Text style={{fontSize: 13, color: C.textMuted, lineHeight: 19, marginTop: 2}}>{review.comment}</Text> : null}
        </View>
      ))}
    </View>
  );
}

export {StarRating};
