import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface MinMaxHumidityProps {
  min: number;
  max: number;
}

export default function MinMaxHumidity({ min, max }: MinMaxHumidityProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Histórico de humedad</Text>

      <View style={styles.row}>
        <View style={styles.column}>
          <MaterialCommunityIcons name="arrow-down-drop-circle" size={24} color="#3182ce" />
          <Text style={styles.label}>Mínimo</Text>
          <Text style={styles.value}>{min.toFixed(1)}%</Text>
        </View>

        <View style={styles.column}>
          <MaterialCommunityIcons name="arrow-up-drop-circle" size={24} color="#e53e3e" />
          <Text style={styles.label}>Máximo</Text>
          <Text style={styles.value}>{max.toFixed(1)}%</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
    marginBottom: 20,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#1a365d',
  },
  row: {
    flexDirection: 'row',
    gap: 32,
  },
  column: {
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    color: '#4a5568',
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2d3748',
  },
});
