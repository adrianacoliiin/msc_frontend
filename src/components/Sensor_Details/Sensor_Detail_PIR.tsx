// src/components/Sensor_Details/Sensor_Detail_PIR.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/Auth_Context';
import { getLatestTelemetry, getTelemetryStats } from '../../api/telemetry_Api';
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
  const [triggerStats, setTriggerStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!deviceId || !token) return;

      try {
        const latestData = await getLatestTelemetry(deviceId, 'pir', token);
        const triggerData = await getTelemetryStats(deviceId, 'trigger_count', 'pir', token);

        setLatest(latestData);
        setTriggerStats(triggerData);
      } catch (error) {
        console.error('❌ Error al cargar datos PIR:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [deviceId, token]);

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 30 }} />;
  }

  const motionDetected = latest?.find((r: any) => r.metric === 'motion_detected')?.value;
  const lastUpdated = latest?.find((r: any) => r.metric === 'motion_detected')?.timestamp;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{deviceName || 'Sensor PIR'}</Text>
<MonitoringPir
  label="Movimiento detectado"
  value={motionDetected ? 'Sí' : 'No'}
  icon="motion"
  updatedAt={lastUpdated}
/>

<MonitoringPir
  label="Conteo de activaciones"
  value={triggerStats?.count || 0}
  icon="counter"
  updatedAt={lastUpdated}
/>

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
