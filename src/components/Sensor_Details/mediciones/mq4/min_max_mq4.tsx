import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

interface MinMaxMQ4Props {
  min: number;
  max: number;
}

export default function MinMaxMQ4({ min, max }: MinMaxMQ4Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        <FontAwesome5 name="chart-line" size={16} color="#2d3748" /> Historial de gas (ppm)
      </Text>

      <View style={styles.row}>
        <View style={styles.column}>
          <Text style={styles.label}>Mínimo</Text>
          <Text style={styles.value}>{min}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.column}>
          <Text style={styles.label}>Máximo</Text>
          <Text style={styles.value}>{max}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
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
    fontSize: 14,
    color: '#2d3748',
    fontWeight: '600',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  column: {
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: 13,
    color: '#4a5568',
    marginBottom: 4,
  },
  value: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a365d',
  },
  divider: {
    width: 1,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 12,
  },
});
