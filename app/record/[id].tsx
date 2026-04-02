import React, { useState, useEffect } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useRecordStore } from '../../src/stores/recordStore';
import { OAUTH_PROVIDERS, OAuthProvider } from '../../src/constants/providers';
import OAuthBadge from '../../src/components/OAuthBadge';

export default function RecordDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const records = useRecordStore((s) => s.records);
  const updateRecord = useRecordStore((s) => s.updateRecord);
  const deleteRecord = useRecordStore((s) => s.deleteRecord);

  const recordId = Number(id);
  const record = records.find((r) => r.id === recordId);

  const [isEditing, setIsEditing] = useState(false);
  const [serviceName, setServiceName] = useState(record?.service_name ?? '');
  const [serviceUrl, setServiceUrl] = useState(record?.service_url ?? '');
  const [oauthProvider, setOauthProvider] = useState<OAuthProvider | null>(
    record?.oauth_provider ?? null,
  );
  const [accountEmail, setAccountEmail] = useState(record?.account_email ?? '');
  const [memo, setMemo] = useState(record?.memo ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (record) {
      setServiceName(record.service_name);
      setServiceUrl(record.service_url ?? '');
      setOauthProvider(record.oauth_provider);
      setAccountEmail(record.account_email ?? '');
      setMemo(record.memo ?? '');
    }
  }, [record?.id]);

  const isValid = serviceName.trim().length > 0 && oauthProvider !== null;

  const handleSave = async () => {
    if (!isValid || !oauthProvider) return;
    setSaving(true);
    try {
      await updateRecord(recordId, {
        service_name: serviceName.trim(),
        service_url: serviceUrl.trim() || null,
        oauth_provider: oauthProvider,
        account_email: accountEmail.trim() || null,
        memo: memo.trim() || null,
      });
      setIsEditing(false);
    } catch {
      Alert.alert('오류', '저장 중 문제가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (record) {
      setServiceName(record.service_name);
      setServiceUrl(record.service_url ?? '');
      setOauthProvider(record.oauth_provider);
      setAccountEmail(record.account_email ?? '');
      setMemo(record.memo ?? '');
    }
    setIsEditing(false);
  };

  const handleDelete = () => {
    Alert.alert('삭제 확인', '정말 삭제하시겠습니까?', [
      { text: '취소' },
      {
        text: '삭제',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteRecord(recordId);
            router.back();
          } catch {
            Alert.alert('오류', '삭제 중 문제가 발생했습니다.');
          }
        },
      },
    ]);
  };

  if (!record) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>레코드를 찾을 수 없습니다.</Text>
      </View>
    );
  }

  // ─── 상세보기 모드 ───
  if (!isEditing) {
    return (
      <ScrollView style={styles.flex} contentContainerStyle={styles.detailContainer}>
        <View style={styles.detailHeader}>
          <Text style={styles.detailServiceName}>{record.service_name}</Text>
          <OAuthBadge provider={record.oauth_provider} />
        </View>

        {record.service_url ? (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>URL</Text>
            <Text style={styles.detailValue}>{record.service_url}</Text>
          </View>
        ) : null}

        {record.account_email ? (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>계정</Text>
            <Text style={styles.detailValue}>{record.account_email}</Text>
          </View>
        ) : null}

        {record.memo ? (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>메모</Text>
            <Text style={styles.detailValue}>{record.memo}</Text>
          </View>
        ) : null}

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>등록일</Text>
          <Text style={styles.detailValueSub}>
            {new Date(record.created_at).toLocaleDateString('ko-KR')}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setIsEditing(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.editButtonText}>수정</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={handleDelete}
          activeOpacity={0.8}
        >
          <Text style={styles.deleteButtonText}>삭제</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // ─── 수정 모드 ───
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
          value={serviceUrl ?? ''}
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
          value={accountEmail ?? ''}
          onChangeText={setAccountEmail}
          placeholder="user@example.com"
          placeholderTextColor="#aaa"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>메모 <Text style={styles.optional}>(선택사항)</Text></Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={memo ?? ''}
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

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={handleCancel}
          activeOpacity={0.8}
        >
          <Text style={styles.cancelButtonText}>취소</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F2F2F7' },
  // ─── 상세보기 ───
  detailContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  detailServiceName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1C1C1E',
    flex: 1,
    marginRight: 12,
  },
  detailRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 16,
    color: '#1C1C1E',
    lineHeight: 22,
  },
  detailValueSub: {
    fontSize: 14,
    color: '#8E8E93',
  },
  editButton: {
    marginTop: 24,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  deleteButton: {
    marginTop: 12,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#e53935',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#e53935',
    fontSize: 16,
    fontWeight: '700',
  },
  // ─── 수정 모드 ───
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    fontSize: 16,
    color: '#666',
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
    backgroundColor: '#007AFF',
    borderRadius: 12,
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
  cancelButton: {
    marginTop: 12,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#D1D1D6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#8E8E93',
    fontSize: 16,
    fontWeight: '600',
  },
});
