import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  SafeAreaView,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import Edit_Device from '../modales/Edit_device';
import Add_Device from '../modales/Add_device';
import Device_Form_Card from '../../components/device/Device_Form_Card';
import Room_List from '../../components/Rooms/Room_list';
import { useAuth } from '../../context/Auth_Context'; // Para acceder al token
import { useEffect, useState as useStateHook } from 'react';
import { API_URL_DEVICES } from '@env';

const Devices = () => {
  const { width } = useWindowDimensions();
  const isWeb = width > 800;

  const { token } = useAuth();

  const [searchText, setSearchText] = useState('');
  const [modalType, setModalType] = useState<'add' | 'edit' | null>(null);
  const [selectedRoom, setSelectedRoom] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [description, setDescription] = useState('');
  const [newRoomName, setNewRoomName] = useState('');
  const [rooms, setRooms] = useStateHook<{ _id: string; name: string }[]>([]);

  const handleAgregarDispositivo = () => setModalType('add');
  const handleEditarDispositivo = () => setModalType('edit');

  const handleCloseModal = () => {
    setModalType(null);
    setSelectedRoom('');
    setDeviceName('');
    setDescription('');
    setNewRoomName('');
  };

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await fetch(`${API_URL_DEVICES}/api/rooms`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.success) setRooms(json.data);
      } catch (error) {
        console.error('Error al cargar habitaciones', error);
      }
    };
    fetchRooms();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dispositivos</Text>
        <TouchableOpacity style={styles.menuButton}>
          <Ionicons name="ellipsis-horizontal" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            value={searchText}
            onChangeText={setSearchText}
            placeholderTextColor="#999"
          />
        </View>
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
          <View style={{ flex: 2, maxWidth: '70%' }}>
            <Room_List />
          </View>

          <View style={{ flex: 1, maxWidth: '30%', gap: 20 }}>
            <Device_Form_Card
              type="add"
              selectedRoom={selectedRoom}
              setSelectedRoom={setSelectedRoom}
              newRoomName={newRoomName}
              setNewRoomName={setNewRoomName}
              deviceName={deviceName}
              setDeviceName={setDeviceName}
              description={description}
              setDescription={setDescription}
              onSubmit={handleCloseModal}
              token={token}
              rooms={rooms}
            />
            <Device_Form_Card
              type="edit"
              selectedRoom={selectedRoom}
              setSelectedRoom={setSelectedRoom}
              newRoomName={newRoomName}
              setNewRoomName={setNewRoomName}
              deviceName={deviceName}
              setDeviceName={setDeviceName}
              description={description}
              setDescription={setDescription}
              onSubmit={handleCloseModal}
              token={token}
              rooms={rooms}
              selectedDevice={{ id: '' }} // Puedes conectarlo luego al dispositivo real
            />
          </View>
        </ScrollView>
      ) : (
        <>
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.addButton} onPress={handleAgregarDispositivo}>
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.editButton} onPress={handleEditarDispositivo}>
              <Ionicons name="create-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <Room_List />
          </ScrollView>

  {/* ✅ Modales para versión móvil */}
  {modalType === 'add' && (
    <Add_Device
      visible={true}
      onClose={handleCloseModal}
      selectedRoom={selectedRoom}
      setSelectedRoom={setSelectedRoom}
      deviceName={deviceName}
      setDeviceName={setDeviceName}
      description={description}
      setDescription={setDescription}
      newRoomName={newRoomName}
      setNewRoomName={setNewRoomName}
    />
  )}

  {modalType === 'edit' && (
    <Edit_Device
      visible={true}
      onClose={handleCloseModal}
      selectedRoom={selectedRoom}
      setSelectedRoom={setSelectedRoom}
      deviceName={deviceName}
      setDeviceName={setDeviceName}
      description={description}
      setDescription={setDescription}
      newRoomName={newRoomName}
      setNewRoomName={setNewRoomName}
    />
  )}
        </>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  menuButton: {
    padding: 5,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 45,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 20,
    gap: 20,
  },
  addButton: {
    width: 55,
    height: 55,
    borderRadius: 30,
    backgroundColor: '#203D7F',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  editButton: {
    width: 55,
    height: 55,
    borderRadius: 30,
    backgroundColor: '#203D7F',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
});

export default Devices;
