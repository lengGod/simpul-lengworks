import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LABEL, WARNA, WARNA_TEKS } from '../utils/status';

export default function StatusBadge({ status }) {
  return (
    <View style={[styles.badge, { backgroundColor: WARNA[status] || '#E7E0D2' }]}>
      <Text style={[styles.teks, { color: WARNA_TEKS[status] || '#4A4333' }]}>
        {LABEL[status] || status}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  teks: { fontSize: 11, fontWeight: '700' },
});
