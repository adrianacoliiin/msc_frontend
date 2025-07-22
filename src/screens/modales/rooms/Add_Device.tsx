import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../../../context/Auth_Context';
import Toast from 'react-native-toast-message';
import { createDevice } from '../../../api/device_Api';
import * as Clipboard from 'expo-clipboard';
import ConfirmCloseModal from './Confirm_Close_Modal';

export default function Add_Device_Modal({ open, onClose, rooms }) {
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');
  const [sensorType, setSensorType] = useState('dht22');
  const [sensorLabel, setSensorLabel] = useState('');
  const [activationToken, setActivationToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [errors, setErrors] = useState({ name: '', roomId: '', sensorLabel: '' });

  const { token } = useAuth();

  useEffect(() => {
    if (!open) resetForm();
  }, [open]);

  const resetForm = () => {
    setName('');
    setRoomId('');
    setSensorType('dht22');
    setSensorLabel('');
    setActivationToken(null);
    setErrors({ name: '', roomId: '', sensorLabel: '' });
  };

  const getSensorMeasurements = (type) => {
    switch (type) {
      case 'mq4':
        return [{ metric: 'gasLevel', unit: 'ppm' }];
      case 'pir':
        return [{ metric: 'motion', unit: 'boolean' }];
      case 'dht22':
      default:
        return [
          { metric: 'temperature', unit: '°C' },
          { metric: 'humidity', unit: '%' },
        ];
    }
  };

  const handleRegister = async () => {
    setErrors({ name: '', roomId: '', sensorLabel: '' });
    setLoading(true);
    let hasError = false;
    const newErrors = { name: '', roomId: '', sensorLabel: '' };

    if (!name.trim()) {
      newErrors.name = 'El nombre es obligatorio';
      hasError = true;
    }
    if (!sensorLabel.trim()) {
      newErrors.sensorLabel = 'La descripción del sensor es obligatoria';
      hasError = true;
    }
    if (!roomId.trim()) {
      newErrors.roomId = 'Selecciona una habitación';
      hasError = true;
    }

    if (hasError) {
      setErrors(newErrors);
      Toast.show({ type: 'error', text1: 'Completa todos los campos requeridos' });
      setLoading(false);
      return;
    }

    const measurements = getSensorMeasurements(sensorType);
    const data = {
      name,
      roomId,
      sensors: [
        {
          type: sensorType,
          label: sensorLabel,
          measurements,
        },
      ],
    };

    const response = await createDevice(token, data);

    if (response?.data?.activationToken) {
      setActivationToken(response.data.activationToken);
      Toast.show({ type: 'success', text1: 'Dispositivo registrado correctamente' });
    } else {
      Toast.show({ type: 'error', text1: 'Error al registrar dispositivo' });
    }

    setLoading(false);
  };

  const copyToClipboard = () => {
    if (Platform.OS === 'web') {
      navigator.clipboard.writeText(activationToken);
    } else {
      Clipboard.setStringAsync(activationToken);
    }
    Toast.show({ type: 'success', text1: 'Token copiado' });
  };

  const handleClose = () => {
    if (activationToken) {
      setShowCloseConfirm(true);
    } else {
      onClose();
    }
  };

  return (
    <Modal visible={open} onRequestClose={handleClose} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {!activationToken ? (
            <>
              <Text style={styles.title}>Añadir Dispositivo</Text>

              <Text style={styles.label}>Nombre</Text>
              <TextInput
                style={[styles.input, errors.name ? styles.errorInput : null]}
                value={name}
                onChangeText={setName}
                placeholder="Ej: Sensor de temperatura"
              />
              {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

              <Text style={styles.label}>Descripción</Text>
              <TextInput
                style={[styles.input, errors.sensorLabel ? styles.errorInput : null]}
                value={sensorLabel}
                onChangeText={setSensorLabel}
                placeholder="Ej: DHT22 cerca de ventana"
              />
              {errors.sensorLabel && <Text style={styles.errorText}>{errors.sensorLabel}</Text>}

              <Text style={styles.label}>Tipo de sensor</Text>
              <Picker selectedValue={sensorType} onValueChange={setSensorType} style={styles.picker}>
                <Picker.Item label="mq4" value="mq4" />
                <Picker.Item label="dht22" value="dht22" />
                <Picker.Item label="pir" value="pir" />
              </Picker>

              <Text style={styles.label}>Habitación</Text>
              <Picker selectedValue={roomId} onValueChange={setRoomId} style={styles.picker}>
                {rooms.map(room => (
                  <Picker.Item key={room._id} label={room.name} value={room._id} />
                ))}
              </Picker>
              {errors.roomId && <Text style={styles.errorText}>{errors.roomId}</Text>}

              <View style={styles.buttons}>
                <TouchableOpacity onPress={handleClose} style={styles.cancel}>
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleRegister} style={styles.save} disabled={loading}>
                  <Text style={styles.saveText}>{loading ? 'Guardando...' : 'Registrar'}</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <View>
              <Text style={styles.title}>Dispositivo registrado</Text>
              <Text style={[styles.label, { color: 'red' }]}>Copia este token para poder vincular el dispositivo:</Text>
              <View style={{ marginTop: 10 }}></View>
              <TextInput style={styles.input} value={activationToken} editable={false} />
              <TouchableOpacity onPress={copyToClipboard} style={styles.copyButton}>
                <Text style={styles.copyButtonText}>COPIAR TOKEN</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleClose} style={[styles.cancel, { marginTop: 20 }]}>
                <Text style={styles.cancelText}>Cerrar</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      <ConfirmCloseModal
        visible={showCloseConfirm}
        onCancel={() => setShowCloseConfirm(false)}
        onConfirm={() => {
          setShowCloseConfirm(false);
          onClose();
        }}
      />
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
    backgroundColor: '#fff',
    fontSize: 14,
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
  copyButton: {
    backgroundColor: '#1a365d',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  copyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  tokenInput: {
    backgroundColor: '#f0f0f0',
    color: '#000',
  },
});
