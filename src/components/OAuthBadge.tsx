import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { OAUTH_PROVIDERS, OAuthProvider } from '../constants/providers';

interface OAuthBadgeProps {
  provider: OAuthProvider;
}

export default function OAuthBadge({ provider }: OAuthBadgeProps) {
  const { name, color, icon } = OAUTH_PROVIDERS[provider];
  const isLight = color === '#FEE500';
  const textColor = isLight ? '#000000' : '#FFFFFF';

  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={[styles.icon, { color: textColor }]}>{icon}</Text>
      <Text style={[styles.text, { color: textColor }]}>{name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
    gap: 4,
  },
  icon: {
    fontSize: 10,
    fontWeight: '800',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});
