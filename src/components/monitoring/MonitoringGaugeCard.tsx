import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle } from 'react-native-svg';

interface MonitoringGaugeCardProps {
  value: number;
  maxValue: number;
  unit: string;
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
}

export default function MonitoringGaugeCard({
  value,
  maxValue,
  unit,
  label,
  iconName,
  color
}: MonitoringGaugeCardProps) {
  const radius = 40;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const percentage = (value / maxValue) * 100;
  const strokeDashoffset = circumference - (circumference * percentage) / 100;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      
      <View style={styles.gaugeContainer}>
        <Svg width={100} height={100} viewBox="0 0 100 100">
          {/* Fondo del círculo */}
          <Circle
            cx={50}
            cy={50}
            r={radius}
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
          />
          
          {/* Progreso del círculo */}
          <Circle
            cx={50}
            cy={50}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
        </Svg>
        
        <View style={styles.centerContent}>
          <Text style={[styles.value, { color }]}>{value}</Text>
          <Text style={styles.unit}>{unit}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4a5568',
    marginBottom: 12,
    textAlign: 'center',
  },
  gaugeContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  unit: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
    marginTop: 2,
  },
});