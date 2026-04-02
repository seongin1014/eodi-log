import React, { useCallback, useEffect, useMemo } from 'react';
import {
  View,
  FlatList,
  TouchableOpacity,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useRecordStore } from '../../src/stores/recordStore';
import { LoginRecord } from '../../src/types';
import SearchBar from '../../src/components/SearchBar';
import FilterChips from '../../src/components/FilterChips';
import RecordCard from '../../src/components/RecordCard';
import EmptyState from '../../src/components/EmptyState';
import { OAuthProvider } from '../../src/constants/providers';

export default function HomeScreen() {
  const router = useRouter();

  const records = useRecordStore((s) => s.records);
  const searchQuery = useRecordStore((s) => s.searchQuery);
  const selectedProvider = useRecordStore((s) => s.selectedProvider);
  const isLoading = useRecordStore((s) => s.isLoading);
  const loadRecords = useRecordStore((s) => s.loadRecords);
  const setSearchQuery = useRecordStore((s) => s.setSearchQuery);
  const setSelectedProvider = useRecordStore((s) => s.setSelectedProvider);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const filteredRecords = useMemo(() => {
    let result = [...records];

    if (selectedProvider) {
      result = result.filter((r) => r.oauth_provider === selectedProvider);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter((r) =>
        r.service_name.toLowerCase().includes(query)
      );
    }

    // 등록일 역순 정렬
    result.sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    return result;
  }, [records, searchQuery, selectedProvider]);

  const keyExtractor = useCallback((item: LoginRecord) => String(item.id), []);

  const renderItem = useCallback(
    ({ item }: { item: LoginRecord }) => (
      <RecordCard
        record={item}
        onPress={() => router.push(`/record/${item.id}`)}
      />
    ),
    [router]
  );

  const handleProviderSelect = useCallback(
    (provider: OAuthProvider | null) => {
      setSelectedProvider(provider);
    },
    [setSelectedProvider]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>어디로그</Text>
        <TouchableOpacity
          style={styles.settingsButton}
          onPress={() => router.push('/settings')}
          activeOpacity={0.7}
        >
          <Text style={styles.settingsIcon}>설정</Text>
        </TouchableOpacity>
      </View>

      {/* 검색바 */}
      <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

      {/* 필터 칩 */}
      <FilterChips
        selectedProvider={selectedProvider}
        onSelect={handleProviderSelect}
      />

      {/* 목록 */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={filteredRecords}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={
            filteredRecords.length === 0
              ? styles.emptyListContent
              : styles.listContent
          }
          ListEmptyComponent={<EmptyState />}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/add')}
        activeOpacity={0.85}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  settingsButton: {
    padding: 4,
  },
  settingsIcon: {
    fontSize: 15,
    color: '#007AFF',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 120,
    paddingTop: 8,
  },
  emptyListContent: {
    flexGrow: 1,
    paddingBottom: 120,
  },
  fab: {
    position: 'absolute',
    bottom: 48,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: {
    fontSize: 28,
    color: '#FFFFFF',
    lineHeight: 32,
    fontWeight: '400',
  },
});
