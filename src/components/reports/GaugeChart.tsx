import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';

interface GaugeChartProps {
  value: number;
  maxValue: number;
  unit: string;
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
}

export default function GaugeChart({ 
  value, 
  maxValue, 
  unit, 
  label, 
  iconName, 
  color 
}: GaugeChartProps) {
  const percentage = (value / maxValue) * 100;
  const radius = 60;
  const strokeWidth = 3;
  const circumference = Math.PI * radius; // Semi-círculo
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (circumference * percentage) / 100;

  return (
    <View style={styles.container}>
      <View style={styles.gaugeContainer}>
        <Svg width={150} height={80} viewBox="0 0 150 80">
          {/* Fondo del gauge */}
          <Path
            d={`M 15 65 A ${radius} ${radius} 0 0 1 135 65`}
            fill="none"
            stroke="#e0e0e0"
            strokeWidth={strokeWidth}
          />
          
          {/* Progreso del gauge */}
          <Path
            d={`M 15 65 A ${radius} ${radius} 0 0 1 135 65`}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </Svg>
        
        <View style={styles.iconContainer}>
          <Ionicons name={iconName} size={24} color={color} />
        </View>
        
        <View style={styles.valueContainer}>
          <Text style={styles.value}>{value} {unit}</Text>
          <Text style={styles.label}>{label}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 20,
  },
  gaugeContainer: {
    alignItems: 'center',
    position: 'relative',
  },
  iconContainer: {
    position: 'absolute',
    top: 20,
    alignItems: 'center',
  },
  valueContainer: {
    position: 'absolute',
    top: 45,
    alignItems: 'center',
  },
  value: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a365d',
  },
  label: {
    fontSize: 14,
    color: '#6c757d',
    marginTop: 2,
  },
});