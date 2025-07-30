import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

interface StatusMQ4Props {
  value: number;
}

export default function StatusMQ4({ value }: StatusMQ4Props) {
  let statusText = 'Nivel seguro';
  let iconName: 'check-circle' | 'exclamation-circle' | 'exclamation-triangle' = 'check-circle';
  let textColor = '#38a169';     // verde
  let bgColor = '#e6f4ea';        // verde claro

  if (value > 700) {
    statusText = '¡Peligro! Nivel alto de gas';
    iconName = 'exclamation-triangle';
    textColor = '#e63946';       // rojo
    bgColor = '#fde8e8';         // rojo claro
  } else if (value > 350) {
    statusText = 'Precaución: Nivel medio';
    iconName = 'exclamation-circle';
    textColor = '#f4a261';       // naranja
    bgColor = '#fff4e6';         // naranja claro
  }

  return (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      <View style={styles.circle}>
        <FontAwesome name={iconName} size={26} color={textColor} />
        <Text style={[styles.statusText, { color: textColor }]}>{statusText}</Text>
        <Text style={styles.subtext}>Última lectura: {value} ppm</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
    marginBottom: 20,
    paddingTop:50,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtext: {
    fontSize: 14,
    color: '#4a5568',
    textAlign: 'center',
    marginBottom:50,
  },
});
