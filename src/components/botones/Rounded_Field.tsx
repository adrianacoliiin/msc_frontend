// src/components/campos/Rounded_Field.tsx
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  GestureResponderEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  label: string;
  onPress: (event: GestureResponderEvent) => void;
  iconName: keyof typeof Ionicons.glyphMap;
  variant?: 'button' | 'select';
}

export default function Rounded_Field({
  label,
  onPress,
  iconName,
  variant = 'button',
}: Props) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <Ionicons name={iconName} size={20} color="#757575" style={styles.icon} />
      <Text style={styles.text}>{label}</Text>
      {variant === 'select' && (
        <Ionicons name="chevron-down" size={18} color="#757575" style={styles.rightIcon} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: 700,
    backgroundColor: '#f0f0f0',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
  },
  icon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 'auto',
  },
  text: {
    fontSize: 14,
    color: '#333',
  },
});
