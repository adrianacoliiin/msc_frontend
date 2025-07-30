import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Platform, StatusBar, useWindowDimensions, TouchableOpacity } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/Auth_Context';
import { getLatestTelemetry, getTelemetryHistory, getTelemetryStats } from '../../api/telemetry_Api';
import { getRooms } from '../../api/room_Api';

import LatestTempReading from './mediciones/dht22_temp/latest_temp_reading';
import MinMaxTemp from './mediciones/dht22_temp/min_max_temp';
import LatestHumReading from './mediciones/dht22_hum/latest_hum_reading';
import MinMaxHum from './mediciones/dht22_hum/min_max_hum';
import Move_Device_Modal from '../../screens/modales/device/Move_Device_Modal';

interface PropsWeb {
  deviceId?: string;
  deviceName?: string;
  onBack?: () => void;
}

export default function Sensor_Detail_DHT22(props: PropsWeb) {
  const route = useRoute();
  const { token } = useAuth();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { deviceId, deviceName } = props;
  const [latest, setLatest] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [rooms, setRooms] = useState([]);

  useEffect(() => {
    if (deviceId) {
      fetchData();

      const intervalId = setInterval(() => {
        fetchData();
      }, 10000);

      return () => clearInterval(intervalId);
    }
  }, [deviceId]);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchData = async () => {
    try {
      const rawLatest = await getLatestTelemetry(deviceId, 'dht22', token);
      const tempStats = await getTelemetryStats(deviceId, 'temperature', 'dht22', token);
      const humStats = await getTelemetryStats(deviceId, 'humidity', 'dht22', token);
      const recentHistory = await getTelemetryHistory(deviceId, { sensorType: 'dht22' }, token);

      let finalHistory = recentHistory || [];

      if (finalHistory.length > 0) {
        const now = new Date();
        const tenMinutesAgo = new Date(now.getTime() - 10 * 60 * 1000);

        const recentOnly = finalHistory.filter((item) => {
          const timestamp = new Date(item.timestamp);
          return timestamp >= tenMinutesAgo;
        });

        finalHistory = recentOnly.length > 0 ? recentOnly : finalHistory.slice(-10);
      }

      setHistory(finalHistory);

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

    } catch (err) {
      console.error('Error fetching telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRooms = async () => {
    try {
      const data = await getRooms(token);
      setRooms(data);
    } catch (err) {
      console.error('Error cargando habitaciones:', err);
    }
  };

  if (!deviceId || !deviceName) {
    return (
      <View style={styles.centered}>
        <Text style={{ color: 'red' }}>Faltan párámetros: deviceId o deviceName</Text>
      </View>
    );
  }

  if (loading) {
    return <ActivityIndicator size="large" color="#1a365d" style={{ marginTop: 50 }} />;
  }

  return (
    <ScrollView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <View style={{ marginTop: 20, marginBottom: 20 }}></View>

<View style={styles.header}>
  <Text style={styles.title}>{deviceName}</Text>
  <TouchableOpacity style={styles.moveButton} onPress={() => setModalVisible(true)}>
    <Ionicons name="swap-horizontal" size={16} color="#1a365d" />
    <Text style={styles.moveButtonText}>Mover</Text>
  </TouchableOpacity>
</View>


      <View style={[styles.gridContainer, isMobile && { flexDirection: 'column' }]}>
        {latest?.temperature !== undefined && (
          <View style={[styles.gridItem, isMobile && { width: '100%' }]}>
            <LatestTempReading value={latest.temperature} />
          </View>
        )}

        {latest?.humidity !== undefined && (
          <View style={[styles.gridItem, isMobile && { width: '100%' }]}>
            <LatestHumReading value={latest.humidity} />
          </View>
        )}

        {stats?.temperature && (
          <View style={[styles.gridItem, isMobile && { width: '100%' }]}>
            <MinMaxTemp min={stats.temperature.min} max={stats.temperature.max} />
          </View>
        )}

        {stats?.humidity && (
          <View style={[styles.gridItem, isMobile && { width: '100%' }]}>
            <MinMaxHum min={stats.humidity.min} max={stats.humidity.max} />
          </View>
        )}
      </View>

      <Move_Device_Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        deviceId={deviceId}
        currentRoomId={null} // opcional
        availableRooms={rooms}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f8f9fa',
  },
  header: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 20,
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
    marginBottom: 20,
  },
  moveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginBottom: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
  },
  moveButtonText: {
    color: '#1a365d',
    marginLeft: 6,
    fontWeight: '600',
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

