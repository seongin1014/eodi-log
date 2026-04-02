// Mocks must be declared before any imports that use these modules
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(),
  isEnrolledAsync: jest.fn(),
  authenticateAsync: jest.fn(),
}));

import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { useAuthStore } from '../authStore';

// Typed mock helpers
const mockGetItemAsync = SecureStore.getItemAsync as jest.MockedFunction<typeof SecureStore.getItemAsync>;
const mockSetItemAsync = SecureStore.setItemAsync as jest.MockedFunction<typeof SecureStore.setItemAsync>;
const mockHasHardwareAsync = LocalAuthentication.hasHardwareAsync as jest.MockedFunction<typeof LocalAuthentication.hasHardwareAsync>;
const mockIsEnrolledAsync = LocalAuthentication.isEnrolledAsync as jest.MockedFunction<typeof LocalAuthentication.isEnrolledAsync>;
const mockAuthenticateAsync = LocalAuthentication.authenticateAsync as jest.MockedFunction<typeof LocalAuthentication.authenticateAsync>;

beforeEach(() => {
  // Reset Zustand store to initial state before each test
  useAuthStore.setState({
    isAuthenticated: false,
    isPinSet: false,
    showPinScreen: false,
  });
  jest.clearAllMocks();
});

// ─── lock() ──────────────────────────────────────────────────────────────────

describe('lock()', () => {
  it('sets isAuthenticated to false', () => {
    useAuthStore.setState({ isAuthenticated: true });
    useAuthStore.getState().lock();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('does not change isPinSet or showPinScreen', () => {
    useAuthStore.setState({ isAuthenticated: true, isPinSet: true, showPinScreen: false });
    useAuthStore.getState().lock();
    const state = useAuthStore.getState();
    expect(state.isPinSet).toBe(true);
    expect(state.showPinScreen).toBe(false);
  });
});

// ─── authenticate() ──────────────────────────────────────────────────────────

describe('authenticate()', () => {
  it('sets isAuthenticated to true when biometrics succeed', async () => {
    mockHasHardwareAsync.mockResolvedValue(true);
    mockIsEnrolledAsync.mockResolvedValue(true);
    mockAuthenticateAsync.mockResolvedValue({ success: true } as any);

    await useAuthStore.getState().authenticate();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.showPinScreen).toBe(false);
  });

  it('shows PIN screen when biometric authentication fails', async () => {
    mockHasHardwareAsync.mockResolvedValue(true);
    mockIsEnrolledAsync.mockResolvedValue(true);
    mockAuthenticateAsync.mockResolvedValue({ success: false, error: 'user_cancel' } as any);

    await useAuthStore.getState().authenticate();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.showPinScreen).toBe(true);
  });

  it('shows PIN screen when hardware is unavailable', async () => {
    mockHasHardwareAsync.mockResolvedValue(false);
    mockIsEnrolledAsync.mockResolvedValue(false);

    await useAuthStore.getState().authenticate();

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.showPinScreen).toBe(true);
  });

  it('shows PIN screen when biometrics not enrolled', async () => {
    mockHasHardwareAsync.mockResolvedValue(true);
    mockIsEnrolledAsync.mockResolvedValue(false);

    await useAuthStore.getState().authenticate();

    expect(useAuthStore.getState().showPinScreen).toBe(true);
  });
});

// ─── verifyPin() ─────────────────────────────────────────────────────────────

describe('verifyPin()', () => {
  it('returns true and authenticates when PIN matches', async () => {
    mockGetItemAsync.mockResolvedValue('1234');

    const result = await useAuthStore.getState().verifyPin('1234');

    expect(result).toBe(true);
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.showPinScreen).toBe(false);
  });

  it('returns false and does not authenticate when PIN is wrong', async () => {
    mockGetItemAsync.mockResolvedValue('1234');

    const result = await useAuthStore.getState().verifyPin('9999');

    expect(result).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('returns false when no PIN is stored', async () => {
    mockGetItemAsync.mockResolvedValue(null);

    const result = await useAuthStore.getState().verifyPin('1234');

    expect(result).toBe(false);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it('calls SecureStore.getItemAsync with the correct key', async () => {
    mockGetItemAsync.mockResolvedValue(null);

    await useAuthStore.getState().verifyPin('0000');

    expect(mockGetItemAsync).toHaveBeenCalledWith('auth_pin');
  });
});

// ─── setPin() ────────────────────────────────────────────────────────────────

describe('setPin()', () => {
  it('saves the PIN via SecureStore and sets isPinSet to true', async () => {
    mockSetItemAsync.mockResolvedValue(undefined);

    await useAuthStore.getState().setPin('4321');

    expect(mockSetItemAsync).toHaveBeenCalledWith('auth_pin', '4321');
    expect(useAuthStore.getState().isPinSet).toBe(true);
  });

  it('sets isPinSet to true regardless of the PIN value', async () => {
    mockSetItemAsync.mockResolvedValue(undefined);

    await useAuthStore.getState().setPin('000000');

    expect(useAuthStore.getState().isPinSet).toBe(true);
  });
});

// ─── checkPinSet() ───────────────────────────────────────────────────────────

describe('checkPinSet()', () => {
  it('sets isPinSet to true when a PIN exists in SecureStore', async () => {
    mockGetItemAsync.mockResolvedValue('1234');

    await useAuthStore.getState().checkPinSet();

    expect(useAuthStore.getState().isPinSet).toBe(true);
  });

  it('sets isPinSet to false when no PIN exists in SecureStore', async () => {
    mockGetItemAsync.mockResolvedValue(null);
    useAuthStore.setState({ isPinSet: true }); // pre-set to true to confirm it flips

    await useAuthStore.getState().checkPinSet();

    expect(useAuthStore.getState().isPinSet).toBe(false);
  });

  it('calls SecureStore.getItemAsync with the correct key', async () => {
    mockGetItemAsync.mockResolvedValue(null);

    await useAuthStore.getState().checkPinSet();

    expect(mockGetItemAsync).toHaveBeenCalledWith('auth_pin');
  });
});
