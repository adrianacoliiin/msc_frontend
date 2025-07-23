import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Platform, StatusBar } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/Auth_Context';
import { getLatestTelemetry, getTelemetryHistory, getTelemetryStats } from '../../api/telemetry_Api';

import LatestTempReading from './mediciones/dht22_temp/latest_temp_reading';
import MinMaxTemp from './mediciones/dht22_temp/min_max_temp';
import TempGraph from './mediciones/dht22_temp/temp_graph';

import LatestHumReading from './mediciones/dht22_hum/latest_hum_reading';
import MinMaxHum from './mediciones/dht22_hum/min_max_hum';
import HumGraph from './mediciones/dht22_hum/hum_graph';

interface PropsWeb {
  deviceId?: string;
  deviceName?: string;
  onBack?: () => void;
}

export default function Sensor_Detail_DHT22(props: PropsWeb) {
  const route = useRoute();
  const { token } = useAuth();

  const isWeb = Platform.OS === 'web';
  const { deviceId, deviceName } = props;

  const [latest, setLatest] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  if (deviceId) {
    fetchData(); // Llamada inicial

    const intervalId = setInterval(() => {
      fetchData();
    }, 10000); // cada 10 segundos (ajusta si quieres)

    return () => clearInterval(intervalId); // limpiar cuando desmonta
  }
}, [deviceId]);


  const fetchData = async () => {
    try {
      const rawLatest = await getLatestTelemetry(deviceId, 'dht22', token);
      const tempStats = await getTelemetryStats(deviceId, 'temperature', 'dht22', token);
      const humStats = await getTelemetryStats(deviceId, 'humidity', 'dht22', token);
      const recentHistory = await getTelemetryHistory(deviceId, { sensorType: 'dht22' }, token);

      let formattedLatest = null;
      if (Array.isArray(rawLatest)) {
        const temp = rawLatest.find((r) => r.metric === 'temperature');
        const hum = rawLatest.find((r) => r.metric === 'humidity');

        if (temp && hum) {
          formattedLatest = {
            temperature: temp.value,
            humidity: hum.value,
            timestamp: temp.timestamp || hum.timestamp,
          };
        }
      }

      setLatest(formattedLatest);
      setStats({ temperature: tempStats, humidity: humStats });
      setHistory(recentHistory || []);
    } catch (err) {
      console.error('Error fetching telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!deviceId || !deviceName) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: 'red' }}>Faltan parámetros: deviceId o deviceName</Text>
      </View>
    );
  }

  if (loading) {
    return <ActivityIndicator size="large" color="#1a365d" style={{ marginTop: 50 }} />;
  }

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <Text style={styles.title}>{deviceName}</Text>

      {/* TEMPERATURA */}
      {latest?.temperature !== undefined && (
        <LatestTempReading value={latest.temperature} />
      )}

      {stats?.temperature && (
        <MinMaxTemp
          min={stats.temperature.min}
          max={stats.temperature.max}
        />
      )}

      {history.length > 0 && (
        <TempGraph
          data={history.map((item) => ({
            timestamp: item.timestamp,
            temperature: item.temperature,
          }))}
        />
      )}

      {/* HUMEDAD */}
      {latest?.humidity !== undefined && (
        <LatestHumReading value={latest.humidity} />
      )}

      {stats?.humidity && (
        <MinMaxHum
          min={stats.humidity.min}
          max={stats.humidity.max}
        />
      )}

      {history.length > 0 && (
        <HumGraph
          data={history.map((item) => ({
            timestamp: item.timestamp,
            humidity: item.humidity,
          }))}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1a365d',
    marginBottom: 10,
  },
});
