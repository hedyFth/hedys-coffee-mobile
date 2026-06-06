import React, {useEffect, useRef} from 'react';
import {View, Animated, StyleSheet} from 'react-native';
import {useColors} from '../theme';

export default function Skeleton({width, height, borderRadius = 8, style}) {
  const C = useColors();
  const shimmer = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(shimmer, {toValue: 1, duration: 1000, useNativeDriver: true}),
      Animated.timing(shimmer, {toValue: 0, duration: 1000, useNativeDriver: true}),
    ]));
    loop.start();
    return () => loop.stop();
  }, [shimmer]);
  const opacity = shimmer.interpolate({inputRange: [0, 1], outputRange: [0.3, 0.7]});
  return <Animated.View style={[{width, height, borderRadius, backgroundColor: C.surface3, opacity}, style]} />;
}

export function ProductCardSkeleton() {
  const C = useColors();
  return (
    <View style={[sk.card, {backgroundColor: C.surface2, borderColor: C.border}]}>
      <Skeleton width="100%" height={120} borderRadius={0} />
      <View style={{padding: 10}}>
        <Skeleton width={50} height={10} style={{marginBottom: 6}} />
        <Skeleton width="80%" height={14} style={{marginBottom: 8}} />
        <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
          <Skeleton width={60} height={16} />
          <Skeleton width={30} height={30} borderRadius={15} />
        </View>
      </View>
    </View>
  );
}

export function OrderCardSkeleton() {
  const C = useColors();
  return (
    <View style={[sk.orderCard, {backgroundColor: C.surface, borderColor: C.border}]}>
      <View style={{flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10}}>
        <View><Skeleton width={100} height={16} style={{marginBottom: 4}} /><Skeleton width={60} height={10} /></View>
        <Skeleton width={80} height={24} borderRadius={12} />
      </View>
      <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
        <Skeleton width={70} height={12} /><Skeleton width={60} height={16} />
      </View>
    </View>
  );
}

export function HomeHeroSkeleton() {
  const C = useColors();
  return (
    <View style={[sk.hero, {backgroundColor: C.surface}]}>
      <Skeleton width={180} height={14} style={{marginBottom: 8}} />
      <Skeleton width="90%" height={30} style={{marginBottom: 6}} />
      <Skeleton width="60%" height={30} style={{marginBottom: 18}} />
      <Skeleton width={140} height={44} borderRadius={10} />
    </View>
  );
}

const sk = StyleSheet.create({
  card: {borderRadius: 14, borderWidth: 1, overflow: 'hidden', flex: 1, margin: 6, maxWidth: '48%'},
  orderCard: {borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1},
  hero: {padding: 24, paddingTop: 20, paddingBottom: 28, borderBottomLeftRadius: 24, borderBottomRightRadius: 24},
});
