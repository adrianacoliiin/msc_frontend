import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  SafeAreaView,
  Modal,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';


//my components 0_0
import Add_Device from '../modales/Add_device';
import Edit_Device from '../modales/Edit_device';
import Device_Form_Card from '../../components/device/Device_Form_Card';
import Room_List from '../../components/Rooms/Room_list';


const { height: SCREEN_HEIGHT } = Dimensions.get('window');



const Devices = () => {

  const { width } = useWindowDimensions();
  const isWeb = width > 800;


  const [searchText, setSearchText] = useState('');
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  // State for modal and form fields
  const [modalType, setModalType] = useState<'add' | 'edit' | null>(null);


  const [selectedRoom, setSelectedRoom] = useState('');
  const [deviceName, setDeviceName] = useState('');
  const [description, setDescription] = useState('');
  const [newRoomName, setNewRoomName] = useState('');

  // Datos de ejemplo
  const habitaciones = [
    {
      id: 1,
      nombre: 'Habitacion 1',
      dispositivos: [
        { id: 1, nombre: 'Dispositivo 1' },
        { id: 2, nombre: 'Dispositivo 1' },
        { id: 3, nombre: 'Dispositivo 1' },
        { id: 4, nombre: 'Dispositivo 1' },
      ]
    },
    {
      id: 2,
      nombre: 'Habitacion 2',
      dispositivos: [
        { id: 5, nombre: 'Dispositivo 1' },
        { id: 6, nombre: 'Dispositivo 1' },
        { id: 7, nombre: 'Dispositivo 1' },
      ]
    }
  ];

  const handleVerReporte = (dispositivoId) => {
    console.log('Ver reporte para dispositivo:', dispositivoId);
  };

  const handleAgregarDispositivo = () => {
    setModalType('add');
  };



  const handleEditarDispositivo = () => {
    setModalType('edit');
  };

const handleCloseModal = () => {
  setModalType(null);
  setSelectedRoom('');
  setDeviceName('');
  setDescription('');
  setNewRoomName('');
};



  const renderDispositivo = (dispositivo) => (
    <View key={dispositivo.id} style={styles.dispositivoCard}>
      <Text style={styles.dispositivoTitle}>{dispositivo.nombre}</Text>
      <TouchableOpacity 
        style={styles.reporteButton}
        onPress={() => handleVerReporte(dispositivo.id)}
      >
        <Text style={styles.reporteButtonText}>Ver reporte</Text>
        <Ionicons name="chevron-forward" size={16} color="#666" />
      </TouchableOpacity>
    </View>
  );

  const renderHabitacion = (habitacion) => (
    <View key={habitacion.id} style={styles.habitacionContainer}>
      <Text style={styles.habitacionTitle}>{habitacion.nombre}</Text>
      <View style={styles.dispositivosGrid}>
        {habitacion.dispositivos.map(dispositivo => renderDispositivo(dispositivo))}
      </View>
    </View>
  );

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

      {/* Desde aqui */}

      {isWeb ? (
          // 📱💻 Versión Web: layout con columnas
            <ScrollView
    style={{ flex: 1 }}
    contentContainerStyle={{ flexDirection: 'row', alignItems: 'flex-start', padding: 20, gap: 20, flexGrow: 1 }}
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
                onSubmit={() => {
                  console.log('Agregar');
                  handleCloseModal();
                }}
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
                onSubmit={() => {
                  console.log('Editar');
                  handleCloseModal();
                }}
              />
            </View>
            </ScrollView>

        ) : (
          // 📱 Versión móvil: botones + scroll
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
              {habitaciones.map(habitacion => renderHabitacion(habitacion))}
            </ScrollView>
          </>
        )}





          {/* Hasta Aqui */}

      

          {/* Modals */}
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
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  editButton: {
    width: 55,
    height: 55,
    borderRadius: 30,
    backgroundColor: '#203D7F',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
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
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  dispositivoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#203D7F',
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
  webLayout: {
  flex: 1,
  flexDirection: 'row',
  width: '100%',
  padding: 20,
  gap: 20,
},
webLeftColumn: {
  flex: 2,
  maxWidth: '70%',
},
webRightColumn: {
  flex: 1,
  maxWidth: '30%',
  gap: 20,
},


}); 

export default Devices;
