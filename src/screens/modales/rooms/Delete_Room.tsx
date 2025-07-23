import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '../../../context/Auth_Context';
import Toast from 'react-native-toast-message';
import { getDevicesByRoom, deleteRoom } from '../../../api/room_Api';

interface Props {
  visible: boolean;
  roomId: string;
  onClose: () => void;
  onRoomDeleted: () => void;
}

export default function Delete_Room_Confirm_Modal({
  visible,
  roomId,
  onClose,
  onRoomDeleted,
}: Props) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);

    console.log('🗑️ Intentando eliminar habitación:', roomId);


    try {
const resDevices = await getDevicesByRoom(token, roomId);
console.log('📦 Dispositivos en habitación:', resDevices);

      if (resDevices.success && resDevices.data.length > 0) {
        Toast.show({
          type: 'error',
          text1: 'No se puede eliminar',
          text2: 'La habitación contiene dispositivos',
        });
        setLoading(false);
        onClose();
        return;
      }

     const resDelete = await deleteRoom(token, roomId);
console.log('✅ Respuesta delete:', resDelete);

      if (resDelete.success) {
        Toast.show({
          type: 'success',
          text1: 'Habitación eliminada',
        });
        onRoomDeleted(); // 🔄 refrescar
        onClose(); // 🚪 cerrar modal
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error al eliminar',
          text2: resDelete.error || '',
        });
      }
} catch (error) {
  console.error('❌ Error al eliminar habitación:', error);
  Toast.show({
    type: 'error',
    text1: 'Error de red',
  });
}


    setLoading(false);
  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>¿Eliminar habitación?</Text>
          <Text style={styles.subtitle}>
            Esta acción no se puede deshacer.
          </Text>

          <View style={styles.buttons}>
            <TouchableOpacity onPress={onClose} style={styles.cancel}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleDelete}
              style={styles.delete}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.deleteText}>Eliminar</Text>
              )}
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
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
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
  delete: {
    backgroundColor: '#d32f2f',
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  deleteText: {
    color: '#fff',
    fontWeight: '500',
  },
});
