import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import Rounded_Input from '../components/botones/Rounded_Input';
import Rounded_Button from '../components/botones/Rounded_Button';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../routes/App_Navigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login_with'>;
};

export default function Login_with({ navigation }: Props) {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');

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
        <Text style={styles.forgot}>¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>

      {/* Imagen del doctor, cámbiala si es necesario */}
      <Image
        source={require('../../assets/images/dotor.jpeg')}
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
