// src/components/modals/Confirm_Close_Modal.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function Confirm_Close_Modal({ visible, onCancel, onConfirm }) {
  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.modal}>
        <Text style={styles.title}>¿Cerrar sin copiar?</Text>
        <Text style={styles.text}>
          Asegúrate de haber copiado el token antes de cerrar esta ventana. Si no lo haces, no podrás vincular el dispositivo.
        </Text>

        <View style={styles.buttons}>
          <TouchableOpacity onPress={onCancel} style={styles.cancel}>
            <Text style={styles.cancelText}>Volver</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={onConfirm} style={styles.confirm}>
            <Text style={styles.confirmText}>Cerrar de todos modos</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  modal: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxWidth: 400,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#1a365d',
  },
  text: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  cancel: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  cancelText: {
    color: '#000',
    fontWeight: '500',
  },
  confirm: {
    backgroundColor: '#1a365d',
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    alignItems: 'center',
  },
  confirmText: {
    color: '#fff',
    fontWeight: '500',
  },
});
