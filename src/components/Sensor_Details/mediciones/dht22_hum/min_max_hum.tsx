import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface MinMaxHumidityProps {
  min: number;
  max: number;
}

export default function MinMaxHumidity({ min, max }: MinMaxHumidityProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>
        Registro Histórico de Humedad
      </Text>
      <Ionicons name="water" size={30} color="#1a365d" style={styles.icon}/> 
      <View style={styles.row}>
        <View style={styles.column}>
          <Text style={[styles.label, { color: '#007BFF' }]}>Mínima</Text>
          <Text style={styles.value}>{min.toFixed(1)} %</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.column}>
          <Text style={[styles.label, { color: '#e63946' }]}>Máxima</Text>
          <Text style={styles.value}>{max.toFixed(1)} %</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a365d',
    marginBottom: 40,
    marginTop: 30,
    textAlign:'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
    icon:{
    alignSelf:'center',
    marginBottom:20

  },
  column: {
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: 14,
    marginBottom: 10,
  },
  value: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a365d',
  },
  separator: {
    width: 1,
    height: 40,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 20,
  },
});
