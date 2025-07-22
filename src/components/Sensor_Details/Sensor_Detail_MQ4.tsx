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
  const deviceId = isWeb ? props.deviceId : route.params?.deviceId;
  const deviceName = isWeb ? props.deviceName : route.params?.deviceName;

  const [latest, setLatest] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [stats, setStats] = useState<{ min: number; max: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!deviceId || !token) return;

      try {
        const latestData = await getLatestTelemetry(deviceId, 'mq4', token);
        const gasReading = latestData?.find((r) => r.metric === 'gas');

        if (gasReading) {
          setLatest(gasReading.value);
          setLastUpdated(gasReading.timestamp);
        }

        const statsData = await getTelemetryStats(deviceId, 'gas', 'mq4', token);
        if (statsData) {
          setStats({ min: statsData.min, max: statsData.max });
        }
      } catch (err) {
        console.error('❌ Error al cargar datos MQ4:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [deviceId, token]);

  if (loading) {
    return <ActivityIndicator style={{ marginTop: 30 }} />;
  }

  if (latest === null || !stats) {
    return (
      <View style={{ padding: 20 }}>
        <Text style={{ textAlign: 'center', color: '#555', fontSize: 16 }}>
          No hay datos disponibles para este dispositivo.
        </Text>
      </View>
    );
  }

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
