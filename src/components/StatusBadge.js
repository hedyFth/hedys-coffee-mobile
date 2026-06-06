import React from 'react';
import {View, Text} from 'react-native';
import {STATUS_COLORS, STATUS_LABELS} from '../theme';

export default function StatusBadge({status, style}) {
  const color = STATUS_COLORS[status] || '#888';
  const label = STATUS_LABELS[status] || status;
  return (
    <View
      style={[
        {
          backgroundColor: color + '22',
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 999,
          alignSelf: 'flex-start',
        },
        style,
      ]}>
      <Text style={{color, fontSize: 11, fontWeight: '700'}}>{label}</Text>
    </View>
  );
}
