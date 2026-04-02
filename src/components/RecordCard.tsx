import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { LoginRecord } from '../types';
import OAuthBadge from './OAuthBadge';

interface RecordCardProps {
  record: LoginRecord;
  onPress: () => void;
}

export default function RecordCard({ record, onPress }: RecordCardProps) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.row}>
        <Text style={styles.serviceName} numberOfLines={1}>
          {record.service_name}
        </Text>
        <OAuthBadge provider={record.oauth_provider} />
      </View>
      {record.account_email ? (
        <Text style={styles.email} numberOfLines={1}>
          {record.account_email}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  serviceName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1C1C1E',
    flex: 1,
  },
  email: {
    marginTop: 6,
    fontSize: 13,
    color: '#8E8E93',
  },
});
