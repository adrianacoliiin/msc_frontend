// MonitoringGaugeCard.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';

interface MonitoringGaugeCardProps {
  value: number;
  minValue: number;
  maxValue: number;
  unit: string;
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
}

export default function MonitoringGaugeCard({
  value,
  minValue,
  maxValue,
  unit,
  label,
  iconName,
  color
}: MonitoringGaugeCardProps) {
  const radius = 40;
  const strokeWidth = 6;
  const circumference = 2 * Math.PI * radius;
  const percentage = (value - minValue) / (maxValue - minValue);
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
          <Text style={[styles.valueText, { color }]}>{value}</Text>
          <Text style={styles.unitText}>{unit}</Text>
        </View>
      </View>

      <Text style={styles.labelText}>
        <Ionicons name={iconName} size={16} color={color} /> {label}
      </Text>

      <View style={styles.minMaxContainer}>
        <Text style={styles.minMaxLabel}>Min</Text>
        <Text style={styles.minMaxValue}>{minValue} {unit}</Text>
      </View>
      <View style={styles.separator} />
      <View style={styles.minMaxContainer}>
        <Text style={styles.minMaxLabel}>Max</Text>
        <Text style={styles.minMaxValue}>{maxValue} {unit}</Text>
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
    maxWidth: '100%',
    maxHeight:'100%',
    minHeight:'50%',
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
  },
  unitText: {
    fontSize: 14,
    color: '#4a5568',
  },
  labelText: {
    marginTop: 6,
    fontSize: 14,
    color: '#4a5568',
    fontWeight: '600',
  },
  minMaxContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingHorizontal: 10,
  },
  minMaxLabel: {
    color: '#2d3748',
    fontWeight: '700',
  },
  minMaxValue: {
    color: '#2d3748',
    fontWeight: '500',
  },
  separator: {
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    width: '90%',
    marginVertical: 4,
  },
});
