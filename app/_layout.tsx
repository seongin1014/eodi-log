import React, { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus, View, Text, StyleSheet, Alert } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthStore } from '../src/stores/authStore';
import PinInput from '../src/components/PinInput';
import ScreenCover from '../src/components/ScreenCover';

// ─── PIN Setup Screen ─────────────────────────────────────────────────────────
function PinSetupScreen() {
  const setPin = useAuthStore((s) => s.setPin);
  const authenticate = useAuthStore((s) => s.authenticate);
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [firstPin, setFirstPin] = useState('');

  const handleFirstPin = (pin: string) => {
    setFirstPin(pin);
    setStep('confirm');
  };

  const handleConfirmPin = async (pin: string) => {
    if (pin !== firstPin) {
      Alert.alert('오류', 'PIN이 일치하지 않습니다. 다시 시도해주세요.');
      setStep('enter');
      setFirstPin('');
      return;
    }
    await setPin(pin);
    // After setting PIN, attempt biometric / proceed to authenticated
    await authenticate();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <PinInput
        label={step === 'enter' ? 'PIN 4자리를 설정하세요' : 'PIN을 다시 입력하세요'}
        onComplete={step === 'enter' ? handleFirstPin : handleConfirmPin}
      />
    </SafeAreaView>
  );
}

// ─── Lock Screen ──────────────────────────────────────────────────────────────
function LockScreen() {
  const authenticate = useAuthStore((s) => s.authenticate);
  const verifyPin = useAuthStore((s) => s.verifyPin);
  const showPinScreen = useAuthStore((s) => s.showPinScreen);

  // Attempt biometrics on mount
  useEffect(() => {
    authenticate();
  }, []);

  const handlePinComplete = async (pin: string) => {
    const ok = await verifyPin(pin);
    if (!ok) {
      Alert.alert('오류', '잘못된 PIN입니다. 다시 시도해주세요.');
    }
  };

  if (showPinScreen) {
    return (
      <SafeAreaView style={styles.screen}>
        <PinInput label="PIN을 입력하세요" onComplete={handlePinComplete} />
        <Text style={styles.bioLink} onPress={() => authenticate()}>
          생체 인증 사용
        </Text>
      </SafeAreaView>
    );
  }

  // Waiting for biometric prompt — show a neutral screen
  return (
    <SafeAreaView style={styles.screen}>
      <Text style={styles.waitText}>인증 중...</Text>
    </SafeAreaView>
  );
}

// ─── Root Layout (Auth Gate) ──────────────────────────────────────────────────
export default function RootLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isPinSet = useAuthStore((s) => s.isPinSet);
  const lock = useAuthStore((s) => s.lock);
  const checkPinSet = useAuthStore((s) => s.checkPinSet);

  const [isCovered, setIsCovered] = useState(false);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  // On mount: check if a PIN is already stored
  useEffect(() => {
    checkPinSet();
  }, []);

  // AppState listener: lock on background, cover on inactive/background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState: AppStateStatus) => {
      const prev = appStateRef.current;
      appStateRef.current = nextState;

      if (nextState === 'background' || nextState === 'inactive') {
        // Show screen cover immediately (app switcher privacy)
        setIsCovered(true);
        // Lock the app so re-entry requires authentication
        lock();
      } else if (nextState === 'active') {
        // Remove cover once app is active again
        setIsCovered(false);
      }
    });

    return () => subscription.remove();
  }, [lock]);

  // Decide which root to render
  const renderContent = () => {
    if (!isPinSet) {
      return <PinSetupScreen />;
    }
    if (!isAuthenticated) {
      return <LockScreen />;
    }
    return (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="add"
          options={{ presentation: 'modal', headerShown: true, title: '새 로그인 등록' }}
        />
        <Stack.Screen
          name="record/[id]"
          options={{ headerShown: true, title: '로그인 상세', headerBackTitle: '뒤로' }}
        />
        <Stack.Screen
          name="settings"
          options={{ presentation: 'modal', headerShown: true, title: '설정' }}
        />
      </Stack>
    );
  };

  return (
    <View style={styles.root}>
      {renderContent()}
      {isCovered && <ScreenCover />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
  waitText: {
    fontSize: 18,
    color: '#888',
  },
  bioLink: {
    marginTop: 24,
    fontSize: 15,
    color: '#4a90d9',
    textDecorationLine: 'underline',
  },
});
