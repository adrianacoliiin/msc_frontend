// src/modales/EditUserModal.tsx
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Web_Button from '../../components/botones/Web_button';
import { Picker } from '@react-native-picker/picker';

interface Props {
  visible: boolean;
  onClose: () => void;
  user: {
    id: string;
    name?: string | null;
    status?: string | null;
    role: 'admin' | 'tech' | 'user';
  };
  token: string;
  onUserUpdated: (updatedUser: any) => void;
}

export default function EditUserModal({ visible, onClose, user, token, onUserUpdated }: Props) {
  const [name, setName] = useState(user.name || '');
  const [status, setStatus] = useState(user.status || 'active');
  const [role, setRole] = useState(user.role);

  useEffect(() => {
    if (visible) {
      setName(user.name || '');
      setStatus(user.status || 'active');
      setRole(user.role);
    }
  }, [visible]);

  const handleSave = async () => {
    try {
      const res = await fetch(`${process.env.USERS_URL}/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, status, role }),
      });

      const json = await res.json();
      if (res.ok) {
        onUserUpdated(json.data);
      } else {
        console.error('Error updating user', json);
        alert(json.message || 'Error al actualizar');
      }
    } catch (err) {
      console.error(err);
      alert('Error de red');
    } finally {
      onClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Editar Usuario</Text>

          <TextInput
            placeholder="Nombre"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Estatus</Text>
          <View style={styles.pickerContainer}>
            <Picker selectedValue={status} onValueChange={setStatus}>
              <Picker.Item label="Activo" value="active" />
              <Picker.Item label="Inactivo" value="inactive" />
            </Picker>
          </View>

          <Text style={styles.label}>Rol</Text>
          <View style={styles.pickerContainer}>
            <Picker selectedValue={role} onValueChange={setRole}>
              <Picker.Item label="Administrador" value="admin" />
              <Picker.Item label="Usuario" value="user" />
            </Picker>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Ionicons name="close" size={20} color="#203D7F" />
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <Web_Button title="Guardar" onPress={handleSave} style={{ paddingHorizontal: 20 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#00000066',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 20,
    width: '90%',
    maxWidth: 500,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#203D7F',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'web' ? 10 : 8,
    marginBottom: 12,
    fontSize: 14,
  },
  pickerContainer: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  cancelText: {
    color: '#203D7F',
    marginLeft: 4,
  },
});
