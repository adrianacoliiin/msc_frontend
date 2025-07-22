import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface LatestReadingMQ4Props {
  value: number;
  updatedAt?: string;
}

export default function LatestReadingMQ4({ value, updatedAt }: LatestReadingMQ4Props) {
  const minValue = 0;
  const maxValue = 1000;

  const radius = 40;
  const strokeWidth = 6;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(Math.max((value - minValue) / (maxValue - minValue), 0), 1);
  const strokeDashoffset = circumference * (1 - percentage) / 2;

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
            stroke="#3182ce"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset + circumference / 4}
            transform="rotate(-90 50 50)"
            strokeLinecap="round"
          />
        </Svg>
        <View style={styles.centerText}>
          <Text style={styles.valueText}>{value}</Text>
          <Text style={styles.unitText}>ppm</Text>
        </View>
      </View>

      <Text style={styles.labelText}>
        <MaterialCommunityIcons name="gas-cylinder" size={16} color="#2d3748" /> Nivel de gas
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerText: {
    position: 'absolute',
    alignItems: 'center',
    top: 10,
  },
  valueText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1a365d',
  },
  unitText: {
    fontSize: 14,
    color: '#4a5568',
  },
  labelText: {
    marginTop: 6,
    fontSize: 14,
    color: '#2d3748',
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
    color: '#718096',
    marginTop: 6,
  },
});
