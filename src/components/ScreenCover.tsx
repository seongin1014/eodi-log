import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ScreenCover() {
  return (
    <View style={styles.overlay}>
      <Text style={styles.appName}>어디로그</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: 1,
  },
});
