// src/components/maintenance/Maintenance_Card.tsx
import React from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  title: string;
  responsible: string;
  location: string;
  device: string;
  status: 'pending' | 'completed' | 'cancelled';
  isDeleting?: boolean;
  scheduledTime?: string; // Hora programada del mantenimiento
}

export default function Maintenance_Card({
  title,
  responsible,
  location,
  device,
  status,
  isDeleting,
  scheduledTime = "11:35" // Valor por defecto
}: Props) {
  
  const getStatusText = () => {
    switch(status) {
      case 'completed': return 'Completado';
      case 'cancelled': return 'Cancelado';
      case 'pending': return 'Pendiente';
      default: return 'Pendiente';
    }
  };

  const getStatusColor = () => {
    switch(status) {
      case 'completed': return '#10b981';
      case 'cancelled': return '#ef4444';
      case 'pending': return '#f59e0b';
      default: return '#f59e0b';
    }
  };

  return (
    <View style={[styles.container, { opacity: isDeleting ? 0.5 : 1 }]}>
      {/* Columna de tiempo a la izquierda */}
      <View style={styles.timeColumn}>
        <Text style={styles.scheduledTime}>{scheduledTime}</Text>
      </View>

      {/* Card principal */}
      <View style={styles.card}>
        {/* Header con título y botón de opciones */}
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <TouchableOpacity style={styles.moreButton}>
            <View style={styles.dot} />
            <View style={styles.dot} />
          </TouchableOpacity>
        </View>

        {/* Información del responsable */}
        <Text style={styles.responsible}>A cargo: {responsible}</Text>

        {/* Ubicación con icono */}
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={16} color="#6b7280" />
          <Text style={styles.locationText}>{location} | {device}</Text>
        </View>

        {/* Estado con icono */}
        <View style={styles.statusRow}>
          <Ionicons name="person-outline" size={16} color="#6b7280" />
          <Text style={[styles.statusText, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
        </View>

        {/* Adjuntos */}
        <View style={styles.attachmentRow}>
          <Ionicons name="attach-outline" size={16} color="#6b7280" />
          <Text style={styles.attachmentText}>Adjuntos</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timeColumn: {
    width: 60,
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    marginRight: 16,
    paddingTop: 4,
  },
  scheduledTime: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1f2937',
    lineHeight: 22,
  },
  card: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    elevation: 3,
    ...Platform.select({
      web: {
        borderWidth: 1,
        borderColor: '#e5e7eb',
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  moreButton: {
    padding: 4,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#6b7280',
    marginVertical: 1,
  },
  responsible: {
    fontSize: 15,
    color: '#374151',
    marginBottom: 12,
    fontWeight: '500',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 8,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 14,
    marginLeft: 8,
    fontWeight: '500',
  },
  attachmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attachmentText: {
    fontSize: 14,
    color: '#6b7280',
    marginLeft: 8,
  },
});