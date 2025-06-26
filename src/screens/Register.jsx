import { View, Text, StyleSheet, Image } from 'react-native';
import { useState } from 'react';
import Rounded_Input from '../components/botones/Rounded_Input';
import Rounded_Button from '../components/botones/Rounded_Button';
import { Ionicons } from '@expo/vector-icons';

export default function Register({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Crear una Cuenta</Text>

      <Rounded_Input
        placeholder="Nombre:"
        value={nombre}
        onChangeText={setNombre}
      />
      <Rounded_Input
        placeholder="Apellido:"
        value={apellido}
        onChangeText={setApellido}
      />
      <Rounded_Input
        placeholder="Correo:"
        value={correo}
        onChangeText={setCorreo}
      />
      <Rounded_Input
        placeholder="Contraseña :"
        value={password}
        onChangeText={setPassword}
        isPassword
      />
      <Rounded_Input
        placeholder="Confirmar Contraseña :"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        isPassword
      />

      <Rounded_Button
        title="Iniciar Sesión"
        filled
        onPress={() => navigation.navigate('Login_with')}
        iconRight={<Ionicons name="arrow-forward" size={20} color="white" />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 24,
  },
});
