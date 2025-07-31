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
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../../context/Auth_Context';
import { getRooms } from '../../api/room_Api';
import { getLatestTelemetry, getTelemetryStats } from '../../api/telemetry_Api';
import Notification_Button from '../../components/botones/NotificationsButton';

import LatestTempReading from '../../components/Sensor_Details/mediciones/dht22_temp/latest_temp_reading';
import MinMaxHumidity from '../../components/Sensor_Details/mediciones/dht22_hum/min_max_hum';
import MinMaxTemp from '../../components/Sensor_Details/mediciones/dht22_temp/min_max_temp';
import LatestHumidityReading from '../../components/Sensor_Details/mediciones/dht22_hum/latest_hum_reading';

import LatestReadingMQ4 from '../../components/Sensor_Details/mediciones/mq4/latest_reading_mq4';
import MinMaxMQ4 from '../../components/Sensor_Details/mediciones/mq4/min_max_mq4';
import StatusMQ4 from '../../components/Sensor_Details/mediciones/mq4/status_mq4';

import MonitoringPir from '../../components/Sensor_Details/mediciones/monitoring_pir';
import SensorSelectorButtons from '../../components/botones/SensorSelectorButtons';

const Reports = () => {
  const { token } = useAuth();
  const [rooms, setRooms] = useState<any[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [telemetries, setTelemetries] = useState<Record<string, any>>({});
  const [selectedSensorId, setSelectedSensorId] = useState<string | null>(null);

  useEffect(() => {
    fetchRooms();
  }, []);

  useEffect(() => {
    if (selectedRoomId) {
      fetchDevicesAndTelemetry(selectedRoomId);
    }
  }, [selectedRoomId]);

  const fetchRooms = async () => {
    try {
      const res = await getRooms(token);
      if (res.success) {
        setRooms(res.data);
        if (res.data.length > 0 && !selectedRoomId) {
          setSelectedRoomId(res.data[0]._id);
        }
      }
    } catch (err) {
      console.error('Error al cargar habitaciones:', err);
    }
  };

  const fetchDevicesAndTelemetry = async (roomId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`${process.env.DEVICES_URL}/api/devices/room/${roomId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();

      if (data.success) {
        setDevices(data.data);
        const telemetryByDevice: Record<string, any> = {};

        const activeDevices = data.data.filter((d: any) => d.status === 'active');
        if (activeDevices.length > 0) {
          setSelectedSensorId(activeDevices[0]._id);
        }

        for (const device of data.data) {
          const sensorType = device.sensors?.[0]?.type;
          const id = device._id;

          if (device.status !== 'active') continue;

          try {
            if (sensorType === 'dht22') {
              const [latest, tempStats, humStats] = await Promise.all([
                getLatestTelemetry(id, 'dht22', token),
                getTelemetryStats(id, 'temperature', 'dht22', token),
                getTelemetryStats(id, 'humidity', 'dht22', token),
              ]);
              const temp = latest?.find((r: any) => r.metric === 'temperature');
              const hum = latest?.find((r: any) => r.metric === 'humidity');
              telemetryByDevice[id] = {
                type: 'dht22',
                latest: { temperature: temp?.value, humidity: hum?.value },
                stats: { temperature: tempStats, humidity: humStats },
              };
            }
            if (sensorType === 'mq4') {
              const [latestData, statsData] = await Promise.all([
                getLatestTelemetry(id, 'mq4', token),
                getTelemetryStats(id, 'gas', 'mq4', token),
              ]);
              const gas = latestData?.find((r: any) => r.metric === 'gas');
              telemetryByDevice[id] = {
                type: 'mq4',
                mq4: { value: gas?.value, timestamp: gas?.timestamp, stats: statsData },
              };
            }
            if (sensorType === 'pir') {
              const latestData = await getLatestTelemetry(id, 'pir', token);
              const motion = latestData?.find((r: any) => r.metric === 'motion');
              telemetryByDevice[id] = {
                type: 'pir',
                pir: { value: motion?.value, timestamp: motion?.timestamp },
              };
            }
          } catch (err) {
            console.error(`❌ Error al cargar telemetría del dispositivo ${device.name}:`, err);
          }
        }
        setTelemetries(telemetryByDevice);
      }
    } catch (err) {
      console.error('Error al obtener dispositivos o telemetría:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <ScrollView style={styles.container}>
      
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
 
      <Text style={styles.title}>Reportes por habitación</Text>

      <View style={styles.selectContainer}>
        <View style={{marginTop:20}}></View>
        <Text style={styles.label}>Selecciona una habitación:</Text>
        <View style={{marginTop:20}}></View>
        {Platform.OS === 'android' ? (
          <Picker
            selectedValue={selectedRoomId}
            onValueChange={(itemValue) => setSelectedRoomId(itemValue)}
            style={styles.picker}
          >
            <Picker.Item label="Selecciona una habitación" value={null} />
            {rooms.map((room) => (
              <Picker.Item key={room._id} label={room.name} value={room._id} />
            ))}
          </Picker>
        ) : (
          <select
            value={selectedRoomId ?? ''}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            style={styles.picker}
          >
            <option value="">Selecciona una habitación</option>
            {rooms.map((room) => (
              <option key={room._id} value={room._id}>{room.name}</option>
            ))}
          </select>
        )}
      </View>

      {Platform.OS !== 'web' && (
        <SensorSelectorButtons
          sensors={devices.filter((d) => d.status === 'active').map((d) => ({
            id: d._id,
            type: d.sensors?.[0]?.type,
          }))}
          selectedSensorId={selectedSensorId}
          onSelect={setSelectedSensorId}
        />
      )}

      {loading ? (
        <ActivityIndicator size="large" color="#1a365d" style={{ marginTop: 50 }} />
      ) : (
        (Platform.OS === 'web' ? devices : devices.filter((d) => d._id === selectedSensorId)).map((device) => {
          const sensorType = device.sensors?.[0]?.type;
          const telemetry = telemetries[device._id];

          if (!telemetry) {
            return (
              <View key={device._id} style={styles.deviceContainer}>
                <Text style={styles.deviceTitle}>{device.name}</Text>
                <Text style={styles.pendingText}>Dispositivo pendiente de activación</Text>
              </View>
            );
          }

          return (
            <View key={device._id} style={styles.deviceContainer}>
              <Text style={styles.deviceTitle}>{device.name}</Text>
              <View style={styles.gridContainer}>
                {telemetry.type === 'dht22' && (
                  <>
                    {telemetry.latest?.temperature !== undefined && (
                      <View style={styles.gridItem}>
                        <LatestTempReading value={telemetry.latest.temperature} />
                      </View>
                    )}
                    {telemetry.stats?.temperature && (
                      <View style={styles.gridItem}>
                        <MinMaxTemp min={telemetry.stats.temperature.min} max={telemetry.stats.temperature.max} />
                      </View>
                    )}
                    {telemetry.latest?.humidity !== undefined && (
                      <View style={styles.gridItem}>
                        <LatestHumidityReading value={telemetry.latest.humidity} />
                      </View>
                    )}
                    {telemetry.stats?.humidity && (
                      <View style={styles.gridItem}>
                        <MinMaxHumidity min={telemetry.stats.humidity.min} max={telemetry.stats.humidity.max} />
                      </View>
                    )}
                  </>
                )}

                {telemetry.type === 'mq4' && telemetry.mq4 && (
                  <>
                    <View style={styles.gridItem}>
                      <LatestReadingMQ4 value={telemetry.mq4.value} updatedAt={telemetry.mq4.timestamp} />
                    </View>
                    <View style={styles.gridItem}>
                      <StatusMQ4 value={telemetry.mq4.value} />
                    </View>
                    <View style={styles.gridItem}>
                      <MinMaxMQ4 min={telemetry.mq4.stats.min} max={telemetry.mq4.stats.max} />
                    </View>
                  </>
                )}

                {telemetry.type === 'pir' && telemetry.pir && (
                  <View style={[styles.gridItem, { width: '100%' }]}>
                    <MonitoringPir
                      label="Movimiento detectado"
                      value={telemetry.pir.value ? 'Sí' : 'No'}
                      icon="motion"
                      updatedAt={telemetry.pir.timestamp}
                    />
                  </View>
                )}
              </View>
            </View>
          );
        })
      )}
        
    </ScrollView>
    <Notification_Button />
    </>
    
    
  );

};

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#f8f9fa' },
  title: {    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    paddingTop: 30, },
  pendingText: { fontSize: 14, fontStyle: 'italic', color: '#f0a500', marginTop: 10 },
  selectContainer: { marginBottom: 30 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#2d3748' },

  picker: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'web' ? 10 : 8,
    fontSize: 14,
    backgroundColor: '#fff',
    ...Platform.select({
      web: {
        appearance: 'none',
        WebkitAppearance: 'none',
        MozAppearance: 'none',
        outline: 'none',
        height:40
      },
    }),
  },

  deviceContainer: {
    marginBottom: 40,
    borderBottomColor: '#e2e8f0',
    borderBottomWidth: 1,
    paddingBottom: 30,
  },
  deviceTitle: { fontSize: 18, fontWeight: '600', color: '#1a365d', marginBottom: 20 },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  gridItem: {
    width: Platform.OS === 'web' ? '48%' : '100%',
    marginBottom: 16,
  },
});

export default Reports;
