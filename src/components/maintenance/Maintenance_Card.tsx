// src/components/maintenance/Maintenance_Card.tsx
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

interface Props {
  title: string;
  responsible: string;
  location: string;
  device: string;
  status: 'pending' | 'completed' | 'cancelled';
  isDeleting?: boolean; // 👈 nueva prop opcional
}


export default function Maintenance_Card({
  title,
  responsible,
  location,
  device,
  status,
  isDeleting
}: Props) {
  return (
    <View style={[styles.card, { opacity: isDeleting ? 0.5 : 1 }]}>

      <View style={styles.row}>
        <Text style={styles.title}>{title}</Text>
        <Text
  style={[
    styles.status,
    {
      color:
        status === 'completed'
          ? 'green'
          : status === 'cancelled'
          ? 'red'
          : '#e67e22',
    },
  ]}
>
  {status === 'completed'
    ? 'Completado'
    : status === 'cancelled'
    ? 'Cancelado'
    : 'Pendiente'}
</Text>

      </View>
      <Text style={styles.text}>A cargo: {responsible}</Text>
      <Text style={styles.subtext}>{location} • {device}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    ...Platform.select({
      web: {
        borderWidth: 1,
        borderColor: '#dee2e6',
      },
    }),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    fontWeight: '600',
    fontSize: 16,
  },
  status: {
    fontWeight: 'bold',
  },
  text: {
    color: '#333',
    marginTop: 4,
  },
  subtext: {
    color: '#555',
  },
});
