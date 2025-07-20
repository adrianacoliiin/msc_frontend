// src/components/maintenance/Edit_Maintenance_Modal.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { MAINTENANCE_URL } from '@env';
import { useAuth } from '../../../context/Auth_Context';

interface Props {
  visible: boolean;
  onClose: () => void;
  maintenanceId: string | null;
  onSuccess?: () => void;
}

export default function Edit_Maintenance_Modal({
  visible,
  onClose,
  maintenanceId,
  onSuccess,
}: Props) {
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { token } = useAuth();

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.5,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const handleComplete = async () => {
  try {
    // 1. Cambiar a "in_progress"
    const res1 = await fetch(`${MAINTENANCE_URL}/maintenance/${maintenanceId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: 'in_progress' }),
    });

    if (!res1.ok) throw new Error('Error al cambiar a in_progress');

    // 2. Esperar un poco (opcional, por si el backend necesita tiempo)
    await new Promise((resolve) => setTimeout(resolve, 200)); // 200ms

    // 3. Cambiar a "completed"
    const res2 = await fetch(`${MAINTENANCE_URL}/maintenance/${maintenanceId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: 'completed' }),
    });

    if (!res2.ok) throw new Error('Error al cambiar a completed');

    Toast.show({
      type: 'success',
      text1: 'Mantenimiento completado',
    });

    onSuccess(); // 🔄 refrescar pantalla
    onClose();   // ❌ cerrar modal
  } catch (error) {
    console.error(error);
    Alert.alert('Error', 'No se pudo completar el mantenimiento');
  }
};


  const handleCancel = async () => {
    if (!maintenanceId) return;

    try {
      setLoading(true);
      const res = await fetch(`${MAINTENANCE_URL}/maintenance/${maintenanceId}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reason: description || 'Sin motivo especificado',
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Error al cancelar');

      Toast.show({
        type: 'success',
        text1: 'Mantenimiento cancelado',
      });

      onClose();
      onSuccess?.();
    } catch (err) {
      console.error(err);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo cancelar el mantenimiento',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: '#00000088', justifyContent: 'center' }}>
        <View
          style={{
            backgroundColor: 'white',
            marginHorizontal: 20,
            borderRadius: 12,
            padding: 20,
            maxWidth: 500,
            alignSelf: 'center',
            width: '90%',
          }}
        >
          <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 12 }}>
            Editar mantenimiento
          </Text>

          <TextInput
            placeholder="Descripción o motivo"
            multiline
            value={description}
            onChangeText={setDescription}
            style={{
              borderColor: '#ccc',
              borderWidth: 1,
              borderRadius: 8,
              padding: 10,
              height: 100,
              marginBottom: 12,
              textAlignVertical: 'top',
            }}
          />

          <TouchableOpacity
            onPress={pickImage}
            style={{
              backgroundColor: '#e2e6ea',
              padding: 12,
              borderRadius: 8,
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <Text>{image ? 'Cambiar imagen' : 'Seleccionar imagen'}</Text>
          </TouchableOpacity>

          {image && (
            <Image
              source={{ uri: image }}
              style={{
                width: '100%',
                height: 150,
                borderRadius: 8,
                marginBottom: 12,
              }}
            />
          )}

          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <TouchableOpacity
              disabled={loading}
              onPress={handleComplete}
              style={{
                backgroundColor: '#1a365d',
                padding: 10,
                borderRadius: 8,
                flex: 1,
                marginRight: 8,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: 'white' }}>Marcar como hecho</Text>
            </TouchableOpacity>

            <TouchableOpacity
              disabled={loading}
              onPress={handleCancel}
              style={{
                backgroundColor: '#dc3545',
                padding: 10,
                borderRadius: 8,
                flex: 1,
                marginLeft: 8,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: 'white' }}>Cancelar</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={onClose}
            style={{ marginTop: 16, alignItems: 'center' }}
          >
            <Text style={{ color: '#6c757d' }}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
