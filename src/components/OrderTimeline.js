import React from 'react';
import {View, Text} from 'react-native';
import {useColors, STATUS_COLORS} from '../theme';

const STEPS = [
  {key: 'EN_ATTENTE', icon: '⏳', label: 'En attente'},
  {key: 'EN_PREPARATION', icon: '👨‍🍳', label: 'Préparation'},
  {key: 'EN_LIVRAISON', icon: '🚴', label: 'En livraison'},
  {key: 'LIVREE', icon: '✅', label: 'Livrée'},
];

const STATUS_ORDER = {EN_ATTENTE: 0, EN_PREPARATION: 1, EN_LIVRAISON: 2, LIVREE: 3, ANNULEE: -1};

export default function OrderTimeline({status, style}) {
  const C = useColors();
  const currentIdx = STATUS_ORDER[status] ?? -1;
  const isCancelled = status === 'ANNULEE';

  if (isCancelled) {
    return (
      <View style={[{paddingVertical: 8}, style]}>
        <View style={{alignItems: 'center', paddingVertical: 16}}>
          <Text style={{fontSize: 36, marginBottom: 8}}>❌</Text>
          <Text style={{fontSize: 16, fontWeight: '700', color: C.error}}>Commande annulée</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[{paddingVertical: 8}, style]}>
      {STEPS.map((step, i) => {
        const isCompleted = i <= currentIdx;
        const isCurrent = i === currentIdx;
        const isLast = i === STEPS.length - 1;
        const color = isCompleted ? (STATUS_COLORS[step.key] || C.primary) : C.textDim;
        return (
          <View key={step.key} style={{flexDirection: 'row', alignItems: 'flex-start'}}>
            <View style={{alignItems: 'center', width: 44}}>
              <View style={{
                width: isCurrent ? 40 : 36, height: isCurrent ? 40 : 36,
                borderRadius: isCurrent ? 20 : 18,
                backgroundColor: isCompleted ? color : C.surface3,
                borderWidth: isCurrent ? 3 : 2,
                borderColor: isCompleted ? color : C.textDim + '40',
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{fontSize: 16}}>{step.icon}</Text>
              </View>
              {!isLast && (
                <View style={{
                  width: 3, height: 28, borderRadius: 2,
                  backgroundColor: isCompleted && i < currentIdx ? color : C.textDim + '30',
                }} />
              )}
            </View>
            <View style={{flex: 1, paddingLeft: 12, paddingTop: 6, paddingBottom: 16}}>
              <Text style={{
                fontSize: 14, fontWeight: isCompleted ? (isCurrent ? '800' : '700') : '500',
                color: isCurrent ? color : isCompleted ? C.text : C.textDim,
              }}>
                {step.label}
              </Text>
              {isCurrent && <Text style={{fontSize: 11, fontWeight: '700', marginTop: 3, color}}>● En cours</Text>}
            </View>
          </View>
        );
      })}
    </View>
  );
}
