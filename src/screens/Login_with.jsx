import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import Rounded_Input from '../components/botones/Rounded_Input';
import Rounded_Button from '../components/botones/Rounded_Button';
import { useState } from 'react';

export default function Login_with({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenido de vuelta</Text>

      <Rounded_Input
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />
      <Rounded_Input
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        isPassword
      />

      <Rounded_Button
        title="Aceptar"
        filled
        onPress={() => console.log('Login')}
      />

      <TouchableOpacity onPress={() => console.log('Forgot password')}>
        <Text style={styles.forgot}>Olvidaste tu contraseña?</Text>
      </TouchableOpacity>

      {/* Imagen de doctor, colócala aquí */}
      <Image
        source={require('../../assets/images/dotor.jpeg')} // 🔁 cámbiala por tu imagen
        style={styles.image}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 80,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 24,
    textShadowColor: '#ccc',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  forgot: {
    color: '#3B82F6',
    marginTop: 8,
    textDecorationLine: 'underline',
  },
  image: {
    width: 250,
    height: 250,
    marginTop: 30,
  },
});
