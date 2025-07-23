import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';

interface MinMaxHumProps {
  min: number;
  max: number;
}

export default function MinMaxHum({ min, max }: MinMaxHumProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        <FontAwesome5 name="water" size={16} color="#1a365d" /> Humedad mínima y máxima
      </Text>
      <View style={styles.valuesRow}>
        <View style={styles.valueBox}>
          <Text style={styles.label}>Mínima</Text>
          <Text style={styles.value}>{min}%</Text>
        </View>
        <View style={styles.valueBox}>
          <Text style={styles.label}>Máxima</Text>
          <Text style={styles.value}>{max}%</Text>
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
    color: '#1a365d',
    marginBottom: 10,
  },
  valuesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  valueBox: {
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: '#4a5568',
  },
  value: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a365d',
  },
});