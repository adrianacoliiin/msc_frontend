import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface LatestReadingMQ4Props {
  value: number;
  updatedAt?: string;
}

export default function LatestReadingMQ4({ value, updatedAt }: LatestReadingMQ4Props) {
  const unit = 'ppm';
  const label = 'Nivel de gas';
  const minValue = 0;
  const maxValue = 300;

  let color = '#007BFF';
  if (value > 700) color = '#e63946';
  else if (value > 300) color = '#f4a261';

  return (
    <View style={styles.card}>
      <View style={styles.circle}>
        <MaterialCommunityIcons name="gas-cylinder" size={20} color={color} />
        <Text style={[styles.valueText, { color }]}>{value} {unit}</Text>
        <Text style={styles.labelText}>{label}</Text>
      </View>
      
      <View style={styles.minMaxContainer}>
        <View style={styles.minMaxRow}>
          <Text style={styles.minMaxLabel}>Min recomendada</Text>
          <Text style={styles.minMaxValue}>{minValue} {unit}</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.minMaxRow}>
          <Text style={styles.minMaxLabel}>Max recomendada</Text>
          <Text style={styles.minMaxValue}>{maxValue} {unit}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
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
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    marginTop: 20,
  },
  valueText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 4,
  },
  labelText: {
    fontSize: 14,
    color: '#4a5568',
    marginTop: 2,
    marginBottom: 20,
  },
  minMaxContainer: {
    width: '100%',
    paddingHorizontal: 10,
    marginTop: 10,
  },
  minMaxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 2,
  },
  minMaxLabel: {
    fontWeight: '700',
    color: '#2d3748',
  },
  minMaxValue: {
    fontWeight: '500',
    color: '#2d3748',
    marginBottom: 10,
  },
  separator: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginVertical: 4,
    marginTop: 20,
    marginBottom: 20,
  },
});
