import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
  Dimensions,
  ScrollView,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getPendingUsers, updateUserStatus, PendingUser } from '../../api/notificationApi';
import { websocketService, NotificationData } from '../../api/websocketService';
import { useAuth } from '../../context/Auth_Context'; 

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';

interface NotificationsModalProps {
  visible: boolean;
  onClose: () => void;
}

interface Notification {
  id: string;
  type: 'user_request';
  title: string;
  name: string;
  last_name: string;
  email: string;
  role: string;
  createdAt: string;
  isProcessed: boolean;
  isProcessing?: boolean;
  isRejected?: boolean;
}

const NotificationsModal: React.FC<NotificationsModalProps> = ({ visible, onClose }) => {
  const { token, isAuthenticated } = useAuth();

  const [slideAnim] = useState(new Animated.Value(isWeb ? 0 : SCREEN_HEIGHT));
  const [overlayOpacity] = useState(new Animated.Value(0));
  const [scaleAnim] = useState(new Animated.Value(isWeb ? 0.8 : 1));
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Función para cargar notificaciones pendientes
  const loadPendingUsers = async () => {
    if (!isAuthenticated || !token) {
      Alert.alert('No autenticado', 'Por favor inicia sesión para continuar.');
      return;
    }

    try {
      setLoading(true);
      const pendingUsers = await getPendingUsers(token);
      const formattedNotifications: Notification[] = pendingUsers.map(user => ({
        id: user.id,
        type: 'user_request',
        title: 'Solicitud de nuevo usuario',
        name: user.name || 'Sin nombre',
        last_name: user.last_name || '',
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        isProcessed: false,
        isProcessing: false,
        isRejected: false,
      }));
      setNotifications(formattedNotifications);
    } catch (error) {
      console.error('Error loading pending users:', error);
      Alert.alert('Error', 'No se pudieron cargar las notificaciones. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  // Función para refrescar datos
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPendingUsers();
    setRefreshing(false);
  };

  // Configurar WebSocket cuando se abra el modal
  useEffect(() => {
    if (visible) {
      loadPendingUsers();
      const handleNewUserRegistration = (data: any) => {
        const newNotification: Notification = {
          id: data.userId,
          type: 'user_request',
          title: 'Solicitud de nuevo usuario',
          name: data.name || 'Sin nombre',
          last_name: data.last_name || '',
          email: data.email,
          role: data.role,
          createdAt: data.createdAt,
          isProcessed: false,
          isProcessing: false,
          isRejected: false,
        };
        setNotifications(prev => {
          if (!prev.some(n => n.id === newNotification.id)) {
            return [newNotification, ...prev];
          }
          return prev;
        });
      };

      websocketService.on('notification_new_user_registration', handleNewUserRegistration);
      return () => {
        websocketService.off('notification_new_user_registration', handleNewUserRegistration);
      };
    }
  }, [visible, token, isAuthenticated]);

  // Animaciones
  useEffect(() => {
    if (isWeb) {
      // Animación para web (centrado con escala)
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
      // Animación para móvil (deslizar desde abajo)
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
    }
  }, [visible]);

  const handleAccept = async (id: string) => {
    if (!isAuthenticated || !token) {
      Alert.alert('No autenticado', 'Por favor inicia sesión para continuar.');
      return;
    }

    try {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isProcessing: true } : n));
      const result = await updateUserStatus(token, id, 'active');
      if (result.success) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isProcessed: true, isProcessing: false } : n));
        Alert.alert('Éxito', 'Usuario aprobado correctamente');
        setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 2000);
        
        //  EMISIÓN DE EVENTO WEBSOCKET PARA ACTUALIZAR CONTADOR
        try {
          websocketService.emit('user_status_updated', { 
            userId: id, 
            status: 'active',
            timestamp: new Date().toISOString()
          });
          console.log('Evento user_status_updated emitido para usuario aprobado:', id);
        } catch (wsError) {
          console.warn('Error emitiendo evento WebSocket:', wsError);
          // No bloquear el flujo si falla la emisión del evento
        }
      }
    } catch (error) {
      console.error('Error accepting user:', error);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isProcessing: false } : n));
      Alert.alert('Error', 'No se pudo aprobar el usuario. Inténtalo de nuevo.');
    }
  };

  const handleReject = async (id: string) => {
    console.log('INICIANDO PROCESO DE RECHAZO para usuario ID:', id);
    
    if (!isAuthenticated || !token) {
      console.log('Error: Usuario no autenticado');
      Alert.alert('No autenticado', 'Por favor inicia sesión para continuar.');
      return;
    }

    console.log('Usuario autenticado, procesando directamente...');
    console.log('*** PROCESANDO RECHAZO SIN CONFIRMACIÓN ***');
    
    try {
      // Mostrar estado de procesando
      console.log('Cambiando estado a "procesando"...');
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isProcessing: true } : n));
      
      console.log('Enviando request a la API...');
      console.log('URL completa que se va a llamar:', `http://192.168.1.65:3001/auth/users/${id}/status`);
      console.log('Body que se va a enviar:', JSON.stringify({ status: 'rejected' }));
      console.log('Token presente:', !!token);
      
      const result = await updateUserStatus(token, id, 'rejected');
      
      console.log('Respuesta completa de la API:', JSON.stringify(result, null, 2));
      
      if (result && result.success) {
        console.log('*** USUARIO RECHAZADO EXITOSAMENTE ***');
        
        // Cambiar a estado rechazado en lugar de remover inmediatamente
        setNotifications(prev => prev.map(n => n.id === id ? { 
          ...n, 
          isRejected: true, 
          isProcessing: false 
        } : n));
        
        console.log('Mostrando alerta de éxito');
        Alert.alert('Éxito', 'Usuario rechazado correctamente');
        
        // Remover de la lista después de 2 segundos
        setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 2000);
        
        //  EMISIÓN DE EVENTO WEBSOCKET PARA ACTUALIZAR CONTADOR
        try {
          websocketService.emit('user_status_updated', { 
            userId: id, 
            status: 'rejected',
            timestamp: new Date().toISOString()
          });
          console.log('Evento user_status_updated emitido para usuario rechazado:', id);
        } catch (wsError) {
          console.warn('Error emitiendo evento WebSocket:', wsError);
        }
      } else {
        console.log('API retornó success: false');
        throw new Error(result?.message || 'La API retornó un error');
      }
    } catch (error) {
      console.error('*** ERROR COMPLETO al rechazar usuario ***:', error);
      console.error('Error stack:', error instanceof Error ? error.stack : 'No stack available');
      
      // Revertir el estado de procesando en caso de error
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isProcessing: false } : n));
      
      // Mostrar mensaje de error específico
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      console.log('Mostrando alerta de error:', errorMessage);
      Alert.alert('Error', `No se pudo rechazar el usuario: ${errorMessage}`);
    }
  };

  const handleBackdropPress = () => onClose();
  const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString('es-ES', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

  const renderNotification = (n: Notification) => (
    <View key={n.id} style={isWeb ? styles.notificationCardWeb : styles.notificationCard}>
      <View style={styles.notificationContent}>
        <Text style={styles.notificationTitle}>{n.title}</Text>
        <Text style={styles.notificationDetail}>Nombre: {n.name} {n.last_name}</Text>
        <Text style={styles.notificationDetail}>Email: {n.email}</Text>
        <Text style={styles.notificationDetail}>Rol: {n.role}</Text>
        <Text style={styles.notificationDate}>{formatDate(n.createdAt)}</Text>
      </View>

      {!n.isProcessed && !n.isProcessing && !n.isRejected && (
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.acceptButton} onPress={() => handleAccept(n.id)}>
            <Text style={styles.acceptText}>Aceptar</Text>
            <Ionicons name="checkmark" size={16} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.rejectButton} 
            onPress={() => {
              console.log('Botón de rechazo presionado para usuario:', n.id);
              handleReject(n.id);
            }}
          >
            <Text style={styles.rejectText}>Rechazar</Text>
            <Ionicons name="close" size={16} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {n.isProcessing && (
        <View style={styles.processingBadge}>
          <ActivityIndicator size="small" color="#203D7F" />
          <Text style={styles.processingText}>Procesando...</Text>
        </View>
      )}

      {n.isProcessed && (
        <View style={styles.processedBadge}>
          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
          <Text style={styles.processedText}>Procesado</Text>
        </View>
      )}

      {n.isRejected && (
        <View style={styles.rejectedBadge}>
          <Ionicons name="close-circle" size={20} color="#dc3545" />
          <Text style={styles.rejectedText}>Rechazado</Text>
        </View>
      )}
    </View>
  );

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
                  <Text style={styles.headerTitle}>Notificaciones</Text>
                  <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
                    <Ionicons name="refresh" size={24} color={refreshing ? "#203D7F" : "#333"} />
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.contentWeb}
                  showsVerticalScrollIndicator={false}
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
                >
                  {loading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator size="large" color="#203D7F" />
                      <Text style={styles.loadingText}>Cargando notificaciones...</Text>
                    </View>
                  ) : notifications.length === 0 ? (
                    <View style={styles.emptyContainer}>
                      <Ionicons name="notifications-off" size={48} color="#ccc" />
                      <Text style={styles.emptyText}>No hay notificaciones pendientes</Text>
                    </View>
                  ) : (
                    notifications.map(renderNotification)
                  )}
                </ScrollView>
              </Animated.View>
            </TouchableWithoutFeedback>
          </Animated.View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  }

  // Renderizado para Mobile (original)
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={handleBackdropPress}>
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
          <TouchableWithoutFeedback>
            <Animated.View style={[styles.modalContainer, { transform: [{ translateY: slideAnim }] }]}>
              <View style={styles.header}>
                <TouchableOpacity onPress={onClose} style={styles.backButton}>
                  <Ionicons name="arrow-back" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notificaciones</Text>
                <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
                  <Ionicons name="refresh" size={24} color={refreshing ? "#203D7F" : "#333"} />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
              >
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#203D7F" />
                    <Text style={styles.loadingText}>Cargando notificaciones...</Text>
                  </View>
                ) : notifications.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="notifications-off" size={48} color="#ccc" />
                    <Text style={styles.emptyText}>No hay notificaciones pendientes</Text>
                  </View>
                ) : (
                  notifications.map(renderNotification)
                )}
              </ScrollView>
            </Animated.View>
          </TouchableWithoutFeedback>
        </Animated.View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  // Estilos para móvil (originales)
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.8,
    minHeight: SCREEN_HEIGHT * 0.6,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  notificationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f0f0f0',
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
  notificationCardWeb: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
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
  notificationContent: {
    marginBottom: 12,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  notificationDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  notificationDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#203D7F',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flex: 1,
    marginRight: 8,
    justifyContent: 'center',
  },
  acceptText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 4,
  },
  rejectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dc3545',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    flex: 1,
    marginLeft: 8,
    justifyContent: 'center',
  },
  rejectText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 4,
  },
  processedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f9f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  processedText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  rejectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fdf0f0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  rejectedText: {
    color: '#dc3545',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  processingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f4ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  processingText: {
    color: '#203D7F',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 8,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    color: '#666',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default NotificationsModal;