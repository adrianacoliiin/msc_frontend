import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type ReportType = 'temperature' | 'humidity' | 'gas' | 'movement';

interface ReportHeaderProps {
  activeReport: ReportType;
  onReportChange: (type: ReportType) => void;
}

const reportConfig = {
  temperature: {
    icon: 'thermometer-outline' as const,
    label: 'Temperatura'
  },
  humidity: {
    icon: 'water-outline' as const,
    label: 'Humedad'
  },
  gas: {
    icon: 'flame-outline' as const,
    label: 'Gases'
  },
  movement: {
    icon: 'add-outline' as const,
    label: 'Movimiento'
  }
};

export default function ReportHeader({ activeReport, onReportChange }: ReportHeaderProps) {
  return (
    <View style={styles.container}>


          <Text style={styles.title}>Habitación Actual</Text>

 
      
      <View style={styles.iconRow}>
        {Object.entries(reportConfig).map(([key, config]) => (
          <Ionicons
            key={key}
            name={config.icon}
            size={28}
            style={[
              styles.icon,
              activeReport === key && styles.activeIcon
            ]}
            onPress={() => onReportChange(key as ReportType)}
          />
        ))}
      </View>

      <Text style={styles.subtitle}>
        {reportConfig[activeReport].label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin:10,
    marginBottom: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom:40,

  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    width: '80%',
    alignSelf:'center'
  },
  icon: {
    color: '#1a365d',
    backgroundColor: '#e6e6e6',
    borderRadius: 50,
    padding: 10,
  },
  activeIcon: {
    color: 'white',
    backgroundColor: '#1a365d',
  },
  subtitle: {
    
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
});