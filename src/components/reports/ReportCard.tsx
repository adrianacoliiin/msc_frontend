import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import GaugeChart from './GaugeChart';
import { Ionicons } from '@expo/vector-icons';

interface ReportCardProps {
  value: number;
  maxValue: number;
  unit: string;
  label: string;
  iconName: keyof typeof Ionicons.glyphMap;
  color: string;
  minValue: number;
  maxValueReading: number;
  minLabel?: string;
  maxLabel?: string;
}

export default function ReportCard({
  value,
  maxValue,
  unit,
  label,
  iconName,
  color,
  minValue,
  maxValueReading,
  minLabel = "Min",
  maxLabel = "Max"
}: ReportCardProps) {
  return (
    <View style={styles.card}>
      <GaugeChart
        value={value}
        maxValue={maxValue}
        unit={unit}
        label={label}
        iconName={iconName}
        color={color}
      />

      <View style={styles.minMaxContainer}>
        <View style={styles.minMaxRow}>
          <Text style={styles.minMaxLabel}>{minLabel}</Text>
          <Text style={styles.minMaxValue}>{minValue} {unit}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.minMaxRow}>
          <Text style={styles.minMaxLabel}>{maxLabel}</Text>
          <Text style={styles.minMaxValue}>{maxValueReading} {unit}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 28,
    padding: 32,
    paddingBottom: 40,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    minHeight: 280,
  },
  minMaxContainer: {
    width: '100%',
    marginTop: 20,
  },
  minMaxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  minMaxLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a365d',
  },
  minMaxValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 4,
  },
});