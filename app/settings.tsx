import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/stores/authStore';
import PinInput from '../src/components/PinInput';

type Mode = 'menu' | 'pin-change';
type PinStep = 'current' | 'new' | 'confirm';

export default function SettingsScreen() {
  const verifyPin = useAuthStore((s) => s.verifyPin);
  const setPin = useAuthStore((s) => s.setPin);

  const [mode, setMode] = useState<Mode>('menu');
  const [pinStep, setPinStep] = useState<PinStep>('current');
  const [newPin, setNewPin] = useState('');

  const handleCurrentPin = async (pin: string) => {
    const ok = await verifyPin(pin);
    if (!ok) {
      Alert.alert('오류', '현재 PIN이 일치하지 않습니다.');
      return;
    }
    setPinStep('new');
  };

  const handleNewPin = (pin: string) => {
    setNewPin(pin);
    setPinStep('confirm');
  };

  const handleConfirmPin = async (pin: string) => {
    if (pin !== newPin) {
      Alert.alert('오류', 'PIN이 일치하지 않습니다. 다시 시도해주세요.');
      setPinStep('new');
      setNewPin('');
      return;
    }
    await setPin(pin);
    Alert.alert('완료', 'PIN이 변경되었습니다.', [
      { text: '확인', onPress: () => { setMode('menu'); setPinStep('current'); setNewPin(''); } },
    ]);
  };

  const pinLabels: Record<PinStep, string> = {
    current: '현재 PIN을 입력하세요',
    new: '새 PIN 4자리를 입력하세요',
    confirm: '새 PIN을 다시 입력하세요',
  };

  const pinHandlers: Record<PinStep, (pin: string) => void> = {
    current: handleCurrentPin,
    new: handleNewPin,
    confirm: handleConfirmPin,
  };

  if (mode === 'pin-change') {
    return (
      <SafeAreaView style={styles.pinContainer}>
        <TouchableOpacity style={styles.backButton} onPress={() => { setMode('menu'); setPinStep('current'); setNewPin(''); }}>
          <Text style={styles.backButtonText}>뒤로</Text>
        </TouchableOpacity>
        <Text style={styles.pinTitle}>PIN 변경</Text>
        <PinInput label={pinLabels[pinStep]} onComplete={pinHandlers[pinStep]} />
      </SafeAreaView>
    );
  }

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.menuContainer}>
      <Text style={styles.sectionTitle}>보안</Text>
      <View style={styles.section}>
        <TouchableOpacity style={styles.menuItem} onPress={() => setMode('pin-change')} activeOpacity={0.6}>
          <Text style={styles.menuItemText}>PIN 변경</Text>
          <Text style={styles.menuItemArrow}>›</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionTitle}>정보</Text>
      <View style={styles.section}>
        <View style={styles.menuItem}>
          <Text style={styles.menuItemText}>앱 버전</Text>
          <Text style={styles.menuItemValue}>1.0.0</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.menuItem}>
          <Text style={styles.menuItemText}>앱 이름</Text>
          <Text style={styles.menuItemValue}>어디로그</Text>
        </View>
      </View>

      <Text style={styles.footer}>데이터는 기기에만 저장됩니다.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  menuContainer: {
    paddingTop: 20,
    paddingBottom: 40,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#8E8E93',
    textTransform: 'uppercase',
    paddingHorizontal: 20,
    marginTop: 24,
    marginBottom: 8,
  },
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuItemText: {
    fontSize: 16,
    color: '#1C1C1E',
  },
  menuItemArrow: {
    fontSize: 20,
    color: '#C7C7CC',
    fontWeight: '600',
  },
  menuItemValue: {
    fontSize: 16,
    color: '#8E8E93',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E5EA',
    marginLeft: 16,
  },
  footer: {
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 32,
    paddingHorizontal: 20,
  },
  // PIN change screen
  pinContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 32,
    color: '#1C1C1E',
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
});
