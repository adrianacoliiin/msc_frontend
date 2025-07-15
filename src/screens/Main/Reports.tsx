import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';

import ReportHeader, { ReportType } from '../../components/reports/ReportHeader';
import ReportCard from '../../components/reports/ReportCard';
import ReportSwitch from '../../components/reports/ReportSwitch';
import ReportFooter from '../../components/reports/ReportFooter';
import { Ionicons } from '@expo/vector-icons';

// Datos de ejemplo para cada tipo de reporte
const reportData = {
  temperature: {
    value: 23,
    maxValue: 50,
    unit: '°C',
    label: 'Temperatura',
    iconName: 'thermometer' as keyof typeof Ionicons.glyphMap,
    color: '#ff4444',
    minValue: 19,
    maxValueReading: 24,
    deviceNumber: 1,
  },
  humidity: {
    value: 57,
    maxValue: 100,
    unit: '% HR',
    label: 'Humedad',
    iconName: 'water' as keyof typeof Ionicons.glyphMap,
    color: '#4a90e2',
    minValue: 393,
    maxValueReading: 408,
    deviceNumber: 2,
  },
  gas: {
    value: 400,
    maxValue: 1000,
    unit: 'ppm',
    label: 'Gases',
    iconName: 'flame' as keyof typeof Ionicons.glyphMap,
    color: '#ff4444',
    minValue: 393,
    maxValueReading: 408,
    deviceNumber: 3,
  },
  movement: {
    value: 23,
    maxValue: 50,
    unit: '°C',
    label: 'Movimiento',
    iconName: 'add' as keyof typeof Ionicons.glyphMap,
    color: '#888888',
    minValue: 19,
    maxValueReading: 24,
    deviceNumber: 4,
  },
};

export default function Reports() {
  const [activeReport, setActiveReport] = useState<ReportType>('temperature');
  const [switchEnabled, setSwitchEnabled] = useState(false);

  const currentData = reportData[activeReport];

  const handleReportChange = (type: ReportType) => {
    setActiveReport(type);
    // Aquí podrías hacer una llamada a la API para obtener los datos del nuevo reporte
  };

  const handleSwitchToggle = (enabled: boolean) => {
    setSwitchEnabled(enabled);
    // Aquí podrías manejar la lógica del switch (activar/desactivar dispositivo, etc.)
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <ReportHeader 
          activeReport={activeReport}
          onReportChange={handleReportChange}
        />

        <ReportCard
          value={currentData.value}
          maxValue={currentData.maxValue}
          unit={currentData.unit}
          label={currentData.label}
          iconName={currentData.iconName}
          color={currentData.color}
          minValue={currentData.minValue}
          maxValueReading={currentData.maxValueReading}
        />

        <ReportSwitch 
          isEnabled={switchEnabled}
          onToggle={handleSwitchToggle}
        />

        <ReportFooter 
          room="Habitación 1"
          device={`Dispositivo ${currentData.deviceNumber}`}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  scrollContainer: {
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
});