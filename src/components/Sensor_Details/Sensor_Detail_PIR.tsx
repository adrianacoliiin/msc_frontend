// src/components/Sensor_Details/Sensor_Detail_PIR.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
  StatusBar
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/Auth_Context';
import { getLatestTelemetry } from '../../api/telemetry_Api';
import MonitoringPir from './mediciones/monitoring_pir';

interface PropsWeb {
  deviceId?: string;
  deviceName?: string;
  onBack?: () => void;
}

export default function Sensor_Detail_PIR(props: PropsWeb) {
  const route = useRoute();
  const { token } = useAuth();
  const isWeb = Platform.OS === 'web';

  const deviceId = isWeb ? props.deviceId : route.params?.deviceId;
  const deviceName = isWeb ? props.deviceName : route.params?.deviceName;

  const [latest, setLatest] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  let interval: NodeJS.Timeout;

  const fetchData = async () => {
    if (!deviceId || !token) return;

    try {
      const latestData = await getLatestTelemetry(deviceId, 'pir', token);
      setLatest(latestData);
    } catch (error) {
      console.error('❌ Error al cargar datos PIR:', error);
    }
  };

  // Llamada inicial
  fetchData();

  // Configurar intervalo
  interval = setInterval(fetchData, 5000);

  // Limpiar intervalo al desmontar componente
  return () => clearInterval(interval);
}, [deviceId, token]);


  const motionReading = latest?.find((r: any) => r.metric === 'motion');
  const motionDetected = latest?.find((r: any) => r.metric === 'motion')?.value;
const lastUpdated = latest?.find((r: any) => r.metric === 'motion')?.timestamp;


  return (
    <ScrollView contentContainerStyle={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <Text style={styles.title}>{deviceName || 'Sensor PIR'}</Text>

      {motionDetected !== null ? (
        <MonitoringPir
          label="Movimiento detectado"
          value={motionDetected ? 'Sí' : 'No'}
          icon="motion"
          updatedAt={lastUpdated}
        />
      ) : (
        <Text style={{ color: 'gray', textAlign: 'center' }}>No hay lecturas recientes.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
});
