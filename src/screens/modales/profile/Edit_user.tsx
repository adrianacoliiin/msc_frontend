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
import Web_Button from '../../../components/botones/Web_button';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';

interface Props {
  visible: boolean;
  onClose: () => void;
  user: {
    id: string;
    name?: string | null;
    status?: string | null;
    role: 'admin' | 'tech' | 'user';
    last_name?:string;
  };
  token: string;
  onUserUpdated: (updatedUser: any) => void;
}

export default function EditUserModal({ visible, onClose, user, token, onUserUpdated }: Props) {
  const [name, setName] = useState(user.name || '');
  const [status, setStatus] = useState(user.status || 'active');
  const [role, setRole] = useState(user.role);
  const [last_name, set_last_name]= useState(user.last_name || '');

  useEffect(() => {
    if (visible) {
      setName(user.name || '');
      setStatus(user.status || 'active');
      setRole(user.role);
      set_last_name(user.last_name|| '');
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
        body: JSON.stringify({ name, status, role, last_name }),
      });

      const json = await res.json();
      if (res.ok) {
        onUserUpdated(json.data);
              Toast.show({
                type: 'success',
                text1: 'Actualización con Exito',
                position: 'top',
              });
      } else {
        console.error('Error updating user', json);
              Toast.show({
                type: 'error',
                text1: 'Hubo un error al actualizar el usuario',
                text2: 'Intenta denuevo',
                position: 'top',
              });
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

          <Text style={styles.label}>Nombre</Text>
          <TextInput
            placeholder="Nombre"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />
          
          <Text style={styles.label}>Apellidos</Text>
          <TextInput
            placeholder="Apellidos"
            style={styles.input}
            value={last_name}
            onChangeText={set_last_name}
          />

          <Text style={styles.label}>Estatus</Text>
          <Picker
            selectedValue={status}
            onValueChange={setStatus}
            style={styles.input} // aplicar el mismo estilo del input
            dropdownIconColor="#000" // opcional, mejora el ícono
          >
            <Picker.Item label="Activo" value="active" />
            <Picker.Item label="Pendiente" value="pending" />
          </Picker>

          <Text style={styles.label}>Rol</Text>
          <Picker
            selectedValue={role}
            onValueChange={setRole}
            style={styles.input}
          >
            <Picker.Item label="Administrador" value="admin" />
            <Picker.Item label="Usuario" value="user" />
          </Picker>


        <View style={styles.buttonsContainer}>
          <TouchableOpacity onPress={onClose} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSave} style={styles.save}>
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
    color: '#1a365d',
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
  ...Platform.select({
    web: {
      appearance: 'none', // 🔥 elimina el borde nativo interno en web
      WebkitAppearance: 'none', // Safari
      MozAppearance: 'none', // Firefox
      outline: 'none',
    },
  }),
},


  buttonsContainer: {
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

