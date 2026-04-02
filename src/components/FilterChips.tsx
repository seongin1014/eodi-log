import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native';
import { OAUTH_PROVIDERS, OAuthProvider } from '../constants/providers';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHIP_GAP = 8;
const HORIZONTAL_PADDING = 16;
const CHIPS_PER_ROW = 4;
const CHIP_WIDTH = (SCREEN_WIDTH - HORIZONTAL_PADDING * 2 - CHIP_GAP * (CHIPS_PER_ROW - 1)) / CHIPS_PER_ROW;

interface FilterChipsProps {
  selectedProvider: OAuthProvider | null;
  onSelect: (provider: OAuthProvider | null) => void;
}

export default function FilterChips({ selectedProvider, onSelect }: FilterChipsProps) {
  const providers = Object.entries(OAUTH_PROVIDERS) as [OAuthProvider, typeof OAUTH_PROVIDERS[OAuthProvider]][];

  return (
    <View style={styles.container}>
      {/* 전체 chip */}
      <TouchableOpacity
        style={[
          styles.chip,
          selectedProvider === null && styles.chipSelectedAll,
        ]}
        onPress={() => onSelect(null)}
        activeOpacity={0.7}
      >
        <Text
          style={[
            styles.chipText,
            selectedProvider === null && styles.chipTextSelected,
          ]}
        >
          전체
        </Text>
      </TouchableOpacity>

      {providers.map(([key, { name, color, icon }]) => {
        const isSelected = selectedProvider === key;
        const isLight = color === '#FEE500';
        return (
          <TouchableOpacity
            key={key}
            style={[
              styles.chip,
              isSelected && { backgroundColor: color, borderColor: color },
            ]}
            onPress={() => onSelect(isSelected ? null : key)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconCircle, { backgroundColor: isSelected ? (isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.25)') : color }]}>
              <Text style={[styles.iconText, { color: (color === '#FEE500' && !isSelected) ? '#000' : '#FFF' }]}>{icon}</Text>
            </View>
            <Text
              style={[
                styles.chipText,
                isSelected && { color: isLight ? '#000000' : '#FFFFFF' },
              ]}
              numberOfLines={1}
            >
              {name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 6,
    gap: CHIP_GAP,
  },
  chip: {
    width: CHIP_WIDTH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D1D6',
    backgroundColor: '#FFFFFF',
    gap: 5,
  },
  chipSelectedAll: {
    backgroundColor: '#1C1C1E',
    borderColor: '#1C1C1E',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1C1C1E',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  iconCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 9,
    fontWeight: '700',
  },
});
