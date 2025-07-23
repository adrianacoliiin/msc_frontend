// maintenance.tsx
import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import CalendarScroller from '../../components/maintenance/CalendarScroller';
import MonthSelectorModal from '../../components/maintenance/MonthSelectorModal';
import AddMaintenanceModal from '../../screens/modales/maintenance/Add_Maintenance_Modal';
import EditMaintenanceModal from '../../screens/modales/maintenance/Edit_Maintenance_Modal';
import Maintenance_Card from '../../components/maintenance/Maintenance_Card';
import { useAuth } from '../../context/Auth_Context';
import { MAINTENANCE_URL, DEVICES_URL, USERS_URL } from '@env';

interface MaintenanceItem {
  id: string;
  date: string;
  title: string;
  responsible: string;
  location: string;
  device: string;
  status: 'pending' | 'completed' | 'cancelled';
}

export default function Maintenance() {
  const { width } = useWindowDimensions();
  const isWeb = Platform.OS === 'web' && width >= 768;

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [maintenances, setMaintenances] = useState<MaintenanceItem[]>([]);
  const [showMonthModal, setShowMonthModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedMaintenanceId, setSelectedMaintenanceId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { token } = useAuth();

  const isSameLocalDay = (dateStr: string, selected: Date) => {
    const [year, month, day] = dateStr.slice(0, 10).split('-').map(Number);
    const d = new Date(selected);
    return (
      d.getFullYear() === year &&
      d.getMonth() === month - 1 &&
      d.getDate() === day
    );
  };

  // Optimización con useMemo
  const filteredMaintenances = useMemo(() => 
    maintenances.filter((m) => isSameLocalDay(m.date, selectedDate)),
    [maintenances, selectedDate]
  );

  const maintenanceDates = useMemo(() => 
    maintenances.map((m) => m.date),
    [maintenances]
  );

  const fetchMaintenances = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${MAINTENANCE_URL}/maintenance/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();

      if (!Array.isArray(json)) {
        console.error('Respuesta inesperada del backend:', json);
        throw new Error('No se pudieron obtener mantenimientos');
      }

      const data = await Promise.all(
        json.map(async (m: any) => {
          const deviceRes = await fetch(`${DEVICES_URL}/api/devices/${m.device_id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const deviceJson = await deviceRes.json();
          const deviceName = deviceJson.data.name;
          const roomName = deviceJson.data.roomId.name;

          const userRes = await fetch(`${USERS_URL}/users/${m.responsible_id}`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const userJson = await userRes.json();
          const userEmail = userJson.data.email;

          return {
            id: m._id,
            date: m.date,
            title: 'Revisión',
            responsible: userEmail,
            location: roomName,
            device: deviceName,
            status: m.status?.toLowerCase(),
          };
        })
      );

      setMaintenances(data);
    } catch (err) {
      console.error('Error en fetchMaintenances:', err);
      Alert.alert('Error', 'No se pudieron cargar los mantenimientos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaintenances();
  }, []);

  const handleAddMaintenance = async (data: {
    date: string;
    device_id: string;
    responsible_id: string;
  }) => {
    try {
      const res = await fetch(`${MAINTENANCE_URL}/maintenance/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json._id) {
        console.error('Error del backend:', json);
        throw new Error(json?.error || 'Error desconocido');
      }

      await fetchMaintenances();
      setShowAddModal(false);
      Alert.alert('Éxito', 'Mantenimiento creado correctamente');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'No se pudo guardar el mantenimiento');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      {/* Header mejorado */}
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: Platform.OS === 'ios' ? 60 : Platform.OS === 'android' ? 40 : 20,
          paddingBottom: 16,
          backgroundColor: '#ffffff',
          borderBottomWidth: 1,
          borderBottomColor: '#e2e8f0',
        }}
      >
        <View style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <Text style={{ 
            fontSize: 28, 
            fontWeight: 'bold', 
            color: '#1a1a1a' 
          }}>
            Mantenimiento
          </Text>
          
          <TouchableOpacity
            style={{ 
              flexDirection: 'row', 
              alignItems: 'center',
              paddingHorizontal: 12,
              paddingVertical: 8,
              backgroundColor: '#f1f5f9',
              borderRadius: 8,
              minHeight: 44,
            }}
            onPress={() => setShowMonthModal(true)}
            activeOpacity={0.7}
            accessible={true}
            accessibilityLabel="Seleccionar mes"
            accessibilityRole="button"
          >
            <Ionicons name="calendar-outline" size={18} color="#1a365d" />
            <Text style={{ 
              marginLeft: 6, 
              color: '#1a365d',
              fontWeight: '500',
              fontSize: 14,
            }}>
              {format(currentMonth, 'MMMM yyyy', { locale: es })}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Calendario */}
      <CalendarScroller
        selectedDate={selectedDate}
        currentMonth={currentMonth}
        onSelectDate={setSelectedDate}
        maintenanceDates={maintenanceDates}
      />

      {/* Lista de mantenimientos */}
      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ 
          padding: 16,
          paddingBottom: 100,
        }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 40,
          }}>
            <Text style={{ 
              color: '#64748b',
              fontSize: 16,
            }}>
              Cargando mantenimientos...
            </Text>
          </View>
        ) : filteredMaintenances.length === 0 ? (
          <View style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: 60,
          }}>
            <Ionicons name="calendar-outline" size={64} color="#cbd5e1" />
            <Text style={{ 
              textAlign: 'center', 
              color: '#64748b',
              fontSize: 16,
              marginTop: 16,
              fontWeight: '500',
            }}>
              No hay mantenimientos este día
            </Text>
            <Text style={{ 
              textAlign: 'center', 
              color: '#94a3b8',
              fontSize: 14,
              marginTop: 4,
            }}>
              Toca el botón + para agregar uno nuevo
            </Text>
          </View>
        ) : (
          <View style={{ paddingTop: 8 }}>
            {filteredMaintenances.map((m, index) => {
              // Extraer solo la hora programada de la fecha del mantenimiento
              const scheduledTime = m.date ? new Date(m.date).toLocaleTimeString('es-ES', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: false 
              }) : "11:35";

              return (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => {
                    if (deletingId === m.id) return;
                    setSelectedMaintenanceId(m.id);
                    setEditModalVisible(true);
                  }}
                  disabled={deletingId === m.id}
                  activeOpacity={0.7}
                  accessible={true}
                  accessibilityLabel={`Editar mantenimiento ${m.title}`}
                  accessibilityRole="button"
                >
                  <Maintenance_Card
                    title={m.title}
                    responsible={m.responsible}
                    location={m.location}
                    device={m.device}
                    status={m.status}
                    isDeleting={deletingId === m.id}
                    scheduledTime={scheduledTime}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        onPress={() => setShowAddModal(true)}
        style={{
          backgroundColor: '#1a365d',
          width: 56,
          height: 56,
          borderRadius: 28,
          position: 'absolute',
          bottom: 24,
          right: 24,
          justifyContent: 'center',
          alignItems: 'center',
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        }}
        activeOpacity={0.8}
        accessible={true}
        accessibilityLabel="Agregar nuevo mantenimiento"
        accessibilityRole="button"
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Modales */}
      <MonthSelectorModal
        visible={showMonthModal}
        onClose={() => setShowMonthModal(false)}
        onSelectMonth={(date) => {
          setCurrentMonth(date);
          setShowMonthModal(false);
        }}
        currentMonth={currentMonth}
      />

      <AddMaintenanceModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddMaintenance}
      />

      <EditMaintenanceModal
        visible={editModalVisible}
        maintenanceId={selectedMaintenanceId}
        onClose={() => setEditModalVisible(false)}
        onSuccess={fetchMaintenances} deviceId={''} date={''}      />
    </View>
  );
}