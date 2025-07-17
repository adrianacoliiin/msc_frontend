// src/modales/EditFieldModal.tsx
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Web_Button from '../../components/botones/Web_button';

interface Props {
  visible: boolean;
  onClose: () => void;
  field: 'name' | 'password';
  currentValue: string;
  onSave: (value: string) => void;
}

export default function EditFieldModal({ visible, onClose, field, currentValue, onSave }: Props) {
  const [value, setValue] = useState('');
  const [confirmValue, setConfirmValue] = useState('');
  const isPassword = field === 'password';

  useEffect(() => {
    setValue('');
    setConfirmValue('');
  }, [visible]);

  const handleSave = () => {
    if (isPassword && value !== confirmValue) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }
    onSave(value);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.title}>Editar {field === 'name' ? 'Nombre' : 'Contraseña'}</Text>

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
              placeholder="Nuevo nombre"
              style={styles.input}
              value={value}
              onChangeText={setValue}
            />
          )}

          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
              <Ionicons name="close" size={20} color="#203D7F" style={{paddingLeft:5}} />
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
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'web' ? 10 : 8,
    marginBottom: 12,
    fontSize: 14,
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
    borderWidth:1,
    borderColor:'#203D7F',
    borderRadius:10,
    maxHeight:45,
    width:90,


  },
  cancelText: {
    padding:0,
    color: '#203D7F',
    marginLeft: 4,
  },
});