import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useAuth } from '../../../context/Auth_Context';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';
import { createRoom } from '../../../api/room_Api';

interface Props {
  visible: boolean;
  onClose: () => void;
  onRoomCreated: () => void;
}

export default function Add_Room_Modal({ visible, onClose, onRoomCreated }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [floor, setFloor] = useState('1');
  const [errors, setErrors] = useState({ name: '', description: '' });

  const { token } = useAuth();

  const resetForm = () => {
    setName('');
    setDescription('');
    setFloor('1');
    setErrors({ name: '', description: '' });
  };

  const handleSubmit = async () => {
    setErrors({ name: '', description: '' });

    let hasError = false;
    const newErrors = { name: '', description: '' };

    if (!name.trim()) {
      newErrors.name = 'El nombre es obligatorio';
      hasError = true;
    }
    if (!description.trim()) {
      newErrors.description = 'La descripción es obligatoria';
      hasError = true;
    }

    if (hasError) {
      setErrors(newErrors);
      Toast.show({
        type: 'error',
        text1: 'Completa los campos requeridos',
      });
      return;
    }

    try {
      const json = await createRoom(token, {
        name,
        description,
        floor: parseInt(floor),
        capacity: 4,
      });

      if (json.success) {
        Toast.show({
          type: 'success',
          text1: 'Habitación creada exitosamente',
        });
        onRoomCreated(); // 🔄 refrescar lista
        resetForm();
        onClose(); // 🚪 cerrar modal
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error al crear habitación',
          text2: json.error || '',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error de red',
        text2: 'No se pudo conectar al servidor',
      });
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Agregar Habitación</Text>

          <Text style={styles.label}>Nombre de la habitación</Text>
          <TextInput
            style={[styles.input, errors.name ? styles.errorInput : null]}
            value={name}
            onChangeText={setName}
            placeholder="Ej: Farmacia"
          />
          {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

          <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={[styles.input, errors.description ? styles.errorInput : null]}
            value={description}
            onChangeText={setDescription}
            placeholder="Ej: Sensor temperatura general"
          />
          {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}

          <Text style={styles.label}>Piso</Text>
          <Picker selectedValue={floor} onValueChange={setFloor} style={styles.picker}>
            <Picker.Item label="1" value="1" />
            <Picker.Item label="2" value="2" />
            <Picker.Item label="3" value="3" />
          </Picker>

          <View style={styles.buttons}>
            <TouchableOpacity onPress={onClose} style={styles.cancel}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSubmit} style={styles.save}>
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
    marginLeft: 4,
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
