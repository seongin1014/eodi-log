import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';

const PIN_KEY = 'auth_pin';

interface AuthState {
  isAuthenticated: boolean;
  isPinSet: boolean;
  showPinScreen: boolean;
  authenticate: () => Promise<void>;
  verifyPin: (input: string) => Promise<boolean>;
  setPin: (pin: string) => Promise<void>;
  lock: () => void;
  checkPinSet: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  isAuthenticated: false,
  isPinSet: false,
  showPinScreen: false,

  authenticate: async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();

    if (hasHardware && isEnrolled) {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: '생체 인증으로 잠금을 해제하세요',
      });

      if (result.success) {
        set({ isAuthenticated: true, showPinScreen: false });
        return;
      }
    }

    // Biometrics unavailable or failed — show PIN screen
    set({ showPinScreen: true });
  },

  verifyPin: async (input: string): Promise<boolean> => {
    let storedPin: string | null = null;
    try {
      storedPin = await SecureStore.getItemAsync(PIN_KEY);
      const match = storedPin !== null && storedPin === input;
      if (match) {
        set({ isAuthenticated: true, showPinScreen: false });
      }
      return match;
    } finally {
      // Immediately discard the PIN from memory
      storedPin = null;
    }
  },

  setPin: async (pin: string): Promise<void> => {
    await SecureStore.setItemAsync(PIN_KEY, pin);
    set({ isPinSet: true });
  },

  lock: () => {
    set({ isAuthenticated: false });
  },

  checkPinSet: async (): Promise<void> => {
    const value = await SecureStore.getItemAsync(PIN_KEY);
    set({ isPinSet: value !== null });
  },
}));
