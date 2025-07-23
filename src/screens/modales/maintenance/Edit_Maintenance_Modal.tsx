// src/components/maintenance/Edit_Maintenance_Modal.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Modal,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { MAINTENANCE_URL, DEVICES_URL } from '@env';
import { useAuth } from '../../../context/Auth_Context';
import { Ionicons } from '@expo/vector-icons';
import Confirm_Delete_Modal from '../../../components/shared/Confirm_Delete_Modal';

interface Props {
  visible: boolean;
  onClose: () => void;
  maintenanceId: string | null;
  deviceId: string | null;
  date: string | null;
  onSuccess?: () => void;
}

export default function Edit_Maintenance_Modal({
  visible,
  onClose,
  maintenanceId,
  deviceId,
  date,
  onSuccess,
}: Props) {
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const { token } = useAuth();

  useEffect(() => {
    if (deviceId && token) {
      fetch(`${DEVICES_URL}/api/devices/${deviceId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data?.name) {
            setDeviceName(data.data.name);
          }
        })
        .catch((err) => console.error('Error fetching device name:', err));
    }
  }, [deviceId, token]);

  useEffect(() => {
    if (!visible) {
      setDescription('');
      setImage(null);
      setStatus(null);
    }
    if (visible && maintenanceId && token) {
      fetch(`${MAINTENANCE_URL}/maintenance/${maintenanceId}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.status) setStatus(data.status);
          if (data.description) setDescription(data.description);
          if (data.damage_image) setImage(data.damage_image);
        })
        .catch((err) => console.error('Error fetching maintenance details:', err));
    }
  }, [visible, maintenanceId, token]);

  const pickImageWeb = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';

    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setImage(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      }
    };

    input.click();
  };

  const pickImageMobile = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') return;

      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        quality: 0.5,
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setImage(result.assets[0].uri);
      }
    } catch (err) {
      console.error('Error picking image:', err);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  const pickImage = () => {
    if (Platform.OS === 'web') {
      pickImageWeb();
    } else {
      pickImageMobile();
    }
  };

  const handleComplete = async () => {
    if (!description || !image || !maintenanceId) return;

    try {
      setLoading(true);

      if (status !== 'completed') {
        // 1. Cambiar a in_progress
        await fetch(`${MAINTENANCE_URL}/maintenance/${maintenanceId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: 'in_progress' }),
        });
      }

      // 2. Subir descripción + imagen
      const formData = new FormData();
      formData.append('description', description);

      if (Platform.OS === 'web') {
        const response = await fetch(image!);
        const blob = await response.blob();
        const filename = image!.split('/').pop() || 'image.jpg';
        formData.append('damage_image', blob, filename);
      } else {
        formData.append('damage_image', {
          uri: image!,
          type: 'image/jpeg',
          name: 'photo.jpg',
        } as any);
      }

      const putRes = await fetch(`${MAINTENANCE_URL}/maintenance/${maintenanceId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!putRes.ok) throw new Error('Error al subir descripción o imagen');

      if (status !== 'completed') {
        // 3. Cambiar a completed
        const finalRes = await fetch(`${MAINTENANCE_URL}/maintenance/${maintenanceId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: 'completed' }),
        });

        if (!finalRes.ok) throw new Error('Error al marcar como completado');

        Toast.show({ type: 'success', text1: 'Mantenimiento completado' });
      } else {
        // Ya estaba completado, solo fue edición
        Toast.show({ type: 'success', text1: 'Cambios guardados correctamente' });
      }

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo completar el mantenimiento');
    } finally {
      setLoading(false);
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
        body: JSON.stringify({ reason: description || 'Sin motivo especificado' }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Error al cancelar');

      Toast.show({ type: 'success', text1: 'Mantenimiento cancelado' });
      onClose();
      onSuccess?.();
    } catch (err) {
      console.error(err);
      Toast.show({ type: 'error', text1: 'Error', text2: 'No se pudo cancelar el mantenimiento' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!maintenanceId) return;

    try {
      setLoading(true);
      const res = await fetch(`${MAINTENANCE_URL}/maintenance/${maintenanceId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Error al eliminar');

      Toast.show({ type: 'success', text1: 'Mantenimiento eliminado' });
      onClose();
      onSuccess?.();
    } catch (err) {
      console.error(err);
      Toast.show({
        type: 'error',
        text1: 'Error al eliminar mantenimiento',
      });
    } finally {
      setLoading(false);
    }
  };

  // Función para renderizar el contenido específico según el estado
  const renderContent = () => {
    if (status === 'cancelled') {
      return (
        <>
          {/* Mensaje de mantenimiento cancelado */}
          <View style={{
            backgroundColor: '#fef2f2',
            borderColor: '#fecaca',
            borderWidth: 1,
            borderRadius: 8,
            padding: 16,
            marginTop: 16,
            marginBottom: 20,
          }}>
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center',
              marginBottom: 8,
            }}>
              <Ionicons name="close-circle" size={20} color="#dc2626" />
              <Text style={{ 
                color: '#dc2626', 
                fontWeight: 'bold',
                fontSize: 16,
                marginLeft: 8,
              }}>
                Mantenimiento Cancelado
              </Text>
            </View>
            
            {description && (
              <Text style={{ 
                color: '#7f1d1d',
                fontSize: 14,
                lineHeight: 20,
              }}>
                <Text style={{ fontWeight: '600' }}>Motivo: </Text>
                {description}
              </Text>
            )}
          </View>

          {/* Mostrar imagen si existe */}
          {image && (
            <View style={{ marginBottom: 20 }}>
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '600', 
                color: '#374151',
                marginBottom: 8,
              }}>
                Imagen del mantenimiento:
              </Text>
              <Image
                source={{ uri: image }}
                style={{ 
                  width: '100%', 
                  height: 150, 
                  borderRadius: 8,
                  borderColor: '#e5e7eb',
                  borderWidth: 1,
                }}
              />
            </View>
          )}

          {/* Solo botón de eliminar */}
          <TouchableOpacity
            disabled={loading}
            onPress={() => setShowConfirm(true)}
            style={{
              backgroundColor: loading ? '#fca5a5' : '#dc2626',
              paddingVertical: 14,
              borderRadius: 8,
              alignItems: 'center',
              flexDirection: 'row',
              justifyContent: 'center',
            }}
          >
            <Ionicons 
              name="trash-outline" 
              size={18} 
              color="white" 
              style={{ marginRight: 8 }}
            />
            <Text style={{ 
              color: 'white', 
              fontWeight: '600',
              fontSize: 16,
            }}>
              {loading ? 'Eliminando...' : 'Eliminar Mantenimiento'}
            </Text>
          </TouchableOpacity>
        </>
      );
    }

    // Contenido normal para mantenimientos no cancelados
    return (
      <>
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
            marginTop: 16,
            marginBottom: 12,
            textAlignVertical: 'top',
          }}
        />

        <TouchableOpacity
          onPress={pickImage}
          style={{
            backgroundColor: '#e2e6ea',
            paddingVertical: 12,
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
            style={{ width: '100%', height: 150, borderRadius: 8, marginBottom: 12 }}
          />
        )}

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {status !== 'completed' && (
            <TouchableOpacity
              disabled={loading}
              onPress={handleCancel}
              style={{
                backgroundColor: loading ? '#ccc' : '#dc3545',
                padding: 10,
                borderRadius: 8,
                flex: 1,
                marginRight: 8,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: 'white' }}>
                {loading ? 'Cargando...' : 'Cancelar mantenimiento'}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            disabled={loading || !description || !image}
            onPress={handleComplete}
            style={{
              backgroundColor: loading || !description || !image ? '#ccc' : '#1a365d',
              padding: 10,
              borderRadius: 8,
              flex: 1,
              marginLeft: 8,
              alignItems: 'center',
            }}
          >
            <Text style={{ color: 'white' }}>
              {loading
                ? 'Cargando...'
                : status === 'completed'
                ? 'Confirmar modificación'
                : 'Completar'}
            </Text>
          </TouchableOpacity>
        </View>
      </>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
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
            opacity: loading ? 0.4 : 1,
            pointerEvents: loading ? 'none' : 'auto',
          }}
        >
          {/* Header */}
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: status === 'cancelled' ? 0 : 16,
          }}>
            {/* Icono de eliminar solo para mantenimientos no cancelados y no completados */}
            {status !== 'completed' && status !== 'cancelled' ? (
              <TouchableOpacity onPress={() => setShowConfirm(true)}>
                <Ionicons name="trash" size={22} color="red" />
              </TouchableOpacity>
            ) : (
              <View style={{ width: 22 }} />
            )}
            
            <View style={{ alignItems: 'center', flex: 1 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold' }}>{deviceName}</Text>
              <Text style={{ color: '#6c757d', fontSize: 14 }}>
                {date ? new Date(date).toLocaleDateString() : ''}
              </Text>
            </View>
            
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#000" />
            </TouchableOpacity>
          </View>

          {/* Contenido dinámico */}
          {renderContent()}
        </View>
      </View>

      {/* Modal de confirmación */}
      <Confirm_Delete_Modal
        visible={showConfirm}
        title="¿Eliminar mantenimiento?"
        message={status === 'cancelled' 
          ? "Este mantenimiento cancelado será eliminado permanentemente" 
          : "Esta acción no se puede deshacer"
        }
        onCancel={() => setShowConfirm(false)}
        onConfirm={async () => {
          setShowConfirm(false);
          await handleDelete();
        }}
      />
    </Modal>
  );
}