import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Modal,
  Animated,
  Dimensions,
  TextInput,
  PanResponder,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Breakpoint para considerar pantalla grande
const TABLET_BREAKPOINT = 768;
const isTablet = SCREEN_WIDTH >= TABLET_BREAKPOINT;

interface MaintenanceItem {
  id: string;
  startTime: string;
  endTime: string;
  title: string;
  responsible: string;
  location: string;
  device: string;
  approved: string;
  attachments: boolean;
}

export default function Maintenance() {
  const [selectedDate, setSelectedDate] = useState(24);
  const [selectedMonth] = useState('Junio 2025');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    person: '',
    location: '',
    device: '',
    approval: '',
  });
  const [attachedImages, setAttachedImages] = useState([]);

  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  const showModal = () => {
    if (isTablet) {
      // En tablets, el formulario ya está visible, no necesitamos modal
      return;
    }
    setIsModalVisible(true);
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const hideModal = () => {
    if (isTablet) {
      // En tablets, solo limpiamos el formulario
      setFormData({
        date: '',
        person: '',
        location: '',
        device: '',
        approval: '',
      });
      setAttachedImages([]);
      return;
    }
    
    Animated.timing(slideAnim, {
      toValue: SCREEN_HEIGHT,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setIsModalVisible(false);
      setFormData({
        date: '',
        person: '',
        location: '',
        device: '',
        approval: '',
      });
      setAttachedImages([]);
    });
  };

  const handleAddMaintenance = () => {
    console.log('Nuevo mantenimiento:', formData);
    console.log('Imágenes adjuntas:', attachedImages);
    hideModal();
  };

  const showImagePicker = () => {
    Alert.alert(
      'Seleccionar imagen',
      'Elige una opción',
      [
        {
          text: 'Cámara',
          onPress: () => openCamera(),
        },
        {
          text: 'Galería',
          onPress: () => openGallery(),
        },
        {
          text: 'Cancelar',
          style: 'cancel',
        },
      ]
    );
  };

  const openCamera = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permisos requeridos', 'Se necesitan permisos para acceder a la cámara');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setAttachedImages([...attachedImages, result.assets[0]]);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo acceder a la cámara');
    }
  };

  const openGallery = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permisos requeridos', 'Se necesitan permisos para acceder a la galería');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setAttachedImages([...attachedImages, result.assets[0]]);
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo acceder a la galería');
    }
  };

  const removeImage = (index) => {
    const newImages = attachedImages.filter((_, i) => i !== index);
    setAttachedImages(newImages);
  };

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      return gestureState.dy > 0 && gestureState.vy > 0.5;
    },
    onPanResponderMove: (evt, gestureState) => {
      if (gestureState.dy > 0) {
        slideAnim.setValue(gestureState.dy);
      }
    },
    onPanResponderRelease: (evt, gestureState) => {
      if (gestureState.dy > 100) {
        hideModal();
      } else {
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    },
  });

  const maintenanceItems: MaintenanceItem[] = [
    {
      id: '1',
      startTime: '11:35',
      endTime: '13:05',
      title: 'Revisión',
      responsible: 'Dr. Juan LALALA',
      location: 'Habitación 1',
      device: 'Dispositivo 1',
      approved: 'Dr. LALALA',
      attachments: true,
    },
    {
      id: '2',
      startTime: '13:15',
      endTime: '14:45',
      title: 'Revisión',
      responsible: 'Dr. Juan LALALA',
      location: 'Habitación 1',
      device: 'Dispositivo 1',
      approved: 'Dr. LALALA',
      attachments: true,
    },
  ];

  const generateCalendarDays = () => {
    const days = [];
    const dayNames = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const dayNumbers = [21, 22, 23, 24, 25, 26, 27];

    for (let i = 0; i < dayNumbers.length; i++) {
      days.push({
        dayName: dayNames[i],
        dayNumber: dayNumbers[i],
      });
    }
    return days;
  };

  const calendarDays = generateCalendarDays();

  // Componente del formulario que se reutiliza
  const FormContent = ({ isInModal = false }) => (
    <ScrollView 
      style={[styles.modalContent, isInModal && styles.modalContentInModal]} 
      showsVerticalScrollIndicator={false}
    >
      {/* Fecha */}
      <View style={styles.inputContainer}>
        <View style={styles.inputIcon}>
          <Ionicons name="calendar-outline" size={20} color="#666" />
        </View>
        <TextInput
          style={styles.textInput}
          placeholder="Fecha DD/MM/AAAA"
          placeholderTextColor="#999"
          value={formData.date}
          onChangeText={(text) => setFormData({ ...formData, date: text })}
        />
      </View>

      {/* Persona a cargo */}
      <View style={styles.inputContainer}>
        <View style={styles.inputIcon}>
          <Ionicons name="person-outline" size={20} color="#666" />
        </View>
        <TextInput
          style={styles.textInput}
          placeholder="Persona a cargo:"
          placeholderTextColor="#999"
          value={formData.person}
          onChangeText={(text) => setFormData({ ...formData, person: text })}
        />
      </View>

      {/* Ubicación */}
      <View style={styles.inputContainer}>
        <View style={styles.inputIcon}>
          <Ionicons name="location-outline" size={20} color="#666" />
        </View>
        <TextInput
          style={styles.textInput}
          placeholder="Ubicación"
          placeholderTextColor="#999"
          value={formData.location}
          onChangeText={(text) => setFormData({ ...formData, location: text })}
        />
      </View>

      {/* Dispositivo */}
      <View style={styles.inputContainer}>
        <View style={styles.inputIcon}>
          <Ionicons name="desktop-outline" size={20} color="#666" />
        </View>
        <TextInput
          style={styles.textInput}
          placeholder="Dispositivo"
          placeholderTextColor="#999"
          value={formData.device}
          onChangeText={(text) => setFormData({ ...formData, device: text })}
        />
      </View>

      {/* Adjuntar aprobación */}
      <TouchableOpacity style={styles.inputContainer} onPress={showImagePicker}>
        <View style={styles.inputIcon}>
          <Ionicons name="cloud-upload-outline" size={20} color="#666" />
        </View>
        <Text style={styles.uploadText}>Adjuntar aprobación</Text>
        <View style={styles.imageCounter}>
          {attachedImages.length > 0 && (
            <Text style={styles.imageCounterText}>{attachedImages.length}</Text>
          )}
        </View>
      </TouchableOpacity>

      {/* Mostrar imágenes adjuntas */}
      {attachedImages.length > 0 && (
        <View style={styles.attachedImagesContainer}>
          <Text style={styles.attachedImagesTitle}>Imágenes adjuntas:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imagesScrollView}>
            {attachedImages.map((image, index) => (
              <View key={index} style={styles.imageContainer}>
                <Image source={{ uri: image.uri }} style={styles.attachedImage} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(index)}
                >
                  <Ionicons name="close-circle" size={24} color="#ff4444" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Botón Agregar */}
      <TouchableOpacity style={styles.addButton} onPress={handleAddMaintenance}>
        <Text style={styles.addButtonText}>Agregar</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  if (isTablet) {
    // Layout para tablet - Vista en grid
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Mantenimiento</Text>
        </View>

        <View style={styles.tabletContainer}>
          {/* Columna izquierda - Lista de mantenimientos */}
          <View style={styles.leftColumn}>
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {/* Fecha y calendario */}
              <View style={styles.dateSection}>
                <View style={styles.dateHeader}>
                  <View style={styles.dateInfo}>
                    <Text style={styles.dayNumber}>24</Text>
                    <View style={styles.dateDetails}>
                      <Text style={styles.dayText}>Jueves</Text>
                      <Text style={styles.monthText}>{selectedMonth}</Text>
                    </View>
                  </View>
                  <TouchableOpacity style={styles.todayButton}>
                    <Text style={styles.todayButtonText}>Hoy</Text>
                  </TouchableOpacity>
                </View>

                {/* Mini calendario */}
                <View style={styles.miniCalendar}>
                  {calendarDays.map((day, index) => (
                    <View key={index} style={styles.calendarDay}>
                      <Text style={styles.calendarDayName}>{day.dayName}</Text>
                      <TouchableOpacity
                        style={[
                          styles.calendarDayNumber,
                          day.dayNumber === selectedDate && styles.selectedDayNumber,
                        ]}
                        onPress={() => setSelectedDate(day.dayNumber)}
                      >
                        <Text
                          style={[
                            styles.calendarDayNumberText,
                            day.dayNumber === selectedDate && styles.selectedDayNumberText,
                          ]}
                        >
                          {day.dayNumber}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </View>

              {/* Encabezado de tabla */}
              <View style={styles.tableHeader}>
                <Text style={styles.tableHeaderText}>Time</Text>
                <Text style={styles.tableHeaderText}>Course</Text>
                <Ionicons name="options-outline" size={20} color="#666" />
              </View>

              {/* Lista de mantenimientos */}
              <View style={styles.maintenanceList}>
                {maintenanceItems.map((item) => (
                  <View key={item.id} style={styles.maintenanceRow}>
                    <View style={styles.timeColumn}>
                      <Text style={styles.startTime}>{item.startTime}</Text>
                      <Text style={styles.endTime}>{item.endTime}</Text>
                    </View>
                    
                    <View style={styles.maintenanceCard}>
                      <View style={styles.cardHeader}>
                        <Text style={styles.maintenanceTitle}>{item.title}</Text>
                        <TouchableOpacity>
                          <Ionicons name="ellipsis-vertical" size={20} color="#666" />
                        </TouchableOpacity>
                      </View>
                      
                      <Text style={styles.responsibleText}>
                        A cargo: {item.responsible}
                      </Text>
                      
                      <View style={styles.infoRow}>
                        <Ionicons name="location-outline" size={16} color="#666" />
                        <Text style={styles.infoText}>
                          {item.location} | {item.device}
                        </Text>
                      </View>
                      
                      <View style={styles.infoRow}>
                        <Ionicons name="person-outline" size={16} color="#666" />
                        <Text style={styles.infoText}>
                          Aprobado por: {item.approved}
                        </Text>
                      </View>
                      
                      {item.attachments && (
                        <View style={styles.infoRow}>
                          <Ionicons name="attach-outline" size={16} color="#666" />
                          <Text style={styles.infoText}>Adjuntos</Text>
                        </View>
                      )}
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Columna derecha - Formulario */}
          <View style={styles.rightColumn}>
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Agregar Revisión</Text>
              <FormContent isInModal={false} />
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Layout para móvil - Vista original
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mantenimiento</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Fecha y calendario */}
        <View style={styles.dateSection}>
          <View style={styles.dateHeader}>
            <View style={styles.dateInfo}>
              <Text style={styles.dayNumber}>24</Text>
              <View style={styles.dateDetails}>
                <Text style={styles.dayText}>Jueves</Text>
                <Text style={styles.monthText}>{selectedMonth}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.todayButton}>
              <Text style={styles.todayButtonText}>Hoy</Text>
            </TouchableOpacity>
          </View>

          {/* Mini calendario */}
          <View style={styles.miniCalendar}>
            {calendarDays.map((day, index) => (
              <View key={index} style={styles.calendarDay}>
                <Text style={styles.calendarDayName}>{day.dayName}</Text>
                <TouchableOpacity
                  style={[
                    styles.calendarDayNumber,
                    day.dayNumber === selectedDate && styles.selectedDayNumber,
                  ]}
                  onPress={() => setSelectedDate(day.dayNumber)}
                >
                  <Text
                    style={[
                      styles.calendarDayNumberText,
                      day.dayNumber === selectedDate && styles.selectedDayNumberText,
                    ]}
                  >
                    {day.dayNumber}
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* Encabezado de tabla */}
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderText}>Time</Text>
          <Text style={styles.tableHeaderText}>Course</Text>
          <Ionicons name="options-outline" size={20} color="#666" />
        </View>

        {/* Lista de mantenimientos */}
        <View style={styles.maintenanceList}>
          {maintenanceItems.map((item) => (
            <View key={item.id} style={styles.maintenanceRow}>
              <View style={styles.timeColumn}>
                <Text style={styles.startTime}>{item.startTime}</Text>
                <Text style={styles.endTime}>{item.endTime}</Text>
              </View>
              
              <View style={styles.maintenanceCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.maintenanceTitle}>{item.title}</Text>
                  <TouchableOpacity>
                    <Ionicons name="ellipsis-vertical" size={20} color="#666" />
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.responsibleText}>
                  A cargo: {item.responsible}
                </Text>
                
                <View style={styles.infoRow}>
                  <Ionicons name="location-outline" size={16} color="#666" />
                  <Text style={styles.infoText}>
                    {item.location} | {item.device}
                  </Text>
                </View>
                
                <View style={styles.infoRow}>
                  <Ionicons name="person-outline" size={16} color="#666" />
                  <Text style={styles.infoText}>
                    Aprobado por: {item.approved}
                  </Text>
                </View>
                
                {item.attachments && (
                  <View style={styles.infoRow}>
                    <Ionicons name="attach-outline" size={16} color="#666" />
                    <Text style={styles.infoText}>Adjuntos</Text>
                  </View>
                )}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Botón flotante */}
      <TouchableOpacity style={styles.floatingButton} onPress={showModal}>
        <Ionicons name="add" size={24} color="white" />
      </TouchableOpacity>

      {/* Modal para agregar revisión */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={hideModal}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[
              styles.modalContainer,
              {
                transform: [{ translateY: slideAnim }],
              },
            ]}
            {...panResponder.panHandlers}
          >
            {/* Handle para deslizar */}
            <View style={styles.modalHandle} />
            
            {/* Header del modal */}
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={hideModal} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="#007AFF" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Agregar{'\n'}Revisión</Text>
              <View style={styles.backButton} />
            </View>

            {/* Contenido del formulario */}
            <FormContent isInModal={true} />
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    paddingTop:30,
  },
  
  // Estilos para tablet
  tabletContainer: {
    flex: 1,
    flexDirection: 'row',
    padding: 20,
    gap: 20,
  },
  leftColumn: {
    flex: 2,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  rightColumn: {
    flex: 1,
    minWidth: 350,
    maxWidth: 400,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    height: '100%',
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    marginBottom: 20,
    textAlign: 'center',
  },
  
  // Estilos originales
  content: {
    flex: 1,
    paddingHorizontal: isTablet ? 0 : 20,
  },
  dateSection: {
    marginVertical: 20,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateDetails: {
    marginLeft: 15,
  },
  dayNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#212529',
    lineHeight: 50,
  },
  dayText: {
    fontSize: 16,
    color: '#6c757d',
    marginBottom: 2,
  },
  monthText: {
    fontSize: 16,
    color: '#6c757d',
  },
  todayButton: {
    backgroundColor: '#e9ecef',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  todayButtonText: {
    fontSize: 16,
    color: '#495057',
    fontWeight: '500',
  },
  miniCalendar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  calendarDay: {
    alignItems: 'center',
    flex: 1,
  },
  calendarDayName: {
    fontSize: 14,
    color: '#6c757d',
    marginBottom: 5,
  },
  calendarDayNumber: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  selectedDayNumber: {
    backgroundColor: '#1a365d',
  },
  calendarDayNumberText: {
    fontSize: 16,
    color: '#212529',
    fontWeight: '500',
  },
  selectedDayNumberText: {
    color: 'white',
  },
  tableHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    marginBottom: 10,
  },
  tableHeaderText: {
    fontSize: 16,
    color: '#6c757d',
    fontWeight: '500',
  },
  maintenanceList: {
    marginBottom: isTablet ? 20 : 100,
  },
  maintenanceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  maintenanceCard: {
    backgroundColor: isTablet ? '#f8f9fa' : 'white',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: isTablet ? 0.05 : 0.1,
    shadowRadius: 3.84,
    elevation: isTablet ? 2 : 5,
  },
  timeColumn: {
    width: 70,
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginRight: 16,
    paddingTop: 16,
  },
  startTime: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
  },
  endTime: {
    fontSize: 14,
    color: '#6c757d',
    marginTop: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  maintenanceTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212529',
  },
  responsibleText: {
    fontSize: 14,
    color: '#495057',
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#6c757d',
    marginLeft: 6,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1a365d',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  
  // Estilos del Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    minHeight: SCREEN_HEIGHT * 0.8,
    paddingBottom: 34,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212529',
    textAlign: 'center',
    lineHeight: 28,
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  modalContentInModal: {
    paddingHorizontal: 20,
  },
  
  // Estilos del formulario
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#212529',
    paddingVertical: 0, // Para evitar padding extra en Android
  },
  uploadText: {
    flex: 1,
    fontSize: 16,
    color: '#6c757d',
  },
  imageCounter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  imageCounterText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  
  // Estilos para imágenes adjuntas
  attachedImagesContainer: {
    marginBottom: 20,
  },
  attachedImagesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  imagesScrollView: {
    flexDirection: 'row',
  },
  imageContainer: {
    position: 'relative',
    marginRight: 12,
  },
  attachedImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  
  // Botón de agregar
  addButton: {
    backgroundColor: '#1a365d',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginTop: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  
  // Estados de input focus
  inputContainerFocused: {
    borderColor: '#007AFF',
    backgroundColor: '#f8f9fa',
  },
  
  // Estilos adicionales para mejor UX
  disabledInput: {
    opacity: 0.6,
  },
  errorInput: {
    borderColor: '#dc3545',
    backgroundColor: '#fff5f5',
  },
  errorText: {
    color: '#dc3545',
    fontSize: 12,
    marginTop: 4,
    marginLeft: 16,
  },
  
  // Estilos para estado vacío
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 12,
  },
  
  // Estilos para loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6c757d',
    marginTop: 12,
  },
  
  // Estilos para badges y chips
  badge: {
    backgroundColor: '#e7f3ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
  },
  
  // Estilos para dividers
  divider: {
    height: 1,
    backgroundColor: '#e9ecef',
    marginVertical: 12,
  },
  
  // Estilos para tooltips o hints
  hintText: {
    fontSize: 12,
    color: '#6c757d',
    marginTop: 4,
    marginLeft: 16,
    fontStyle: 'italic',
  },
  
  // Estilos para animaciones
  fadeIn: {
    opacity: 1,
  },
  fadeOut: {
    opacity: 0,
  },
  
  // Estilos responsivos adicionales
  mobileOnly: {
    display: isTablet ? 'none' : 'flex',
  },
  tabletOnly: {
    display: isTablet ? 'flex' : 'none',
  },
});