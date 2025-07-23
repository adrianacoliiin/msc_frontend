import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import Room_List from '../../components/Rooms/Room_list';
import Add_Room_Modal from '../modales/rooms/Add_Room';
import Add_Device_Modal from '../modales/rooms/Add_Device';
import { useAuth } from '../../context/Auth_Context';
import { getRooms } from '../../api/room_Api';

interface HabitacionesProps {
  onSelectDevice?: (device: { deviceId: string; deviceName: string }) => void;
}

const Habitaciones: React.FC<HabitacionesProps> = ({ onSelectDevice }) => {
  const { width } = useWindowDimensions();
  const isWeb = width > 800;

  const { token, user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [rooms, setRooms] = useState<{ _id: string; name: string }[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [deviceModalVisible, setDeviceModalVisible] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleRoomCreated = () => {
    fetchRooms();
    setRefreshTrigger(prev => prev + 1);
  };

  const handleDeviceCreated = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const fetchRooms = async () => {
    try {
      const json = await getRooms(token);
      if (json.success) setRooms(json.data);
    } catch (error) {
      console.error('Error al cargar habitaciones', error);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Habitaciones</Text>
        <TouchableOpacity style={styles.menuButton}>
          <Ionicons name="ellipsis-horizontal" size={24} color="#212529" />
        </TouchableOpacity>
      </View>

      {isWeb ? (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            padding: 20,
            gap: 20,
            flexGrow: 1,
          }}
        >
          <View style={{ flex: 2, maxWidth: '90%' }}>
            <Room_List refresh={refreshTrigger} onSelectDevice={onSelectDevice} />
          </View>
        </ScrollView>
      ) : (
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <Room_List refresh={refreshTrigger} onSelectDevice={onSelectDevice} />
        </ScrollView>
      )}

      {isAdmin && (
        <View style={styles.floatingButtonGroup}>
          <TouchableOpacity
            style={styles.floatingButton}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="home" size={24} color="white" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.floatingButton}
            onPress={() => setDeviceModalVisible(true)}
          >
            <Ionicons name="hardware-chip" size={24} color="white" />
          </TouchableOpacity>
        </View>
      )}

      <Add_Room_Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onRoomCreated={handleRoomCreated}
      />

      <Add_Device_Modal
        open={deviceModalVisible}
        onClose={() => {
          setDeviceModalVisible(false);
          handleDeviceCreated();
        }}
        rooms={rooms}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#f8f9fa',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    paddingTop: 30,
  },
  menuButton: {
    padding: 5,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  floatingButton: {
    backgroundColor: '#1a365d',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  floatingButtonGroup: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    flexDirection: 'column',
    gap: 16,
  },
});

export default Habitaciones;
