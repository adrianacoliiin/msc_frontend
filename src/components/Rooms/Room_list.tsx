import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { useAuth } from '../../context/Auth_Context';
import { getRooms } from '../../api/room_Api';

import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../routes/App_Navigator';
import Toast from 'react-native-toast-message';

interface RoomListProps {
  refresh: number;
  onSelectDevice?: (device: { deviceId: string; deviceName: string }) => void;
}

const Room_List: React.FC<RoomListProps> = ({ refresh, onSelectDevice }) => {
  const [rooms, setRooms] = useState<any[]>([]);
  const [devicesByRoom, setDevicesByRoom] = useState<Record<string, any[]>>({});
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { token } = useAuth();

  useEffect(() => {
    fetchRooms();
  }, [refresh]);

  const fetchRooms = async () => {
    try {
      const data = await getRooms(token);
      if (data.success) {
        setRooms(data.data);
        data.data.forEach(room => fetchDevices(room._id));
      }
    } catch (err) {
      console.error('Error fetching rooms:', err);
    }
  };

  const fetchDevices = async (roomId: string) => {
    try {
      const res = await fetch(`${process.env.DEVICES_URL}/api/devices/room/${roomId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setDevicesByRoom(prev => ({ ...prev, [roomId]: data.data }));
      }
    } catch (err) {
      console.error(`Error fetching devices for room ${roomId}:`, err);
    }
  };

 const handleVerReporte = (device: any) => {
  const { _id, name, sensors, status } = device;
  const payload = { deviceId: _id, deviceName: name, sensorType: sensors?.[0]?.type };

  if (status !== 'active') {
    Toast.show({
      type: 'error',
      text1: 'El dispositivo no está activo',
      text2: 'Por favor usa el token para vincularlo',
      position: 'top',
    });
    return;
  }

  if (onSelectDevice) {
    onSelectDevice(payload); // 👉 para Home con pestañas
  } else {
    switch (payload.sensorType) {
      case 'dht22':
        navigation.navigate('Sensor_Detail_DHT22', payload);
        break;
      case 'pir':
        navigation.navigate('Sensor_Detail_PIR', payload);
        break;
      case 'mq4':
        navigation.navigate('Sensor_Detail_MQ4', payload);
        break;
      default:
        Toast.show({
          type: 'error',
          text1: 'Sensor no soportado',
          text2: `Tipo: ${payload.sensorType}`,
          position: 'top',
        });
    }
  }
};

  const renderSensorIcon = (type: string) => {
    switch (type) {
      case 'mq4':
        return <MaterialCommunityIcons name="cloud-outline" size={24} color="#888" />;
      case 'pir':
        return <FontAwesome5 name="walking" size={20} color="#888" />;
      case 'dht22':
      default:
        return (
          <View style={{ flexDirection: 'row', gap: 5 }}>
            <Ionicons name="thermometer-outline" size={20} color="#888" />
            <Ionicons name="water-outline" size={20} color="#888" />
          </View>
        );
    }
  };

  return (
    <>
      {rooms.map(room => (
        <View key={room._id} style={styles.habitacionContainer}>
          <Text style={styles.habitacionTitle}>{room.name}</Text>
          <View style={styles.dispositivosGrid}>
            {(devicesByRoom[room._id] || []).map((device) => {
              const sensorType = device.sensors?.[0]?.type;
              return (
                <View key={device._id} style={styles.dispositivoCard}>
                  <View style={styles.iconTopRight}>
                    {renderSensorIcon(sensorType)}
                  </View>
                  <Text style={styles.dispositivoTitle}>{device.name}</Text>

                  <Text
                    style={{
                      color: device.status === 'active' ? 'green' : '#f0a500',
                      fontSize: 13,
                      fontWeight: '500',
                      marginBottom: 8,
                    }}
                  >
                    {device.status === 'active' ? 'Activo' : 'Pendiente'}
                  </Text>

                  <TouchableOpacity
                    style={styles.reporteButton}
                    onPress={() => handleVerReporte(device)}
                  >
                    <Text style={styles.reporteButtonText}>Ver información</Text>
                    <Ionicons name="chevron-forward" size={16} color="#666" />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        </View>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  habitacionContainer: {
    marginBottom: 30,
  },
  habitacionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  dispositivosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
  },
  dispositivoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    width: '47%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
    position: 'relative',
  },
  iconTopRight: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    gap: 5,
  },
  dispositivoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a365d',
    marginBottom: 10,
    paddingRight: 30,
  },
  reporteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reporteButtonText: {
    fontSize: 14,
    color: '#666',
  },
});

export default Room_List;
