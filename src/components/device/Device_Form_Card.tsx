// src/components/device/Device_Form_Card.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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
}: Props) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        {type === 'add' ? 'Agregar dispositivos' : 'Editar dispositivos'}
      </Text>

      <Text style={styles.label}>
        {type === 'add' ? 'Elegir habitación' : 'Elegir habitación'}
      </Text>
      <View style={styles.roomRow}>
        <TouchableOpacity
          onPress={() => setSelectedRoom('Habitacion 1')}
          style={styles.checkboxRow}
        >
          <Text>Habitación 1</Text>
          <Text>{selectedRoom === 'Habitacion 1' ? '✅' : '⬜️'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSelectedRoom('Habitacion 2')}
          style={styles.checkboxRow}
        >
          <Text>Habitación 2</Text>
          <Text>{selectedRoom === 'Habitacion 2' ? '✅' : '⬜️'}</Text>
        </TouchableOpacity>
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
          {/* Aquí puedes poner dropdown de dispositivos por habitación si lo tienes */}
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

      <TouchableOpacity style={styles.button} onPress={onSubmit}>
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
    backgroundColor: '#203D7F',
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
    justifyContent: 'space-between',
  },
  checkboxRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
});
