import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useAuth } from '../../../context/Auth_Context';
import Toast from 'react-native-toast-message';
import { updateRoom } from '../../../api/room_Api';

interface Props {
  visible: boolean;
  roomId: string;
  currentName: string;
  onClose: () => void;
  onRoomRenamed: () => void;
}

export default function Rename_Room_Modal({
  visible,
  roomId,
  currentName,
  onClose,
  onRoomRenamed,
}: Props) {
  const [newName, setNewName] = useState(currentName);
  const [error, setError] = useState('');

  const { token } = useAuth();

  useEffect(() => {
    setNewName(currentName);
    setError('');
  }, [currentName, visible]);

  const handleRename = async () => {
    if (!newName.trim()) {
      setError('El nombre no puede estar vacío');
      return;
    }

    try {
console.log('🔧 Renombrando habitación:', { roomId, newName: newName.trim() });

const res = await updateRoom(token, roomId, newName.trim());
console.log('📩 Respuesta rename:', res);

      if (res.success) {
        Toast.show({
          type: 'success',
          text1: 'Habitación renombrada',
        });
        onRoomRenamed(); // 🔄 refrescar lista
        onClose(); // 🚪 cerrar modal
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error al renombrar',
          text2: res.error || '',
        });
      }
        } catch (err) {
        console.error('❌ Error al renombrar habitación:', err);
        Toast.show({
            type: 'error',
            text1: 'Error de red',
        });
        }

  };

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Renombrar Habitación</Text>

          <Text style={styles.label}>Nuevo nombre</Text>
          <TextInput
            style={[styles.input, error ? styles.errorInput : null]}
            value={newName}
            onChangeText={setNewName}
            placeholder="Ej: Farmacia"
          />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.buttons}>
            <TouchableOpacity onPress={onClose} style={styles.cancel}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleRename} style={styles.save}>
              <Text style={styles.saveText}>Guardar</Text>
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
    marginBottom: 6,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 6,
    color: '#000',
    backgroundColor: '#fafafa',
  },
  errorInput: {
    borderColor: '#d00',
    backgroundColor: '#ffecec',
  },
  errorText: {
    color: '#d00',
    fontSize: 12,
    marginBottom: 8,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 20,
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
});
