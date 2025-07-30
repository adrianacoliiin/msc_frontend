import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  value: number;
}

export default function LatestHumidityReading({ value }: Props) {
  const unit = '% HR';
  const label = 'Humedad';
  const minValue = 5;
  const maxValue = 45;

  let color = '#007BFF';
  if (value > 60) color = '#dd6b20';       // muy alta
  else if (value >= 30) color = '#38a169'; // buena
  else color = '#4299e1';                  // baja

  return (
    <View style={styles.card}>
      <View style={styles.circle}>
        <Ionicons name="water" size={20} color={color} />
        <Text style={[styles.valueText, { color }]}>{value} {unit}</Text>
        <Text style={styles.labelText}>{label}</Text>
      </View>

      <View style={styles.minMaxContainer}>
        <View style={styles.minMaxRow}>
          <Text style={styles.minMaxLabel}>MIN recomendada </Text>
          <Text style={styles.minMaxValue}>{minValue} {unit}</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.minMaxRow}>
          <Text style={styles.minMaxLabel}>MAX recomendada</Text>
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
    marginTop:20,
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
    marginBottom:20,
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
    marginBottom:10,
  },
  separator: {
    height: 1,
    marginTop:20,
    marginBottom:20,
    backgroundColor: '#e2e8f0',
    marginVertical: 4,
  },
});
