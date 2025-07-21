import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../../../context/Auth_Context';
import { MAINTENANCE_URL, DEVICES_URL, USERS_URL } from '@env';
import Toast from 'react-native-toast-message';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (data: { date: string; device_id: string; responsible_id: string }) => Promise<void>;
}

export default function Add_Maintenance_Modal({ visible, onClose, onSave }: Props) {
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [devices, setDevices] = useState<any[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [responsibleId, setResponsibleId] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const res = await fetch(`${DEVICES_URL}/api/devices`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();
        if (json.success) {
          setDevices(json.data);
          if (json.data.length > 0) setSelectedDevice(json.data[0]._id);
        }
      } catch (err) {
        console.error('Error fetching devices:', err);
      }
    };

    const fetchProfile = async () => {
      try {
        const res = await fetch(`${USERS_URL}/users/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const json = await res.json();
        if (json.success) {
          setResponsibleId(json.data.id);
        }
      } catch (err) {
        console.error('Error fetching profile:', err);
      }
    };

    if (visible) {
      setLoading(true);
      Promise.all([fetchDevices(), fetchProfile()]).finally(() => setLoading(false));
    }
  }, [visible]);

  const handleSave = async () => {
    setSaving(true);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selected = new Date(date);
    selected.setHours(0, 0, 0, 0);

    if (selected < today) {
      Toast.show({
        type: 'error',
        text1: 'Fecha inválida',
        text2: 'No puedes seleccionar una fecha anterior a hoy',
        position: 'top',
      });
      setSaving(false);
      return;
    }

    try {
      await onSave({
        date: date.toISOString(),
        device_id: selectedDevice,
        responsible_id: responsibleId,
      });

      Toast.show({
        type: 'success',
        text1: 'Mantenimiento guardado',
        position: 'top',
      });

      onClose();
    } catch (error: any) {
      console.error('Error al guardar mantenimiento:', error);

      Toast.show({
        type: 'error',
        text1: 'Error al guardar',
        text2: error?.message || 'Error desconocido',
        position: 'top',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Nuevo mantenimiento</Text>

          {/* Fecha */}
          <Text style={styles.label}>Fecha:</Text>
          {Platform.OS === 'web' ? (
            <View style={styles.inputWrapper}>
              <input
                type="date"
                value={date.toISOString().split('T')[0]}
                onChange={(e) => setDate(new Date(e.target.value))}
                style={styles.webInput}
              />
            </View>
          ) : (
            <>
              <TouchableOpacity onPress={() => setShowPicker(true)} style={styles.inputBox}>
                <Text>{date.toDateString()}</Text>
              </TouchableOpacity>
              {showPicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="default"
                  onChange={(_, selectedDate) => {
                    setShowPicker(false);
                    if (selectedDate) setDate(selectedDate);
                  }}
                />
              )}
            </>
          )}

          {/* Dispositivo */}
          <Text style={styles.label}>Dispositivo:</Text>
          {loading ? (
            <ActivityIndicator />
          ) : (
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={selectedDevice}
                onValueChange={(itemValue) => setSelectedDevice(itemValue)}
                style={Platform.OS === 'web' ? styles.pickerWeb : styles.pickerMobile}
              >
                {devices.map((device) => (
                  <Picker.Item
                    key={device._id}
                    label={`${device.name} - ${device.roomId?.name || 'Sin habitación'}`}
                    value={device._id}
                  />
                ))}
              </Picker>
            </View>
          )}

          {/* Botones */}
          <View style={styles.buttonRow}>
            <TouchableOpacity onPress={onClose} style={[styles.button, styles.cancelButton]}>
              <Text style={styles.buttonText_b}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              disabled={saving}
              style={[styles.button, styles.saveButton]}
            >
              <Text style={styles.buttonText_w}>{saving ? 'Guardando...' : 'Guardar'}</Text>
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
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: 'white',
    width: Platform.OS === 'web' ? 400 : '90%',
    padding: 20,
    borderRadius: 16,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
    color: '#1a365d',
  },
  label: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: '500',
  },
  inputBox: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 5,
    fontSize: 16,
  },
  pickerBox: {
    width: '100%',
    marginTop: 5,
    height: Platform.OS === 'web' ? 44 : undefined,
    borderRadius: 10,
    borderWidth: Platform.OS === 'web' ? 1 : 0,
    borderColor: '#ccc',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: '#e5e7eb',
  },
  saveButton: {
    backgroundColor: '#1a365d',
  },
  buttonText_w: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 15,
  },
    buttonText_b: {
    color: '#000',
    fontWeight: '500',
    fontSize: 15,
  },
  webInput: {
    width: '100%',
    height: 44,
    borderRadius: 10,
    border: '1px solid #ccc',
    padding: '10px 12px',
    fontSize: 16,
    fontFamily: 'arial',
    boxSizing: 'border-box',
  },
  inputWrapper: {
    width: '100%',
    marginTop: 5,
  },
  pickerWrapper: {
    width: '100%',
    marginTop: 5,
  },
  pickerWeb: {
    width: '100%',
    height: 44,
    borderRadius: 8,
    border: '1px solid #ccc',
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: 'white',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg fill='gray' height='24' viewBox='0 0 24 24' width='24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 10px center',
    backgroundSize: 16,
  },
  pickerMobile: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    height: 64,
    paddingHorizontal: 10,
    paddingTop: 10,
  },
});
