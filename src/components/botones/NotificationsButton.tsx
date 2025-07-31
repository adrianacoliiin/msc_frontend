import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/Auth_Context';
import { usePendingNotifications } from '../../hooks/usePendingNotifications';
import NotificationsModal from '../../screens/modales/NotificationsModal';

export default function Notification_Button() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const { pendingCount, refreshPendingCount } = usePendingNotifications();
  const [visible, setVisible] = useState(false);

  if (!isAdmin) return null;

  const formatBadgeNumber = (count: number) => {
    if (count === 0) return '';
    if (count > 99) return '99+';
    return count.toString();
  };

  return (
    <>
      <TouchableOpacity
        style={styles.button}
        onPress={() => setVisible(true)}
        activeOpacity={0.8}
      >
        <Ionicons name="notifications" size={24} color="#fff" />
        {pendingCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{formatBadgeNumber(pendingCount)}</Text>
          </View>
        )}
      </TouchableOpacity>

      <NotificationsModal
        visible={visible}
        onClose={() => {
          setVisible(false);
          refreshPendingCount();
        }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#1a365d',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    ...(Platform.OS === 'web' && {
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    }),
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF4444',
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    lineHeight: 12,
  },
});
