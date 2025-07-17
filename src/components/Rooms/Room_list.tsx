import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DEVICES_URL } from '@env';
import { useAuth } from '../../context/Auth_Context';

const Room_List = () => {
  const [rooms, setRooms] = useState([]);
  const [devicesByRoom, setDevicesByRoom] = useState({});
  const { token } = useAuth();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const res = await fetch(`${DEVICES_URL}/api/rooms`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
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
      const res = await fetch(`${DEVICES_URL}/api/devices/room/${roomId}`, {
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

  const handleVerReporte = (deviceId: string) => {
    console.log('Ver reporte para dispositivo:', deviceId);
    // Aquí puedes hacer navegación si quieres
  };

  return (
    <>
      {rooms.map(room => (
        <View key={room._id} style={styles.habitacionContainer}>
          <Text style={styles.habitacionTitle}>{room.name}</Text>
          <View style={styles.dispositivosGrid}>
            {(devicesByRoom[room._id] || []).map((device) => (
              <View key={device._id} style={styles.dispositivoCard}>
                <Text style={styles.dispositivoTitle}>{device.name}</Text>
                <TouchableOpacity
                  style={styles.reporteButton}
                  onPress={() => handleVerReporte(device._id)}
                >
                  <Text style={styles.reporteButtonText}>Ver reporte</Text>
                  <Ionicons name="chevron-forward" size={16} color="#666" />
                </TouchableOpacity>
              </View>
            ))}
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
  },
  dispositivoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a365d',
    marginBottom: 10,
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
