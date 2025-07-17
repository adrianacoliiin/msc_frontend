import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { createDevice, updateDevice } from '../../api/device_Api';

type Props = {
  type: 'add' | 'edit';
  selectedRoom: string;
  setSelectedRoom: (value: string) => void;
  newRoomName: string;
  setNewRoomName: (value: string) => void;
  deviceName: string;
  setDeviceName: (value: string) => void;
  description: string;
  setDescription: (value: string) => void;
  onSubmit: () => void;
  token: string;
  rooms: Array<{ _id: string; name: string }>;
  selectedDevice?: { id: string };
};

const Device_Form_Card = ({
  type,
  selectedRoom,
  setSelectedRoom,
  newRoomName,
  setNewRoomName,
  deviceName,
  setDeviceName,
  description,
  setDescription,
  onSubmit,
  token,
  rooms,
  selectedDevice
}: Props) => {
  const handleSubmit = async () => {
    if (!selectedRoom || !deviceName) {
      Alert.alert('Campos requeridos', 'Debes seleccionar una habitación y asignar un nombre al dispositivo.');
      return;
    }

    const payload = {
      name: deviceName,
      description,
      roomId: selectedRoom,
    };

    try {
      if (type === 'add') {
        const res = await createDevice(token, payload);
        if (res.success) {
          Alert.alert('Éxito', res.message || 'Dispositivo creado');
        } else {
          throw new Error(res.error || 'Error al crear');
        }
      } else {
        const res = await updateDevice(token, selectedDevice?.id!, payload);
        if (res.success) {
          Alert.alert('Éxito', res.message || 'Dispositivo actualizado');
        } else {
          throw new Error(res.error || 'Error al editar');
        }
      }
      onSubmit();
    } catch (error) {
      console.error('Error en Device_Form_Card:', error);
      Alert.alert('Error', 'No se pudo completar la acción');
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        {type === 'add' ? 'Agregar dispositivos' : 'Editar dispositivos'}
      </Text>

      <Text style={styles.label}>Elegir habitación</Text>
      <View style={styles.roomRow}>
        {rooms.map(room => (
          <TouchableOpacity
            key={room._id}
            onPress={() => setSelectedRoom(room._id)}
            style={styles.checkboxRow}
          >
            <Text>{room.name}</Text>
            <Text>{selectedRoom === room._id ? '✅' : '⬜️'}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {type === 'add' && (
        <>
          <Text style={styles.label}>Crear habitación (opcional)</Text>
          <TextInput
            placeholder="Nombre de nueva habitación"
            value={newRoomName}
            onChangeText={setNewRoomName}
            style={styles.input}
          />
        </>
      )}

      {type === 'edit' && (
        <>
          <Text style={styles.label}>Elegir dispositivo</Text>
          {/* Aquí puedes agregar un dropdown dinámico si lo necesitas */}
        </>
      )}

      <Text style={styles.label}>Nombre del dispositivo</Text>
      <TextInput
        placeholder="Dispositivo 1"
        value={deviceName}
        onChangeText={setDeviceName}
        style={styles.input}
      />

      <Text style={styles.label}>Descripción</Text>
      <TextInput
        placeholder="Descripción"
        value={description}
        onChangeText={setDescription}
        style={styles.input}
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Aceptar</Text>
      </TouchableOpacity>
    </View>
  );
};

export default Device_Form_Card;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 14,
    marginBottom: 20,
    width: 300,
  },
  title: {
    fontWeight: 'bold',
    fontSize: 18,
    marginBottom: 15,
  },
  label: {
    fontSize: 13,
    marginTop: 10,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 40,
    marginBottom: 8,
  },
  button: {
    marginTop: 12,
    backgroundColor: '#1a365d',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  roomRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 10,
  },
  checkboxRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingVertical: 4,
  },
});
