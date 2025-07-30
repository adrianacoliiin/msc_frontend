// screens/modales/devices/Move_Device_Modal.tsx
import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../../context/Auth_Context';
import { getRooms } from '../../../api/room_Api';
import { updateDevice } from '../../../api/device_Api';

interface Props {
  visible: boolean;
  onClose: () => void;
  deviceId: string;
  currentRoomId: string;
  onDeviceMoved?: () => void;
}

export default function Move_Device_Modal({ visible, onClose, deviceId, currentRoomId, onDeviceMoved }: Props) {
  const { token } = useAuth();
  const [rooms, setRooms] = useState<any[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string>('');

  useEffect(() => {
    if (visible) fetchRooms();
  }, [visible]);

  const fetchRooms = async () => {
    try {
      const res = await getRooms(token);
      const allRooms = res.data || [];
      const filtered = allRooms.filter((room: any) => room._id !== currentRoomId);
      setRooms(filtered);
      if (filtered.length > 0) setSelectedRoom(filtered[0]._id);
    } catch (err) {
      console.error('Error fetching rooms:', err);
    }
  };

  const handleMove = async () => {
    try {
      const res = await updateDevice(token, deviceId, { roomId: selectedRoom });
      if (res.success) {
        Toast.show({ type: 'success', text1: 'Dispositivo movido exitosamente' });
        onDeviceMoved?.();
        onClose();
      } else {
        Toast.show({ type: 'error', text1: 'Error al mover el dispositivo', text2: res.error || '' });
      }
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Error de red', text2: 'No se pudo conectar al servidor' });
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Mover Dispositivo</Text>

          <Text style={styles.label}>Nueva habitación</Text>
          <Picker
            selectedValue={selectedRoom}
            onValueChange={setSelectedRoom}
            style={styles.picker}
          >
            {rooms.map((room) => (
              <Picker.Item key={room._id} label={room.name} value={room._id} />
            ))}
          </Picker>

          <View style={styles.buttons}>
            <TouchableOpacity onPress={onClose} style={styles.cancel}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleMove} style={styles.save}>
              <Text style={styles.saveText}>Mover</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#000000aa',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 500,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
    color: '#1a365d',
  },
  label: {
    fontWeight: 'bold',
    margin: 8,
    marginBottom: 4,
    color: '#333',
  },
  picker: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'web' ? 10 : 8,
    marginBottom: 12,
    fontSize: 14,
    backgroundColor: '#fff',
    ...Platform.select({
      web: {
        appearance: 'none',
        WebkitAppearance: 'none',
        MozAppearance: 'none',
        outline: 'none',
      },
    }),
  },
  cancel: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  cancelText: {
    color: '#000',
    fontWeight: '500',
  },
  save: {
    backgroundColor: '#1a365d',
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  saveText: {
    color: '#fff',
    fontWeight: '500',
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 20,
  },
});
