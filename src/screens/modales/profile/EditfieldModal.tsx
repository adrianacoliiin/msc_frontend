// src/modales/EditFieldModal.tsx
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
import Toast from 'react-native-toast-message';

interface Props {
  visible: boolean;
  onClose: () => void;
  field: 'name' | 'last_name' | 'password' | 'email';
  currentName?: string;
  currentLastName?: string;
  token: string;
  onUpdate: () => void;
}

export default function EditFieldModal({ visible, onClose, field, currentName = '', currentLastName = '', token, onUpdate }: Props) {
  const isPassword = field === 'password';
  const isEmail = field === 'email';
  const [value, setValue] = useState('');
  const [confirmValue, setConfirmValue] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      if (field === 'name') setValue(currentName);
      else if (field === 'last_name') setValue(currentLastName);
      else setValue('');
      setConfirmValue('');
      setError('');
    }
  }, [visible, field, currentName, currentLastName]);

  const validatePassword = (password: string) => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return regex.test(password);
  };

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSave = async () => {
    setError('');

    if (!value || (isPassword && !confirmValue)) {
      setError('Por favor llena todos los campos.');
      return;
    }

    if (isPassword) {
      if (value !== confirmValue) {
        setError('Las contraseñas no coinciden.');
        return;
      }
      if (!validatePassword(value)) {
        setError('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.');
        return;
      }
    }

    if (isEmail && !validateEmail(value)) {
      setError('Correo inválido.');
      return;
    }

    try {
      const res = await fetch(`${process.env.USERS_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(
          isPassword
            ? { password: value }
            : field === 'name'
            ? { name: value }
            : field === 'last_name'
            ? { last_name: value }
            : { email: value }
        ),
      });

      const json = await res.json();
      if (res.ok) {
        Toast.show({
          type: 'success',
          text1: 'Actualización con Éxito',
          position: 'top',
        });
        onUpdate();
        onClose();
      } else {
        setError(json.error || 'Intenta de nuevo');
        Toast.show({
          type: 'error',
          text1: 'Error al actualizar',
          text2: json.error || 'Intenta de nuevo',
          position: 'top',
        });
      }
    } catch (err) {
      console.error(err);
      setError('Error de red');
      Toast.show({
        type: 'error',
        text1: 'Error de red',
        position: 'top',
      });
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Editar {field === 'name' ? 'Nombre' : field === 'last_name' ? 'Apellido' : field === 'password' ? 'Contraseña' : 'Correo'}</Text>

          {isPassword ? (
            <>
              <TextInput
                placeholder="Nueva contraseña"
                secureTextEntry
                style={styles.input}
                value={value}
                onChangeText={setValue}
              />
              <TextInput
                placeholder="Confirmar nueva contraseña"
                secureTextEntry
                style={styles.input}
                value={confirmValue}
                onChangeText={setConfirmValue}
              />
            </>
          ) : (
            <TextInput
              placeholder={`Nuevo ${field === 'name' ? 'nombre' : field === 'last_name' ? 'apellido' : 'correo'}`}
              style={styles.input}
              value={value}
              onChangeText={setValue}
              keyboardType={isEmail ? 'email-address' : 'default'}
              autoCapitalize={isEmail ? 'none' : 'sentences'}
            />
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}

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
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'web' ? 10 : 8,
    marginBottom: 12,
    fontSize: 14,
  },
  error: {
    color: 'red',
    fontSize: 13,
    marginBottom: 8,
    textAlign: 'left',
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
