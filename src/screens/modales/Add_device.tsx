// src/components/modals/AddDeviceModal.tsx
import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import Rounded_Button from '../../components/botones/Rounded_Button';
import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Field from '../../components/botones/Rounded_Field';


interface Props {
  visible: boolean;
  onClose: () => void;
  selectedRoom: string;
  setSelectedRoom: (value: string) => void;
  deviceName: string;
  setDeviceName: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  newRoomName: string;
  setNewRoomName: (value: string) => void;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function Add_Device({
  visible,
  onClose,
  deviceName,
  setDeviceName,
  description,
  setDescription,
  newRoomName,
  setNewRoomName,
}: Props) {

    const [showOptions, setShowOptions] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState('');

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.bottomSheet}>
          {/* Encabezado */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="arrow-back" size={24} color="#2C3E73" />
            </TouchableOpacity>
            <Text style={styles.title}>Agregar dispositivos</Text>
          </View>

          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
            {/* Selector de habitación */}

            <View style={styles.center_cont}>

                <Rounded_Field
                label="Elegir habitación"
                onPress={() => setShowOptions(true)}
                iconName="location-outline"
                variant="select"
                />

                <Rounded_Field
                label="Crear habitación (opcional)"
                onPress={() => console.log('Crear')}
                iconName="arrow-up-right"
                />


                {/* Nombre del dispositivo */}
                <Rounded_Input
                placeholder="Nombre del dispositivo"
                value={deviceName}
                onChangeText={setDeviceName}
                iconLeft={<Ionicons name="hardware-chip-outline" size={20} color="#757575" />}
                />

                {/* Descripción */}
                <Rounded_Input
                placeholder="Descripción"
                value={description}
                onChangeText={setDescription}
                iconLeft={<Ionicons name="document-text-outline" size={20} color="#757575" />}
                />

                <Rounded_Button
                title="Aceptar"
                filled
                onPress={onClose}
                extraStyle={{ marginTop: 20 }}
                />

            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: '#00000088',
  },
  bottomSheet: {
    backgroundColor: 'white',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 20,
    maxHeight: SCREEN_HEIGHT * 0.9,

  },
  center_cont:{
    alignSelf:'center',
    width:'95%',
    maxWidth:700,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 44,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  field: {
    backgroundColor: '#f0f0f0',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
  },
  icon: {
    marginRight: 8,
  },
  placeholder: {
    fontSize: 14,
    color: '#666',
  },
  roomList: {
    backgroundColor: '#eee',
    borderRadius: 12,
    marginBottom: 12,
  },
  roomOption: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomColor: '#ccc',
    borderBottomWidth: 1,
  },
  roomText: {
    fontSize: 14,
    color: '#333',
  },
});

