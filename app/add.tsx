import {
  View,
  Text,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import React from 'react';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useRecordStore } from '../src/stores/recordStore';
import { OAUTH_PROVIDERS, OAuthProvider } from '../src/constants/providers';

export default function AddScreen() {
  const router = useRouter();
  const addRecord = useRecordStore((s) => s.addRecord);

  const [serviceName, setServiceName] = useState('');
  const [serviceUrl, setServiceUrl] = useState('');
  const [oauthProvider, setOauthProvider] = useState<OAuthProvider | null>(null);
  const [accountEmail, setAccountEmail] = useState('');
  const [memo, setMemo] = useState('');
  const [saving, setSaving] = useState(false);

  const isValid = serviceName.trim().length > 0 && oauthProvider !== null;

  const handleSave = async () => {
    if (!isValid || !oauthProvider) return;
    setSaving(true);
    try {
      await addRecord({
        service_name: serviceName.trim(),
        service_url: serviceUrl.trim() || undefined,
        oauth_provider: oauthProvider,
        account_email: accountEmail.trim() || undefined,
        memo: memo.trim() || undefined,
      });
      router.back();
    } catch {
      Alert.alert('오류', '저장 중 문제가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>
          서비스 이름 <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={serviceName}
          onChangeText={setServiceName}
          placeholder="예: Google, GitHub..."
          placeholderTextColor="#aaa"
          autoCapitalize="none"
        />

        <Text style={styles.label}>서비스 URL <Text style={styles.optional}>(선택사항)</Text></Text>
        <TextInput
          style={styles.input}
          value={serviceUrl}
          onChangeText={setServiceUrl}
          placeholder="https://example.com"
          placeholderTextColor="#aaa"
          autoCapitalize="none"
          keyboardType="url"
        />

        <Text style={styles.label}>
          OAuth 제공자 <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.chipRow}>
          {(Object.keys(OAUTH_PROVIDERS) as OAuthProvider[]).map((key) => {
            const provider = OAUTH_PROVIDERS[key];
            const selected = oauthProvider === key;
            return (
              <TouchableOpacity
                key={key}
                style={[
                  styles.chip,
                  { borderColor: provider.color },
                  selected && { backgroundColor: provider.color },
                ]}
                onPress={() => setOauthProvider(selected ? null : key)}
                activeOpacity={0.7}
              >
                <View style={[styles.chipIcon, { backgroundColor: selected ? 'rgba(255,255,255,0.3)' : provider.color }]}>
                  <Text style={[styles.chipIconText, { color: provider.color === '#FEE500' && !selected ? '#000' : '#FFF' }]}>{provider.icon}</Text>
                </View>
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {provider.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.label}>로그인 계정/이메일 <Text style={styles.optional}>(선택사항)</Text></Text>
        <TextInput
          style={styles.input}
          value={accountEmail}
          onChangeText={setAccountEmail}
          placeholder="user@example.com"
          placeholderTextColor="#aaa"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>메모 <Text style={styles.optional}>(선택사항)</Text></Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={memo}
          onChangeText={setMemo}
          placeholder="메모를 입력하세요..."
          placeholderTextColor="#aaa"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <TouchableOpacity
          style={[styles.saveButton, !isValid && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!isValid || saving}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>{saving ? '저장 중...' : '저장'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 6,
  },
  required: {
    color: '#e53935',
  },
  optional: {
    color: '#8E8E93',
    fontWeight: '400',
    fontSize: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#222',
    backgroundColor: '#fafafa',
  },
  multiline: {
    minHeight: 96,
    paddingTop: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fff',
    gap: 6,
  },
  chipIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipIconText: {
    fontSize: 10,
    fontWeight: '700',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  chipTextSelected: {
    color: '#fff',
  },
  saveButton: {
    marginTop: 32,
    backgroundColor: '#4285F4',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#b0c4f8',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
