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
import { useAuth } from '../../context/Auth_Context';
import { DEVICES_URL } from '@env';

const Habitaciones = () => {
  const { width } = useWindowDimensions();
  const isWeb = width > 800;

  const { token, user } = useAuth();
  const isAdmin = user?.role === 'admin';


  const [rooms, setRooms] = useState<{ _id: string; name: string }[]>([]);
  const [modalVisible, setModalVisible] = useState(false);

  const handleRoomCreated = () => {
  // Refresca la lista de habitaciones
  fetchRooms();
  };


  // Mueve esto fuera del useEffect para poder usarlo en `handleRoomCreated`
  const fetchRooms = async () => {
    try {
      const res = await fetch(`${DEVICES_URL}/api/rooms`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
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
            <Room_List />
          </View>
        </ScrollView>
      ) : (
        <>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <Room_List />
          </ScrollView>
        </>
      )}

      {isAdmin && (
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={28} color="white" />
        </TouchableOpacity>
      )}
      
      <Add_Room_Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onRoomCreated={handleRoomCreated}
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
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 20,
  },
  addButton: {
    width: 45,
    height: 45,
    borderRadius: 30,
    backgroundColor: '#1a365d',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  editButton: {
    width: 45,
    height: 45,
    borderRadius: 30,
    backgroundColor: '#1a365d',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  deleteButton: {
    width: 45,
    height: 45,
    borderRadius: 30,
    backgroundColor: '#FF4444',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  floatingButton: {
  position: 'absolute',
  bottom: 30,
  right: 30,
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

});

export default Habitaciones;
