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
  Alert,
  TextInput,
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

interface Room {
  _id: string;
  number: string;
  name: string;
  description: string;
  floor: number;
  capacity: number;
  status: string;
}

interface Device {
  _id: string;
  name: string;
  roomId: {
    _id: string;
    number: string;
    name: string;
    floor: number;
  };
  sensors: any[];
  status: string;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  onSave: (data: { date: string; device_id: string; responsible_id: string; priority: 'low' | 'medium' | 'high'; description?: string }) => Promise<void>;
}

export default function Add_Maintenance_Modal({ visible, onClose, onSave }: Props) {
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  
  // Estados para habitaciones y dispositivos
  const [rooms, setRooms] = useState<Room[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<string>('');
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const [selectedPriority, setSelectedPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [description, setDescription] = useState<string>('');
  
  // Estados para los dropdowns
  const [showRoomDropdown, setShowRoomDropdown] = useState(false);
  const [showDeviceDropdown, setShowDeviceDropdown] = useState(false);
  
  // Estados de carga
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const { token } = useAuth();
  
  // ID fijo del usuario responsable
  const FIXED_RESPONSIBLE_ID = '68802ce59d9c2b6f19192fa9';

  // Animaciones separadas
  const [slideAnim] = useState(new Animated.Value(isWeb ? 0 : SCREEN_HEIGHT));
  const [overlayOpacity] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(isWeb ? 0.8 : 1));
  const [modalHeightAnim] = useState(new Animated.Value(SCREEN_HEIGHT * 0.6));

  // Función para obtener habitaciones
  const fetchRooms = async () => {
    setLoadingRooms(true);
    try {
      const res = await fetch(`${DEVICES_URL}/api/rooms`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      
      if (json.success && Array.isArray(json.data)) {
        setRooms(json.data);
      } else {
        console.error('Error en respuesta de habitaciones:', json);
        throw new Error('No se pudieron obtener las habitaciones');
      }
    } catch (err) {
      console.error('Error fetching rooms:', err);
      Alert.alert('Error', 'No se pudieron cargar las habitaciones');
    } finally {
      setLoadingRooms(false);
    }
  };

  // Función para obtener dispositivos por habitación
  const fetchDevicesByRoom = async (roomId: string) => {
    if (!roomId) {
      setDevices([]);
      setSelectedDevice('');
      return;
    }

    setLoadingDevices(true);
    try {
      const res = await fetch(`${DEVICES_URL}/api/devices/room/${roomId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      
      if (json.success && Array.isArray(json.data)) {
        setDevices(json.data);
        if (json.data.length > 0) {
          setSelectedDevice(json.data[0]._id);
        } else {
          setSelectedDevice('');
        }
      } else {
        console.error('Error en respuesta de dispositivos:', json);
        setDevices([]);
        setSelectedDevice('');
      }
    } catch (err) {
      console.error('Error fetching devices by room:', err);
      setDevices([]);
      setSelectedDevice('');
      Alert.alert('Error', 'No se pudieron cargar los dispositivos de esta habitación');
    } finally {
      setLoadingDevices(false);
    }
  };

  // Efecto para cargar habitaciones cuando se abre el modal
  useEffect(() => {
    if (visible) {
      setLoadingRooms(true);
      setIsExpanded(false);
      setSelectedRoom('');
      setSelectedDevice('');
      setDevices([]);
      setShowRoomDropdown(false);
      setShowDeviceDropdown(false);
      setDescription('');
      fetchRooms();
    }
  }, [visible]);

  // Efecto para cargar dispositivos cuando cambia la habitación seleccionada
  useEffect(() => {
    if (selectedRoom) {
      fetchDevicesByRoom(selectedRoom);
    } else {
      setDevices([]);
      setSelectedDevice('');
    }
  }, [selectedRoom]);

  // Animaciones
  useEffect(() => {
    if (isWeb) {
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

      Animated.timing(modalHeightAnim, { 
        toValue: visible ? (isExpanded ? SCREEN_HEIGHT * 0.95 : SCREEN_HEIGHT * 0.6) : SCREEN_HEIGHT * 0.6, 
        duration: visible ? 500 : 300, 
        useNativeDriver: false
      }).start();
    }
  }, [visible, isExpanded]);

  const toggleExpansion = () => {
    if (isWeb) return;
    
    const newExpanded = !isExpanded;
    setIsExpanded(newExpanded);
    
    Animated.timing(modalHeightAnim, {
      toValue: newExpanded ? SCREEN_HEIGHT * 0.95 : SCREEN_HEIGHT * 0.6,
      duration: 300,
      useNativeDriver: false,
    }).start();
  };

  const onGestureEvent = (event: any) => {};

  const onHandlerStateChange = (event: any) => {
    if (event.nativeEvent.state === State.END) {
      const { translationY, velocityY } = event.nativeEvent;
      
      if (translationY < -50 || velocityY < -500) {
        if (!isExpanded) {
          toggleExpansion();
        }
      } else if (translationY > 50 || velocityY > 500) {
        if (isExpanded) {
          toggleExpansion();
        }
      }
    }
  };

  // Función para manejar la selección de habitación
  const handleRoomSelect = (room: Room) => {
    setSelectedRoom(room._id);
    setShowRoomDropdown(false);
  };

  // Función para manejar la selección de dispositivo
  const handleDeviceSelect = (device: Device) => {
    setSelectedDevice(device._id);
    setShowDeviceDropdown(false);
  };

  // Función para obtener el nombre de la habitación seleccionada
  const getSelectedRoomName = () => {
    const room = rooms.find(r => r._id === selectedRoom);
    return room ? `${room.name} - Piso ${room.floor} (${room.number})` : 'Selecciona una habitación';
  };

  // Función para obtener el nombre del dispositivo seleccionado
  const getSelectedDeviceName = () => {
    const device = devices.find(d => d._id === selectedDevice);
    return device ? `${device.name} - ${device.status}` : 'Selecciona un dispositivo';
  };

  const handleSave = async () => {
    if (!selectedRoom) {
      Alert.alert('Error', 'Debes seleccionar una habitación');
      return;
    }

    if (!selectedDevice) {
      Alert.alert('Error', 'Debes seleccionar un dispositivo');
      return;
    }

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
      const combinedDateTime = new Date(date);
      combinedDateTime.setHours(time.getHours(), time.getMinutes(), 0, 0);

      await onSave({
        date: combinedDateTime.toISOString(),
        device_id: selectedDevice,
        responsible_id: FIXED_RESPONSIBLE_ID,
        priority: selectedPriority,
        description: description.trim() || undefined,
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

  const handleBackdropPress = () => {
    setShowRoomDropdown(false);
    setShowDeviceDropdown(false);
    onClose();
  };

  // Renderizado para Web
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

                <ScrollView 
                  style={styles.contentWeb}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContentWeb}
                >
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

                  {/* Habitación - Dropdown personalizado para web */}
                  <Text style={styles.label}>Habitación:</Text>
                  {loadingRooms ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="large" color="#203D7F" />
                      <Text style={styles.loadingText}>Cargando habitaciones...</Text>
                    </View>
                  ) : (
                    <View style={styles.dropdownContainer}>
                      <TouchableOpacity 
                        style={styles.dropdownButton}
                        onPress={() => setShowRoomDropdown(!showRoomDropdown)}
                      >
                        <Text style={[
                          styles.dropdownButtonText,
                          !selectedRoom && styles.placeholderText
                        ]}>
                          {getSelectedRoomName()}
                        </Text>
                        <Ionicons 
                          name={showRoomDropdown ? "chevron-up" : "chevron-down"} 
                          size={20} 
                          color="#666" 
                        />
                      </TouchableOpacity>

                      {showRoomDropdown && (
                        <View style={styles.dropdownList}>
                          <ScrollView 
                            style={styles.dropdownScrollView}
                            showsVerticalScrollIndicator={false}
                            nestedScrollEnabled={true}
                          >
                            {rooms.map((item) => (
                              <TouchableOpacity
                                key={item._id}
                                style={[
                                  styles.dropdownItem,
                                  selectedRoom === item._id && styles.selectedDropdownItem
                                ]}
                                onPress={() => handleRoomSelect(item)}
                              >
                                <Text style={[
                                  styles.dropdownItemText,
                                  selectedRoom === item._id && styles.selectedDropdownItemText
                                ]}>
                                  {`${item.name} - Piso ${item.floor} (${item.number})`}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </ScrollView>
                        </View>
                      )}
                    </View>
                  )}

                  {/* Dispositivo - Dropdown personalizado para web */}
                  <Text style={styles.label}>Dispositivo:</Text>
                  {!selectedRoom ? (
                    <View style={styles.disabledPickerWrapper}>
                      <Text style={styles.disabledText}>
                        Primero selecciona una habitación
                      </Text>
                    </View>
                  ) : loadingDevices ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="large" color="#203D7F" />
                      <Text style={styles.loadingText}>Cargando dispositivos...</Text>
                    </View>
                  ) : devices.length === 0 ? (
                    <View style={styles.disabledPickerWrapper}>
                      <Text style={styles.disabledText}>
                        No hay dispositivos en esta habitación
                      </Text>
                    </View>
                  ) : (
                    <View style={styles.dropdownContainer}>
                      <TouchableOpacity 
                        style={styles.dropdownButton}
                        onPress={() => setShowDeviceDropdown(!showDeviceDropdown)}
                      >
                        <Text style={[
                          styles.dropdownButtonText,
                          !selectedDevice && styles.placeholderText
                        ]}>
                          {getSelectedDeviceName()}
                        </Text>
                        <Ionicons 
                          name={showDeviceDropdown ? "chevron-up" : "chevron-down"} 
                          size={20} 
                          color="#666" 
                        />
                      </TouchableOpacity>

                      {showDeviceDropdown && (
                        <View style={styles.dropdownList}>
                          <ScrollView 
                            style={styles.dropdownScrollView}
                            showsVerticalScrollIndicator={false}
                            nestedScrollEnabled={true}
                          >
                            {devices.map((item) => (
                              <TouchableOpacity
                                key={item._id}
                                style={[
                                  styles.dropdownItem,
                                  selectedDevice === item._id && styles.selectedDropdownItem
                                ]}
                                onPress={() => handleDeviceSelect(item)}
                              >
                                <Text style={[
                                  styles.dropdownItemText,
                                  selectedDevice === item._id && styles.selectedDropdownItemText
                                ]}>
                                  {`${item.name} - ${item.status}`}
                                </Text>
                              </TouchableOpacity>
                            ))}
                          </ScrollView>
                        </View>
                      )}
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

                  {/* Descripción */}
                  <Text style={styles.label}>Descripción (opcional):</Text>
                  <View style={styles.inputWrapper}>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe los detalles del mantenimiento..."
                      style={{
                        width: '100%',
                        minHeight: 80,
                        maxHeight: 120,
                        borderRadius: 12,
                        border: '1px solid #e9ecef',
                        padding: '12px 16px',
                        fontSize: 16,
                        fontFamily: 'system-ui, -apple-system, sans-serif',
                        backgroundColor: '#f8f9fa',
                        boxSizing: 'border-box',
                        resize: 'vertical',
                      }}
                    />
                  </View>

                  {/* Botones */}
                  <View style={styles.buttonRow}>
                    <TouchableOpacity onPress={onClose} style={[styles.button, styles.cancelButton]}>
                      <Text style={styles.buttonText_b}>Cancelar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={handleSave}
                      disabled={saving || !selectedRoom || !selectedDevice}
                      style={[
                        styles.button, 
                        styles.saveButton,
                        (saving || !selectedRoom || !selectedDevice) && styles.disabledButton
                      ]}
                    >
                      {saving && <ActivityIndicator size="small" color="#fff" style={styles.buttonLoader} />}
                      <Text style={styles.buttonText_w}>{saving ? 'Guardando...' : 'Guardar'}</Text>
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </Animated.View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  }

  // Renderizado para Mobile
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <TouchableWithoutFeedback onPress={() => {
          setShowRoomDropdown(false);
          setShowDeviceDropdown(false);
          onClose();
        }}>
          <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
            <TouchableWithoutFeedback>
              <Animated.View style={[
                styles.modalContainer, 
                { transform: [{ translateY: slideAnim }] }
              ]}>
                <Animated.View style={{ 
                  height: modalHeightAnim, 
                  backgroundColor: '#fff', 
                  borderTopLeftRadius: 20, 
                  borderTopRightRadius: 20 
                }}>
                  <PanGestureHandler
                    onGestureEvent={onGestureEvent}
                    onHandlerStateChange={onHandlerStateChange}
                  >
                    <Animated.View style={styles.gestureArea}>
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

                    {/* Habitación - Dropdown personalizado para móvil */}
                    <Text style={styles.label}>Habitación:</Text>
                    {loadingRooms ? (
                      <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#203D7F" />
                        <Text style={styles.loadingText}>Cargando habitaciones...</Text>
                      </View>
                    ) : (
                      <View style={styles.dropdownContainer}>
                        <TouchableOpacity 
                          style={styles.dropdownButton}
                          onPress={() => setShowRoomDropdown(!showRoomDropdown)}
                        >
                          <Text style={[
                            styles.dropdownButtonText,
                            !selectedRoom && styles.placeholderText
                          ]}>
                            {getSelectedRoomName()}
                          </Text>
                          <Ionicons 
                            name={showRoomDropdown ? "chevron-up" : "chevron-down"} 
                            size={20} 
                            color="#666" 
                          />
                        </TouchableOpacity>

                        {showRoomDropdown && (
                          <View style={styles.dropdownList}>
                            <ScrollView 
                              style={styles.dropdownScrollView}
                              showsVerticalScrollIndicator={false}
                              nestedScrollEnabled={true}
                            >
                              {rooms.map((item) => (
                                <TouchableOpacity
                                  key={item._id}
                                  style={[
                                    styles.dropdownItem,
                                    selectedRoom === item._id && styles.selectedDropdownItem
                                  ]}
                                  onPress={() => handleRoomSelect(item)}
                                >
                                  <Text style={[
                                    styles.dropdownItemText,
                                    selectedRoom === item._id && styles.selectedDropdownItemText
                                  ]}>
                                    {`${item.name} - Piso ${item.floor} (${item.number})`}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </ScrollView>
                          </View>
                        )}
                      </View>
                    )}

                    {/* Dispositivo - Dropdown personalizado para móvil */}
                    <Text style={styles.label}>Dispositivo:</Text>
                    {!selectedRoom ? (
                      <TouchableOpacity 
                        style={styles.disabledInputBox}
                        onPress={() => Alert.alert(
                          'Habitación requerida',
                          'Primero debes seleccionar una habitación antes de elegir un dispositivo.'
                        )}
                      >
                        <Text style={styles.disabledText}>
                          Primero selecciona una habitación
                        </Text>
                        <Ionicons name="lock-closed-outline" size={20} color="#999" />
                      </TouchableOpacity>
                    ) : loadingDevices ? (
                      <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#203D7F" />
                        <Text style={styles.loadingText}>Cargando dispositivos...</Text>
                      </View>
                    ) : devices.length === 0 ? (
                      <View style={styles.disabledInputBox}>
                        <Text style={styles.disabledText}>
                          No hay dispositivos en esta habitación
                        </Text>
                        <Ionicons name="alert-circle-outline" size={20} color="#999" />
                      </View>
                    ) : (
                      <View style={styles.dropdownContainer}>
                        <TouchableOpacity 
                          style={styles.dropdownButton}
                          onPress={() => setShowDeviceDropdown(!showDeviceDropdown)}
                        >
                          <Text style={[
                            styles.dropdownButtonText,
                            !selectedDevice && styles.placeholderText
                          ]}>
                            {getSelectedDeviceName()}
                          </Text>
                          <Ionicons 
                            name={showDeviceDropdown ? "chevron-up" : "chevron-down"} 
                            size={20} 
                            color="#666" 
                          />
                        </TouchableOpacity>

                        {showDeviceDropdown && (
                          <View style={styles.dropdownList}>
                            <ScrollView 
                              style={styles.dropdownScrollView}
                              showsVerticalScrollIndicator={false}
                              nestedScrollEnabled={true}
                            >
                              {devices.map((item) => (
                                <TouchableOpacity
                                  key={item._id}
                                  style={[
                                    styles.dropdownItem,
                                    selectedDevice === item._id && styles.selectedDropdownItem
                                  ]}
                                  onPress={() => handleDeviceSelect(item)}
                                >
                                  <Text style={[
                                    styles.dropdownItemText,
                                    selectedDevice === item._id && styles.selectedDropdownItemText
                                  ]}>
                                    {`${item.name} - ${item.status}`}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                            </ScrollView>
                          </View>
                        )}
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

                    {/* Descripción */}
                    <Text style={styles.label}>Descripción (opcional):</Text>
                    <View style={styles.textAreaContainer}>
                      <TextInput
                        style={styles.textAreaInput}
                        value={description}
                        onChangeText={setDescription}
                        placeholder="Describe los detalles del mantenimiento..."
                        placeholderTextColor="#999"
                        multiline={true}
                        numberOfLines={4}
                        textAlignVertical="top"
                      />
                    </View>

                    {/* Botones */}
                    <View style={styles.buttonRow}>
                      <TouchableOpacity onPress={onClose} style={[styles.button, styles.cancelButton]}>
                        <Text style={styles.buttonText_b}>Cancelar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={handleSave}
                        disabled={saving || !selectedRoom || !selectedDevice}
                        style={[
                          styles.button, 
                          styles.saveButton, 
                          (saving || !selectedRoom || !selectedDevice) && styles.disabledButton
                        ]}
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

// Estilos actualizados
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
  
  // Estilos específicos para web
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
    maxHeight: SCREEN_HEIGHT * 0.9, // Aumenté la altura máxima
    minHeight: 500, // Aumenté la altura mínima
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 25,
    display: 'flex',
    flexDirection: 'column',
  },
  contentWeb: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 0,
    paddingBottom: 0,
  },
  scrollContentWeb: {
    paddingTop: 20,
    paddingBottom: 24,
    flexGrow: 1,
  },
  
  // Estilos comunes
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    flexShrink: 0, // Evita que el header se contraiga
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
  
  // Nuevos estilos para el dropdown personalizado
  dropdownContainer: {
    position: 'relative',
    marginBottom: 8,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#f8f9fa',
    minHeight: 52,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  placeholderText: {
    color: '#999',
    fontStyle: 'italic',
  },
  dropdownList: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginTop: 4,
    maxHeight: 200,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  dropdownScrollView: {
    maxHeight: 200,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedDropdownItem: {
    backgroundColor: '#1a365d',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#333',
  },
  selectedDropdownItemText: {
    color: '#fff',
    fontWeight: '500',
  },
  
  // Nuevos estilos para elementos deshabilitados
  disabledInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#f1f3f4',
    marginBottom: 8,
    opacity: 0.7,
  },
  disabledPickerWrapper: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 12,
    backgroundColor: '#f1f3f4',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 8,
    opacity: 0.7,
  },
  disabledText: {
    fontSize: 16,
    color: '#999',
    fontStyle: 'italic',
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
    marginTop: 24, // Reduje el margen superior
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
  
  // Estilos para el campo de descripción
  textAreaContainer: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 12,
    backgroundColor: '#f8f9fa',
    marginBottom: 8,
    minHeight: 80,
  },
  textAreaInput: {
    fontSize: 16,
    color: '#333',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 80,
    maxHeight: 120,
  },
});