import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, useWindowDimensions, StatusBar } from 'react-native';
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
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { deviceId, deviceName } = props;

  const [latest, setLatest] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [stats, setStats] = useState<{ min: number; max: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let interval: NodeJS.Timeout;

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

    fetchData(); // Llamada inicial
    interval = setInterval(fetchData, 5000); // Cada 5 segundos

    return () => clearInterval(interval);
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
       <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
       <View style={{marginTop:20, marginBottom:20,}}></View>
      <Text style={styles.title}>{deviceName || 'Sensor MQ4'}</Text>

      <View style={[styles.gridContainer, isMobile && { flexDirection: 'column' }]}>
        <View style={[styles.gridItem, isMobile && { width: '100%' }]}>
          <LatestReadingMQ4 value={latest} updatedAt={lastUpdated || undefined} />
        </View>

                <View style={[styles.gridItem, isMobile && { width: '100%' }]}>
          <StatusMQ4 value={latest} />
        </View>

        <View style={[styles.gridItem, isMobile && { width: '100%' }]}>
          <MinMaxMQ4 min={stats.min} max={stats.max} />
        </View>


      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#1a365d',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: 16,
  },
});
