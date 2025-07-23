import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/Auth_Context';
import { getLatestTelemetry, getTelemetryStats } from '../../api/telemetry_Api';

import LatestReadingMQ4 from './mediciones/mq4/latest_reading_mq4';
import MinMaxMQ4 from './mediciones/mq4/min_max_mq4';
import StatusMQ4 from './mediciones/mq4/status_mq4';

interface PropsWeb {
  deviceId?: string;
  deviceName?: string;
  onBack?: () => void;
}

export default function Sensor_Detail_MQ4(props: PropsWeb) {
  const route = useRoute();
  const { token } = useAuth();

  const isWeb = Platform.OS === 'web';
const { deviceId, deviceName } = props;

  const [latest, setLatest] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [stats, setStats] = useState<{ min: number; max: number } | null>(null);
  const [loading, setLoading] = useState(true);

  console.log('🧪 Sensor_Detail_MQ4 montado');
  console.log('🔧 deviceId:', deviceId);
  console.log('🔧 deviceName:', deviceName);
  console.log('🔧 token presente:', !!token);

  useEffect(() => {
  let interval: NodeJS.Timeout;

  const fetchData = async () => {
    if (!deviceId || !token) {
      console.warn('⚠️ Falta deviceId o token para fetchData');
      return;
    }

    try {
      console.log('📡 Consultando última telemetría...');
      const latestData = await getLatestTelemetry(deviceId, 'mq4', token);
      console.log('✅ Respuesta de getLatestTelemetry:', latestData);

      const gasReading = latestData?.find((r) => r.metric === 'gas');
      if (gasReading) {
        setLatest(gasReading.value);
        setLastUpdated(gasReading.timestamp);
      } else {
        console.warn('⚠️ No se encontró lectura de gas en latestData');
      }

      console.log('📊 Consultando stats...');
      const statsData = await getTelemetryStats(deviceId, 'gas', 'mq4', token);
      if (statsData) {
        setStats({ min: statsData.min, max: statsData.max });
      } else {
        console.warn('⚠️ No se obtuvo statsData');
      }
    } catch (err) {
      console.error('❌ Error al cargar datos MQ4:', err);
    } finally {
      setLoading(false);
      console.log('🔄 Loading finalizado');
    }
  };

  fetchData(); // Llamada inicial
  interval = setInterval(fetchData, 5000); // Cada 5 segundos

  return () => clearInterval(interval); // Limpieza
}, [deviceId, token]);


  if (loading) {
    console.log('⏳ Mostrando ActivityIndicator...');
    return <ActivityIndicator style={{ marginTop: 30 }} />;
  }

  if (latest === null || !stats) {
    console.log('🚫 No hay datos para mostrar: latest o stats null');
    return (
      <View style={{ padding: 20 }}>
        <Text style={{ textAlign: 'center', color: '#555', fontSize: 16 }}>
          No hay datos disponibles para este dispositivo.
        </Text>
      </View>
    );
  }

  console.log('✅ Renderizando componente con datos');

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{deviceName || 'Sensor MQ4'}</Text>

      <LatestReadingMQ4 value={latest} updatedAt={lastUpdated || undefined} />
      <MinMaxMQ4 min={stats.min} max={stats.max} />
      <StatusMQ4 value={latest} />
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
