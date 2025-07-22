import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Platform, StatusBar } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/Auth_Context';
import { getLatestTelemetry, getTelemetryHistory, getTelemetryStats } from '../../api/telemetry_Api';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import MonitoringGaugeCard from './mediciones/monitoring_guage';


interface PropsWeb {
  deviceId?: string;
  deviceName?: string;
  onBack?: () => void;
}

export default function Sensor_Detail_DHT22(props: PropsWeb) {
  const route = useRoute();
  const { token } = useAuth();

  const isWeb = Platform.OS === 'web';
const deviceId = props.deviceId ?? route.params?.deviceId;
const deviceName = props.deviceName ?? route.params?.deviceName;


  console.log('🧩 Sensor_Detail_DHT22 props:', {
      deviceId,
      deviceName,
      isWeb,
      routeParams: route.params,
      props,
    });


  

  const [latest, setLatest] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (deviceId) {
      fetchData();
    }
  }, [deviceId]);

  const fetchData = async () => {
    try {
      const rawLatest = await getLatestTelemetry(deviceId, 'dht22', token);
      const tempStats = await getTelemetryStats(deviceId, 'temperature', 'dht22', token);
      const humidityStats = await getTelemetryStats(deviceId, 'humidity', 'dht22', token);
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
      setStats({ temperature: tempStats, humidity: humidityStats });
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

      <MonitoringGaugeCard
  value={23}
  minValue={19}
  maxValue={24}
  unit="°C"
  label="Temperatura"
  iconName="thermometer"
  color="#e63946"
/>

<MonitoringGaugeCard
  value={57}
  minValue={1}
  maxValue={100}
  unit="% HR"
  label="Humedad"
  iconName="water"
  color="#007BFF"
/>



      <Text style={styles.sectionTitle}>Historial Reciente</Text>
      {history.length === 0 ? (
        <Text style={{ color: '#888', fontStyle: 'italic' }}>No hay datos recientes disponibles.</Text>
      ) : (
        history.slice(0, 10).map((item, i) => (
          <View key={i} style={styles.historyCard}>
            <Text>🌡️ {item.temperature} °C | 💧 {item.humidity} %</Text>
            <Text style={styles.timestamp}>{new Date(item.timestamp).toLocaleString()}</Text>
          </View>
        ))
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a365d',
    marginTop: 25,
    marginBottom: 10,
  },
  timestamp: {
    fontSize: 12,
    color: '#777',
    marginTop: 5,
  },
  historyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 1,
  },
});