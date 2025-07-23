import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
  ScrollView,
} from 'react-native';
import { PanGestureHandler, State, GestureHandlerRootView } from 'react-native-gesture-handler';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../context/Auth_Context';
import { MAINTENANCE_URL, DEVICES_URL, USERS_URL } from '@env';
import Toast from 'react-native-toast-message';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (data: { date: string; device_id: string; responsible_id: string; priority: 'low' | 'medium' | 'high' }) => Promise<void>;
}

export default function Add_Maintenance_Modal({ visible, onClose, onSave }: Props) {
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [devices, setDevices] = useState<any[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [selectedPriority, setSelectedPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { token } = useAuth();
  
  // ID fijo del usuario responsable
  const FIXED_RESPONSIBLE_ID = '68802ce59d9c2b6f19192fa9';

  // Animaciones separadas - CLAVE: Separar las animaciones que usan useNativeDriver
  const [slideAnim] = useState(new Animated.Value(isWeb ? 0 : SCREEN_HEIGHT));
  const [overlayOpacity] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(isWeb ? 0.8 : 1));
  // ⚠️ SEPARAR: modalHeightAnim usa useNativeDriver: false, así que debe estar separado
  const [modalHeightAnim] = useState(new Animated.Value(SCREEN_HEIGHT * 0.6));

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

    if (visible) {
      setLoading(true);
      setIsExpanded(false); // Reset expansion state
      fetchDevices().finally(() => setLoading(false));
    }
  }, [visible]);

  // ✅ CORECCIÓN: Separar las animaciones por tipo de useNativeDriver
  useEffect(() => {
    if (isWeb) {
      // Animación para web (centrado con escala) - useNativeDriver: true
      Animated.parallel([
        Animated.timing(overlayOpacity, { 
          toValue: visible ? 1 : 0, 
          duration: visible ? 300 : 200, 
          useNativeDriver: true 
        }),
        Animated.timing(scaleAnim, { 
          toValue: visible ? 1 : 0.8, 
          duration: visible ? 300 : 200, 
          useNativeDriver: true 
        }),
      ]).start();
    } else {
      // ✅ SEPARAR: Animaciones con useNativeDriver: true
      Animated.parallel([
        Animated.timing(overlayOpacity, { 
          toValue: visible ? 1 : 0, 
          duration: visible ? 300 : 200, 
          useNativeDriver: true 
        }),
        Animated.timing(slideAnim, { 
          toValue: visible ? 0 : SCREEN_HEIGHT, 
          duration: visible ? 500 : 300, 
          useNativeDriver: true 
        }),
      ]).start();

      // ✅ SEPARAR: Animación de height con useNativeDriver: false (en animación separada)
      Animated.timing(modalHeightAnim, { 
        toValue: visible ? (isExpanded ? SCREEN_HEIGHT * 0.95 : SCREEN_HEIGHT * 0.6) : SCREEN_HEIGHT * 0.6, 
        duration: visible ? 500 : 300, 
        useNativeDriver: false  // ← Debe estar separado
      }).start();
    }
  }, [visible, isExpanded]);

  // ✅ CORECCIÓN: Función para expandir/contraer - animación separada
  const toggleExpansion = () => {
    if (isWeb) return; // Solo para móvil
    
    const newExpanded = !isExpanded;
    setIsExpanded(newExpanded);
    
    // ✅ Animación separada solo para height
    Animated.timing(modalHeightAnim, {
      toValue: newExpanded ? SCREEN_HEIGHT * 0.95 : SCREEN_HEIGHT * 0.6,
      duration: 300,
      useNativeDriver: false,  // ← Importante: false para height
    }).start();
  };

  // Manejo de gestos para expandir - Simplificado
  const onGestureEvent = (event: any) => {
    // Opcional: Puedes agregar feedback visual aquí
  };

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.state === State.END) {
      const { translationY, velocityY } = event.nativeEvent;
      
      // Si swipe hacia arriba (negativo) o velocidad hacia arriba
      if (translationY < -50 || velocityY < -500) {
        if (!isExpanded) {
          toggleExpansion();
        }
      }
      // Si swipe hacia abajo (positivo) o velocidad hacia abajo
      else if (translationY > 50 || velocityY > 500) {
        if (isExpanded) {
          toggleExpansion();
        }
      }
    }
  };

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
      // Combinar fecha y hora
      const combinedDateTime = new Date(date);
      combinedDateTime.setHours(time.getHours(), time.getMinutes(), 0, 0);

      await onSave({
        date: combinedDateTime.toISOString(),
        device_id: selectedDevice,
        responsible_id: FIXED_RESPONSIBLE_ID,
        priority: selectedPriority,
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

  // Función para obtener el color de la prioridad
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return '#dc3545';
      case 'medium':
        return '#ffc107';
      case 'low':
        return '#28a745';
      default:
        return '#6c757d';
    }
  };

  // Función para obtener el texto de la prioridad
  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'Alta';
      case 'medium':
        return 'Media';
      case 'low':
        return 'Baja';
      default:
        return 'Media';
    }
  };

  const handleBackdropPress = () => onClose();

  // Renderizado para Web - Sin cambios
  if (isWeb) {
    return (
      <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <Animated.View style={[styles.overlayWeb, { opacity: overlayOpacity }]}>
            <TouchableWithoutFeedback>
              <Animated.View style={[
                styles.modalContainerWeb, 
                { transform: [{ scale: scaleAnim }] }
              ]}>
                <View style={styles.header}>
                  <TouchableOpacity onPress={onClose} style={styles.backButton}>
                    <Ionicons name="close" size={24} color="#333" />
                  </TouchableOpacity>
                  <Text style={styles.headerTitle}>Nuevo mantenimiento</Text>
                  <TouchableOpacity onPress={onClose} style={styles.refreshButton}>
                    <View style={{ width: 24 }} />
                  </TouchableOpacity>
                </View>

                <View style={styles.contentWeb}>
                  {/* Fecha */}
                  <Text style={styles.label}>Fecha:</Text>
                  <View style={styles.inputWrapper}>
                    <input
                      type="date"
                      value={date.toISOString().split('T')[0]}
                      onChange={(e) => setDate(new Date(e.target.value))}
                      style={{
                        width: '100%',
                        height: 50,
                        borderRadius: 12,
                        border: '1px solid #e9ecef',
                        padding: '12px 16px',
                        fontSize: 16,
                        fontFamily: 'system-ui, -apple-system, sans-serif',
                        backgroundColor: '#f8f9fa',
                        boxSizing: 'border-box'
                      }}
                    />
                  </View>

                  {/* Hora */}
                  <Text style={styles.label}>Hora:</Text>
                  <View style={styles.inputWrapper}>
                    <input
                      type="time"
                      value={time.toTimeString().slice(0, 5)}
                      onChange={(e) => {
                        const [hours, minutes] = e.target.value.split(':');
                        const newTime = new Date(time);
                        newTime.setHours(parseInt(hours), parseInt(minutes));
                        setTime(newTime);
                      }}
                      style={{
                        width: '100%',
                        height: 50,
                        borderRadius: 12,
                        border: '1px solid #e9ecef',
                        padding: '12px 16px',
                        fontSize: 16,
                        fontFamily: 'system-ui, -apple-system, sans-serif',
                        backgroundColor: '#f8f9fa',
                        boxSizing: 'border-box'
                      }}
                    />
                  </View>

                  {/* Dispositivo */}
                  <Text style={styles.label}>Dispositivo:</Text>
                  {loading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="large" color="#203D7F" />
                      <Text style={styles.loadingText}>Cargando dispositivos...</Text>
                    </View>
                  ) : (
                    <View style={styles.pickerWrapper}>
                      <Picker
                        selectedValue={selectedDevice}
                        onValueChange={(itemValue) => setSelectedDevice(itemValue)}
                        style={styles.pickerWeb}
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

                  {/* Prioridad */}
                  <Text style={styles.label}>Prioridad:</Text>
                  <View style={styles.priorityContainer}>
                    {['low', 'medium', 'high'].map((priority) => (
                      <TouchableOpacity
                        key={priority}
                        style={[
                          styles.priorityButton,
                          selectedPriority === priority && {
                            backgroundColor: getPriorityColor(priority),
                            borderColor: getPriorityColor(priority),
                          }
                        ]}
                        onPress={() => setSelectedPriority(priority as 'low' | 'medium' | 'high')}
                        activeOpacity={0.7}
                      >
                        <View style={[
                          styles.priorityDot,
                          { backgroundColor: getPriorityColor(priority) }
                        ]} />
                        <Text style={[
                          styles.priorityText,
                          selectedPriority === priority && { color: '#fff' }
                        ]}>
                          {getPriorityText(priority)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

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
                      {saving && <ActivityIndicator size="small" color="#fff" style={styles.buttonLoader} />}
                      <Text style={styles.buttonText_w}>{saving ? 'Guardando...' : 'Guardar'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  }

  // ✅ CORECCIÓN: Renderizado para Mobile - Usar Animated.View sin conflictos
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <TouchableWithoutFeedback onPress={handleBackdropPress}>
          <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
            <TouchableWithoutFeedback>
              {/* ✅ CORECCIÓN: Usar View normal para height, Animated.View para transform */}
              <Animated.View style={[
                styles.modalContainer, 
                { 
                  transform: [{ translateY: slideAnim }],
                  // ✅ Remover height del transform y usar style separado
                }
              ]}>
                {/* ✅ SOLUCIÓN: Envolver el contenido en un View con height animado separado */}
                <Animated.View style={{ height: modalHeightAnim, backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
                  <PanGestureHandler
                    onGestureEvent={onGestureEvent}
                    onHandlerStateChange={onHandlerStateChange}
                  >
                    <Animated.View style={styles.gestureArea}>
                      {/* Indicador de arrastre */}
                      <View style={styles.dragIndicator} />
                      
                      <TouchableOpacity 
                        style={styles.expandButton}
                        onPress={toggleExpansion}
                        activeOpacity={0.7}
                      >
                        <Ionicons 
                          name={isExpanded ? "chevron-down" : "chevron-up"} 
                          size={20} 
                          color="#666" 
                        />
                        <Text style={styles.expandText}>
                          {isExpanded ? "Contraer" : "Expandir"}
                        </Text>
                      </TouchableOpacity>
                    </Animated.View>
                  </PanGestureHandler>

                  <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.backButton}>
                      <Ionicons name="arrow-back" size={24} color="#333" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Nuevo mantenimiento</Text>
                    <TouchableOpacity onPress={onClose} style={styles.refreshButton}>
                      <View style={{ width: 24 }} />
                    </TouchableOpacity>
                  </View>

                  <ScrollView 
                    style={styles.content}
                    showsVerticalScrollIndicator={false}
                    bounces={false}
                    keyboardShouldPersistTaps="handled"
                  >
                    {/* Fecha */}
                    <Text style={styles.label}>Fecha:</Text>
                    <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.inputBox}>
                      <Text style={styles.inputText}>{date.toDateString()}</Text>
                      <Ionicons name="calendar-outline" size={20} color="#666" />
                    </TouchableOpacity>
                    {showDatePicker && (
                      <DateTimePicker
                        value={date}
                        mode="date"
                        display="default"
                        onChange={(_, selectedDate) => {
                          setShowDatePicker(false);
                          if (selectedDate) setDate(selectedDate);
                        }}
                      />
                    )}

                    {/* Hora */}
                    <Text style={styles.label}>Hora:</Text>
                    <TouchableOpacity onPress={() => setShowTimePicker(true)} style={styles.inputBox}>
                      <Text style={styles.inputText}>
                        {time.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false })}
                      </Text>
                      <Ionicons name="time-outline" size={20} color="#666" />
                    </TouchableOpacity>
                    {showTimePicker && (
                      <DateTimePicker
                        value={time}
                        mode="time"
                        display="default"
                        onChange={(_, selectedTime) => {
                          setShowTimePicker(false);
                          if (selectedTime) setTime(selectedTime);
                        }}
                      />
                    )}

                    {/* Dispositivo */}
                    <Text style={styles.label}>Dispositivo:</Text>
                    {loading ? (
                      <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#203D7F" />
                        <Text style={styles.loadingText}>Cargando dispositivos...</Text>
                      </View>
                    ) : (
                      <View style={styles.pickerContainer}>
                        <Picker
                          selectedValue={selectedDevice}
                          onValueChange={(itemValue) => setSelectedDevice(itemValue)}
                          style={styles.pickerMobile}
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

                    {/* Prioridad */}
                    <Text style={styles.label}>Prioridad:</Text>
                    <View style={styles.priorityContainer}>
                      {['low', 'medium', 'high'].map((priority) => (
                        <TouchableOpacity
                          key={priority}
                          style={[
                            styles.priorityButton,
                            selectedPriority === priority && {
                              backgroundColor: getPriorityColor(priority),
                              borderColor: getPriorityColor(priority),
                            }
                          ]}
                          onPress={() => setSelectedPriority(priority as 'low' | 'medium' | 'high')}
                          activeOpacity={0.7}
                        >
                          <View style={[
                            styles.priorityDot,
                            { backgroundColor: getPriorityColor(priority) }
                          ]} />
                          <Text style={[
                            styles.priorityText,
                            selectedPriority === priority && { color: '#fff' }
                          ]}>
                            {getPriorityText(priority)}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    {/* Botones */}
                    <View style={styles.buttonRow}>
                      <TouchableOpacity onPress={onClose} style={[styles.button, styles.cancelButton]}>
                        <Text style={styles.buttonText_b}>Cancelar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={handleSave}
                        disabled={saving}
                        style={[styles.button, styles.saveButton, saving && styles.disabledButton]}
                      >
                        {saving && <ActivityIndicator size="small" color="#fff" style={styles.buttonLoader} />}
                        <Text style={styles.buttonText_w}>{saving ? 'Guardando...' : 'Guardar'}</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Espaciado adicional para scroll */}
                    <View style={{ height: 50 }} />
                  </ScrollView>
                </Animated.View>
              </Animated.View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </TouchableWithoutFeedback>
      </GestureHandlerRootView>
    </Modal>
  );
}

// Estilos sin cambios
const styles = StyleSheet.create({
  // Estilos para móvil (originales del NotificationsModal)
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.95,
    minHeight: SCREEN_HEIGHT * 0.6,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  
  // Área de gestos para expandir
  gestureArea: {
    alignItems: 'center',
    paddingVertical: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: '#fff',
  },
  dragIndicator: {
    width: 40,
    height: 4,
    backgroundColor: '#ddd',
    borderRadius: 2,
    marginBottom: 8,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  expandText: {
    marginLeft: 4,
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  
  // Estilos específicos para web (iguales al NotificationsModal)
  overlayWeb: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainerWeb: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: '100%',
    maxWidth: 600,
    maxHeight: SCREEN_HEIGHT * 0.8,
    minHeight: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 25,
  },
  contentWeb: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  
  // Estilos comunes (iguales al NotificationsModal)
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    padding: 5,
  },
  refreshButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  
  // Estilos específicos del formulario
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    marginBottom: 8,
  },
  inputText: {
    fontSize: 16,
    color: '#333',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    color: '#666',
    fontSize: 14,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    overflow: 'hidden',
  },
  pickerMobile: {
    height: 50,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 32,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 8,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  saveButton: {
    backgroundColor: '#203D7F',
  },
  disabledButton: {
    backgroundColor: '#94a3b8',
  },
  buttonText_w: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonText_b: {
    color: '#333',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonLoader: {
    marginRight: 8,
  },
  
  // Estilos para web específicos
  inputWrapper: {
    width: '100%',
    marginBottom: 8,
  },
  pickerWrapper: {
    width: '100%',
    marginBottom: 8,
  },
  pickerWeb: {
    width: '100%',
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    paddingHorizontal: 16,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  
  // Estilos para el selector de prioridad
  priorityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    gap: 12,
  },
  priorityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e9ecef',
    backgroundColor: '#f8f9fa',
    minHeight: 50,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  priorityText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
});