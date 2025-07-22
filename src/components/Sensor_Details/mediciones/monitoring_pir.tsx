// src/components/Sensor_Details/mediciones/MotionGaugeCard.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';

interface MotionGaugeCardProps {
  label: string;
  value: string | number;
  icon?: 'motion' | 'counter';
  updatedAt?: string;
}

export default function MonitoringPir({
  label,
  value,
  icon = 'motion',
  updatedAt
}: MotionGaugeCardProps) {
  const renderIcon = () => {
    if (icon === 'motion') {
      return <Ionicons name="walk" size={24} color="#1a365d" />;
    }
    if (icon === 'counter') {
      return <FontAwesome5 name="sort-numeric-up-alt" size={20} color="#2c5282" />;
    }
    return null;
  };

  return (
    <View style={styles.card}>
      <View style={styles.icon}>{renderIcon()}</View>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      {updatedAt && (
        <Text style={styles.timestamp}>
          Actualizado: {new Date(updatedAt).toLocaleString()}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  icon: {
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    color: '#2d3748',
    fontWeight: '600',
  },
  value: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a365d',
    marginTop: 4,
  },
  timestamp: {
    fontSize: 12,
    color: '#718096',
    marginTop: 10,
  },
});
