import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Platform,
  useWindowDimensions,
  StatusBar
} from 'react-native';

import ReportHeader, { ReportType } from '../../components/reports/ReportHeader';
import ReportCard from '../../components/reports/ReportCard';
import ReportSwitch from '../../components/reports/ReportSwitch';
import ReportFooter from '../../components/reports/ReportFooter';
import RoomSelector from '../../components/reports/RoomSelector';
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
  const [selectedRoom, setSelectedRoom] = useState('Habitación 1');
  const { width } = useWindowDimensions();

  const currentData = reportData[activeReport];
  
  // Detectar si es web desktop (usando la misma lógica que Home.tsx)
  const isWebDesktop = Platform.OS === 'web' && width >= 768;

  const handleReportChange = (type: ReportType) => {
    setActiveReport(type);
    // Aquí podrías hacer una llamada a la API para obtener los datos del nuevo reporte
  };

  const handleSwitchToggle = (enabled: boolean) => {
    setSwitchEnabled(enabled);
    // Aquí podrías manejar la lógica del switch (activar/desactivar dispositivo, etc.)
  };

  const handleRoomChange = (room: string) => {
    setSelectedRoom(room);
    // Aquí podrías hacer una llamada a la API para obtener los datos de la nueva habitación
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <ScrollView 
        contentContainerStyle={[
          styles.scrollContainer,
          isWebDesktop && styles.desktopScrollContainer
        ]}
      >
        {/* Layout de escritorio - mostrar todas las tarjetas */}
        {isWebDesktop ? (
          <>
            {/* Header con título y selector de habitación */}
            <View style={styles.desktopHeader}>
              <Text style={styles.desktopTitle}>Habitación Actual</Text>
              <RoomSelector 
                selectedRoom={selectedRoom}
                onRoomChange={handleRoomChange}
              />
            </View>

            <View style={styles.desktopCardsContainer}>
              {Object.entries(reportData).map(([key, data]) => (
                <View key={key} style={styles.desktopCard}>
                  <ReportCard
                    value={data.value}
                    maxValue={data.maxValue}
                    unit={data.unit}
                    label={data.label}
                    iconName={data.iconName}
                    color={data.color}
                    minValue={data.minValue}
                    maxValueReading={data.maxValueReading}
                  />
                  <ReportFooter 
                    room={selectedRoom}
                    device={`Dispositivo ${data.deviceNumber}`}
                  />
                </View>
              ))}
            </View>
          </>
        ) : (
          // Layout móvil - una sola tarjeta con navegación
          <>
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
              room={selectedRoom}
              device={`Dispositivo ${currentData.deviceNumber}`}
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContainer: {
    paddingVertical: 40,
    paddingHorizontal: 10,
  },
  desktopScrollContainer: {
    paddingVertical: 40,
    paddingHorizontal: 40,
  },
  desktopCardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  desktopCard: {
    width: '48%',
    minWidth: 300,
    marginBottom: 20,
  },
  desktopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    paddingHorizontal: 10,
  },
  desktopTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    paddingTop:30,
  },
});