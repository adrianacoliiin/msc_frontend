import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  useWindowDimensions,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/Auth_Context';
import { getLatestTelemetry, getTelemetryStats } from '../../api/telemetry_Api';
import { Ionicons } from '@expo/vector-icons';


import LatestReadingMQ4 from './mediciones/mq4/latest_reading_mq4';
import MinMaxMQ4 from './mediciones/mq4/min_max_mq4';
import StatusMQ4 from './mediciones/mq4/status_mq4';
import Move_Device_Modal from '../../screens/modales/device/Move_Device_Modal';

interface PropsWeb {
  deviceId?: string;
  deviceName?: string;
  onBack?: () => void;
  currentRoomId?: string;
}

export default function Sensor_Detail_MQ4(props: PropsWeb) {
  const route = useRoute();
  const { token } = useAuth();
  const { width } = useWindowDimensions();
  const isMobile = width < 768;

  const { deviceId, deviceName, currentRoomId } = props;

  const [latest, setLatest] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [stats, setStats] = useState<{ min: number; max: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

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
      <View style={{ marginTop: 20, marginBottom: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        
        <Text style={styles.title}>{deviceName || 'Sensor MQ4'}</Text>

        {deviceId && (
        <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.moveButton}>
          <Ionicons name="swap-horizontal-outline" size={18} color="#1a365d" style={{ marginRight: 6 }} />
          <Text style={styles.moveText}>Mover</Text>
        </TouchableOpacity>

        )}
      </View>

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

      <Move_Device_Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        deviceId={deviceId!}
        currentRoomId={currentRoomId || ''}
        onDeviceMoved={() => setModalVisible(false)}
      />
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
    color: '#1a365d',
  },
moveButton: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#e5ecf5',
  paddingHorizontal: 12,
  paddingVertical: 6,
  borderRadius: 8,
},
moveText: {
  color: '#1a365d',
  fontWeight: '600',
  fontSize: 14,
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
