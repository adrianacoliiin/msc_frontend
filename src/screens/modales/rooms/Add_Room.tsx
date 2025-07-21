import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useAuth } from '../../../context/Auth_Context';
import { DEVICES_URL } from '@env';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';

interface Props {
  visible: boolean;
  onClose: () => void;
  onRoomCreated: () => void;
}

export default function Add_Room_Modal({ visible, onClose, onRoomCreated }: Props) {
  const [name, setName] = useState('');
  const [number, setNumber] = useState('');
  const [description, setDescription] = useState('');
  const [floor, setFloor] = useState('1');

  const { token } = useAuth();

  const handleSubmit = async () => {
    try {
      const res = await fetch(`${DEVICES_URL}/api/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          description,
          floor: parseInt(floor),
          capacity: 4,
        }),
      });

      const json = await res.json();

      if (json.success) {
        Toast.show({
          type: 'success',
          text1: 'Habitación creada exitosamente',
        });
        onRoomCreated();
        onClose();
        setName('');
        setNumber('');
        setDescription('');
        setFloor('1');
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
            style={styles.input}
            value={name}
            onChangeText={setName}
          />
        
        <Text style={styles.label}>Descripción</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
          />
          <View >
            <Text style={styles.label}>Piso</Text>
            <Picker
              selectedValue={floor}
              onValueChange={setFloor}
              style={styles.picker}
            >
              <Picker.Item label="1" value="1" />
              <Picker.Item label="2" value="2" />
              <Picker.Item label="3" value="3" />
            </Picker>
          </View>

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
    marginBottom: 10,
    color: '#000',
  },

  label: {
    fontWeight: 'bold',
    margin: 8,
    color: '#333',
  },
picker:{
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
