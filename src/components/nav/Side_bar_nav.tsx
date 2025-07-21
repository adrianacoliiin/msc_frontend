import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../../context/Auth_Context';
import * as SecureStore from 'expo-secure-store';
import Modal from 'react-native-modal';

interface Props {
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export default function Sidebar_Nav({ selectedIndex, onSelect }: Props) {
  const navigation = useNavigation<any>();
  const { logout } = useAuth();
  const [isModalVisible, setIsModalVisible] = useState(false);

  const menuItems = [
    { label: 'Dashboard', icon: 'cube-outline' },
    { label: 'Monitoreo', icon: 'bar-chart-outline' },
    { label: 'Habitaciones', icon: 'hardware-chip-outline' },
    { label: 'Mantenimiento', icon: 'settings-outline' },
    { label: 'Perfil', icon: 'person-outline' },
  ];

  const handle_Logout = async () => {
    setIsModalVisible(false);

    if (Platform.OS === 'web') {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userInfo');
    } else {
      await SecureStore.deleteItemAsync('userToken');
      await SecureStore.deleteItemAsync('userInfo');
    }

    logout();

    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={styles.sidebar}>
      <View style={styles.img_container}>
        <Image
          source={require('../../../assets/images/Logo.jpeg')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {menuItems.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={[styles.item, selectedIndex === index && styles.selectedItem]}
          onPress={() => onSelect(index)}
        >
          <Ionicons name={item.icon as any} size={24} color="#fff" />
          <Text style={styles.label}>{item.label}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.logout} onPress={() => setIsModalVisible(true)}>
        <Ionicons name="log-out-outline" size={24} color="#fff" />
        <Text style={styles.label}>Log out</Text>
      </TouchableOpacity>

      <Modal
        isVisible={isModalVisible}
        onBackdropPress={() => setIsModalVisible(false)}
        backdropOpacity={0.4}
        animationIn="fadeIn"
        animationOut="fadeOut"
        useNativeDriver
      >
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>¿Cerrar sesión?</Text>
          <Text style={styles.modalSubtitle}>
            Tu sesión se cerrará y deberás volver a ingresar.
          </Text>
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setIsModalVisible(false)}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.logoutButton]}
              onPress={handle_Logout}
            >
              <Text style={styles.logoutText}>Cerrar sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    width: 260,
    backgroundColor: '#1a365d',
    paddingVertical: 20,
    paddingHorizontal: 30,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 10,
    margin: 5,
  },
  selectedItem: {
    backgroundColor: '#00000080',
  },
  label: {
    color: '#fff',
    marginLeft: 10,
    fontSize: 16,
  },
  logo: {
    width: 200,
    height: 90,
    borderRadius: 25,
  },
  img_container: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    borderRadius: 25,
    padding: 0,
  },
  logout: {
    marginTop: 'auto',
    marginBottom: 40,
    flexDirection: 'row',
    marginLeft: 10,
    paddingLeft: 10,
  },
  modalContent: {
    backgroundColor: '#fff',
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    maxWidth:400,
    alignSelf:'center'
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a365d',
    marginBottom: 10,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#444',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    justifyContent:'center'
  },
  cancelButton: {
    backgroundColor: '#e5e7eb',
    alignItems:'center'
  },
  logoutButton: {
    backgroundColor: '#1a365d',

  },
  cancelText: {
    color: '#000',
    fontWeight: '500',
    textAlign:'center',
  },
  logoutText: {
    color: '#fff',
    fontWeight: '500',
    textAlign:'center'
  },
});
