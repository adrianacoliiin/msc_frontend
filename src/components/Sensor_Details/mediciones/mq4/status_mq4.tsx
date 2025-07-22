import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

interface StatusMQ4Props {
  value: number;
}

export default function StatusMQ4({ value }: StatusMQ4Props) {
  const isSafe = value <= 350;
  const statusText = isSafe ? 'Nivel seguro' : '¡Peligro! Nivel alto de gas';
  const color = isSafe ? '#38a169' : '#e53e3e'; // verde / rojo
  const iconName = isSafe ? 'check-circle' : 'exclamation-triangle';

  return (
    <View style={[styles.card, { borderLeftColor: color }]}>
      <View style={styles.row}>
        <FontAwesome name={iconName} size={24} color={color} style={{ marginRight: 10 }} />
        <Text style={[styles.text, { color }]}>{statusText}</Text>
      </View>
      <Text style={styles.value}>Última lectura: {value} ppm</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    borderLeftWidth: 6,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
    marginBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
  value: {
    fontSize: 14,
    color: '#4a5568',
  },
});
