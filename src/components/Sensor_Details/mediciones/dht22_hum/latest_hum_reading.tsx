import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface LatestHumidityReadingProps {
  value: number;
  updatedAt?: string;
}

export default function LatestHumidityReading({ value, updatedAt }: LatestHumidityReadingProps) {
  const minValue = 0;
  const maxValue = 100;

  const radius = 40;
  const strokeWidth = 6;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(Math.max((value - minValue) / (maxValue - minValue), 0), 1);
  const strokeDashoffset = circumference * (1 - percentage) / 2;

  // Color dinámico según el nivel de humedad
  const getColor = () => {
    if (value < 30) return '#4299e1'; // Azul - Bajo
    if (value <= 60) return '#38a169'; // Verde - Normal
    return '#dd6b20'; // Naranja - Alto
  };

  const color = getColor();

  return (
    <View style={styles.card}>
      <View style={styles.gaugeContainer}>
        <Svg width={100} height={60}>
          <Circle
            cx="50"
            cy="50"
            r={radius}
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={circumference / 4}
            transform="rotate(-90 50 50)"
          />
          <Circle
            cx="50"
            cy="50"
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset + circumference / 4}
            transform="rotate(-90 50 50)"
            strokeLinecap="round"
          />
        </Svg>
        <View style={styles.centerText}>
          <Text style={styles.valueText}>{value}%</Text>
        </View>
      </View>

      <Text style={styles.labelText}>
        <MaterialCommunityIcons name="water-percent" size={16} color="#2d3748" /> Humedad ambiental
      </Text>

      {updatedAt && (
        <Text style={styles.timestamp}>
          Última lectura: {new Date(updatedAt).toLocaleString()}
        </Text>
      )}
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
  gaugeContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  centerText: {
    position: 'absolute',
    top: '35%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  valueText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a365d',
  },
  labelText: {
    fontSize: 14,
    color: '#2d3748',
    fontWeight: '600',
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    color: '#718096',
  },
});
