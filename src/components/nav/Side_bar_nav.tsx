// src/components/nav/Sidebar_Nav.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { useAuth } from '../../context/Auth_Context';
import * as SecureStore from 'expo-secure-store'

interface Props {
  selectedIndex: number;
  onSelect: (index: number) => void;
}

export default function Sidebar_Nav({ selectedIndex, onSelect }: Props) {

  const navigation = useNavigation<any>();

  const menuItems = [
    { label: 'Monitoreo', icon: 'cube-outline' },
    { label: 'Reportes', icon: 'bar-chart-outline' },
    { label: 'Dispositivos', icon: 'hardware-chip-outline' },
    { label: 'Mantenimiento', icon: 'settings-outline' },
    { label:'Perfil', icon:'person-outline' }

  ];

  const { logout }= useAuth();

  const handle_Logout = async () =>{

    if (Platform.OS == 'web') {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userInfo');
    }else{
      await SecureStore.deleteItemAsync('userToken');
      await SecureStore.deleteItemAsync('userInfo')

    }

    logout();

    navigation.reset({
      index:0,
      routes: [{name:'Login'}]
    })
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
          style={[
            styles.item,
            selectedIndex === index && styles.selectedItem
          ]}
          onPress={() => onSelect(index)}
        >
          <Ionicons name={item.icon as any} size={24} color="#fff" />
          <Text style={styles.label}>{item.label}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity style={styles.logout}
        onPress={handle_Logout}
      >
        <Ionicons name="log-out-outline" size={24} color="#fff" />
        <Text style={styles.label}>Log out</Text>
      </TouchableOpacity>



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
    margin:5,
  },
  selectedItem: {
    backgroundColor: '#00000080',
  },
  label: {
    color: '#fff',
    marginLeft: 10,
    fontSize: 16,
  },
  logo:{
    width: 200,
    height: 90,
    borderRadius:25,

  },
  img_container:{
    alignItems:'center',
    marginTop:20,
    marginBottom:40,
    overflow: 'hidden',
    backgroundColor:'#ffffff',
    borderRadius:25,
    padding:0,
  },
  logout:{
    marginTop:'auto',
    marginBottom:40,
    flexDirection:'row',
    marginLeft:10,
    paddingLeft:10
  
  }
});
