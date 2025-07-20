// maintenance.tsx
import React, { useEffect, useState } from 'react';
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
import { format, isSameDay } from 'date-fns';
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

  const filteredMaintenances = maintenances.filter((m) =>
    isSameLocalDay(m.date, selectedDate)
  );

  const maintenanceDates = maintenances.map((m) => {
    const date = new Date(m.date);
    return new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
  });

  const fetchMaintenances = async () => {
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
            title: 'Mantenimiento programado',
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
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'No se pudo guardar el mantenimiento');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      <View
        style={{
          padding: 16,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1a365d' }}>
          Mantenimiento
        </Text>
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center' }}
          onPress={() => setShowMonthModal(true)}
        >
          <Ionicons name="calendar-outline" size={18} color="#1a365d" />
          <Text style={{ marginLeft: 4, color: '#1a365d' }}>
            {format(currentMonth, 'MMMM yyyy')}
          </Text>
        </TouchableOpacity>
      </View>

      <CalendarScroller
        selectedDate={selectedDate}
        currentMonth={currentMonth}
        onSelectDate={setSelectedDate}
        maintenanceDates={maintenanceDates}
      />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {filteredMaintenances.length === 0 ? (
          <Text style={{ textAlign: 'center', color: '#6c757d' }}>
            No hay mantenimientos este día.
          </Text>
        ) : (
          filteredMaintenances.map((m) => (
            <TouchableOpacity
              key={m.id}
              onPress={() => {
                if (deletingId === m.id) return;
                setSelectedMaintenanceId(m.id);
                setEditModalVisible(true);
              }}
              disabled={deletingId === m.id}
            >

              <Maintenance_Card
                title={m.title}
                responsible={m.responsible}
                location={m.location}
                device={m.device}
                status={m.status}
                isDeleting={deletingId === m.id} // 👈 aquí pasas la prop
              />

            </TouchableOpacity>
          ))
        )}
      </ScrollView>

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
          elevation: 5,
        }}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      <MonthSelectorModal
        visible={showMonthModal}
        onClose={() => setShowMonthModal(false)}
        onSelectMonth={(date) => setCurrentMonth(date)}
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
        onSuccess={fetchMaintenances}
        setDeletingId={setDeletingId}
      />
    </View>
  );
}
