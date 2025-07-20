import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';
import Toast from 'react-native-toast-message';

import Web_input from '../../components/botones/Web_input';
import Web_Button from '../../components/botones/Web_button';
import Google_Button from '../../components/botones/Google_button';
import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Button from '../../components/botones/Rounded_Button';
import Back_Row_Title from '../../components/nav/Back_Row_Title';

import { API_URL } from '@env';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Register'>;
};

export default function Register({ navigation }: Props) {
  const [name, setName] = useState('');
  const [last_name, set_last_name] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { width } = useWindowDimensions();
  const isWeb = width > 800;

  const handle_Register = async () => {
    setError('');

    if (!name ||!last_name || !email || !password || !confirmPassword) {
      setError('Todos los campos son obligatorios');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Correo electrónico inválido');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    const passwordStrongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    if (!passwordStrongRegex.test(password)) {
      setError('La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          name: name || null,
          last_name: last_name || null,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        console.log('Registro exitoso', data);
          Toast.show({
          type: 'success',
          text1: 'Registro exitoso',
          text2: 'Bienvenido a Medica Sur del Carmen ✨',
          position: 'top',
          visibilityTime: 3000, // opcional
        });
        navigation.navigate('Login_with');
      } else {
        setError(data.error || data.message || 'Error desconocido. Intenta más tarde.');
      }
    } catch (error) {
      console.error('Error de server:', error);
      setError('No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  // Web UI
  if (isWeb) {
    return (
      <View style={webStyles.container}>
        <View style={webStyles.leftPanel}>
          <Text style={webStyles.title}>Empiece ahora!</Text>

          <View style={webStyles.name_row}>
            <View style={webStyles.name_half}>
              <Text style={webStyles.label}>Nombre</Text>
              <Web_input
                placeholder="Ingresar nombre"
                value={name}
                onChangeText={setName}
              />
            </View>

            <View style={webStyles.name_half}>
              <Text style={webStyles.label}>Apellidos</Text>
              <Web_input
                placeholder="Ingresar apellidos"
                value={last_name}
                onChangeText={set_last_name}
              />
            </View>
          </View>



          <Text style={webStyles.label}>Email</Text>
          <Web_input
            placeholder="Ingresar email"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={webStyles.label}>Contraseña</Text>
          <Web_input
            placeholder="Ingresar contraseña"
            value={password}
            onChangeText={setPassword}
            isPassword
          />

          <Text style={webStyles.label}>Confirmar contraseña</Text>
          <Web_input
            placeholder="Confirmar contraseña"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            isPassword
          />

          {error ? <Text style={{ color: 'red', marginTop: 12 }}>{error}</Text> : null}

          <View style={{ marginTop: 30 }} />

          <Web_Button
            title={loading ? 'Cargando...' : 'Registrarse'}
            onPress={handle_Register}
            disabled={loading}
          />

          <Google_Button onPress={() => console.log('Sign in with Google')} />
        </View>

        <View style={webStyles.rightPanel}>
          <Text style={webStyles.welcomeTitle}>¡Bienvenido de nuevo!</Text>
          <Text style={webStyles.subtitle}>¿Ya tienes una cuenta?</Text>
          <Web_Button
            title="Iniciar Sesión"
            onPress={() => navigation.navigate('Login_with')}
            style={{
              backgroundColor: '#1a365d',
              width: 150,
              borderColor: '#ffffff',
              borderWidth: 3,
              borderRadius: 14,
            }}
          />
        </View>
      </View>
    );
  }

  // Mobile UI
  return (
    <View style={mobileStyles.container}>
      <Back_Row_Title title="Crear una Cuenta" aling="right" />

      <View style={mobileStyles.space_between} />
      <Rounded_Input
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        iconLeft={<Ionicons name="mail" size={20} color="#757575" />}
      />
      <Rounded_Input
        placeholder="Nombre "
        value={name}
        onChangeText={setName}
        iconLeft={<Ionicons name="person" size={20} color="#757575" />}
      />
            <Rounded_Input
        placeholder="Apellidos"
        value={last_name}
        onChangeText={set_last_name}
        iconLeft={<Ionicons name="person" size={20} color="#757575" />}
      />
      <Rounded_Input
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        isPassword
        iconLeft={<Ionicons name="lock-closed" size={20} color="#757575" />}
      />
      <Rounded_Input
        placeholder="Confirmar Contraseña"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        isPassword
        iconLeft={<Ionicons name="lock-closed" size={20} color="#757575" />}
      />

      {error ? <Text style={{ color: 'red', marginTop: 12 }}>{error}</Text> : null}

      <Rounded_Button
        extraStyle={{ marginTop: 30 }}
        title={loading ? 'Cargando...' : 'Crear cuenta'}
        filled
        onPress={handle_Register}
        disabled={loading}
      />

      {loading && <ActivityIndicator size="large" color="#1a365d" style={{ marginTop: 20 }} />}
    </View>
  );
}

// --- Web Styles ---
const webStyles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  name_row: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  gap: 20, // si usas React Native Web >= 0.72
},

name_half: {
  width: '48%', // o '50%' si no usas gap
},

  leftPanel: {
    flex: 1,
    padding: 50,
    justifyContent: 'center',
  },
  rightPanel: {
    flex: 1,
    backgroundColor: '#1a365d',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 100,
    borderBottomLeftRadius: 100,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 12,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
  },
});

// --- Mobile Styles ---
const mobileStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  space_between: {
    marginTop: 20,
  },
});
