import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';
import Toast from 'react-native-toast-message';

import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Button from '../../components/botones/Rounded_Button';
import Back_Row_Title from '../../components/nav/Back_Row_Title';
import Web_input from '../../components/botones/Web_input';
import Web_Button from '../../components/botones/Web_button';
import Google_Button from '../../components/botones/Google_button';

import { API_URL } from '@env';
import * as SecureStore from 'expo-secure-store';
import { useAuth } from '../../context/Auth_Context';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login_with'>;
};

export default function Login_with({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { width } = useWindowDimensions();
  const { login } = useAuth();
  const isWeb = width > 800;

  const handle_Login = async () => {
    setError('');

    if (!email || !password) {
      setError('Debes ingresar tu email y contraseña');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Correo electrónico inválido');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const token = data.data.token;
        const user = data.data.user;

        await login(user, token);

        if (Platform.OS === 'web') {
          localStorage.setItem('userToken', token);
          localStorage.setItem('userInfo', JSON.stringify(user));
        } else {
          await SecureStore.setItemAsync('userToken', token);
          await SecureStore.setItemAsync('userInfo', JSON.stringify(user));
        }

                  Toast.show({
                  type: 'success',
                  text1: 'Iniciaste sesion',
                  text2: 'Bienvenido a Medica Sur del Carmen ✨',
                  position: 'top',
                  visibilityTime: 3000, // opcional
                });

        navigation.navigate('Home');
      } else {
        if (response.status === 401) {
          setError('Email o contraseña incorrectos');
        } else if (response.status === 404) {
          setError('Usuario no encontrado');
        } else if (data.code === 'ACCOUNT_PENDING') {
          setError('Tu cuenta aún no ha sido aprobada por un administrador.');
        } else {
          setError(data.message || 'Error desconocido. Intenta de nuevo.');
        }
      }

    } catch (err) {
      console.error('Error con el servidor:', err);
      setError('No se pudo conectar con el servidor. Revisa tu conexión.');
    } finally {
      setLoading(false);
    }
  };

  // --- Web UI ---
  if (isWeb) {
    return (
      <View style={webStyles.container}>
        <View style={webStyles.leftPanel}>
          <Text style={webStyles.welcomeTitle}>¡Hola, bienvenido!</Text>
          <Text style={webStyles.subtitle}>¿No tienes una cuenta?</Text>
          <Web_Button
            title="Regístrate"
            onPress={() => navigation.navigate('Register')}
            style={{
              backgroundColor: '#1a365d',
              width: 150,
              borderColor: '#ffffff',
              borderWidth: 3,
              borderRadius: 14,
            }}
          />
        </View>

        <View style={webStyles.rightPanel}>
          <Text style={webStyles.loginTitle}>Welcome back!</Text>
          <Text style={webStyles.loginSubtitle}>
            Introduzca sus credenciales para acceder a su cuenta.
          </Text>

          <Text style={webStyles.label}>Email</Text>
          <Web_input placeholder="Ingresa email:" value={email} onChangeText={setEmail} />

          <View style={webStyles.passwordRow}>
            <Text style={webStyles.label}>Contraseña</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Forgot_password')}>
              <Text style={webStyles.forgot}>¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>
          </View>

          <Web_input
            placeholder="Ingresa contraseña:"
            value={password}
            onChangeText={setPassword}
            isPassword
          />

          {error ? <Text style={{ color: 'red', marginTop: 10 }}>{error}</Text> : null}

          <View style={webStyles.checkboxRow}>
            <Ionicons name="square-outline" size={16} color="black" />
            <Text style={{ marginLeft: 4, fontSize: 12 }}>Recuérdame</Text>
          </View>

          <Web_Button
            title={loading ? 'Cargando...' : 'Iniciar sesión'}
            onPress={handle_Login}
            disabled={loading}
          />
          <Google_Button onPress={() => console.log('Sign in with Google')} />
        </View>
      </View>
    );
  }

  // --- Mobile UI ---
  return (
    <View style={mobileStyles.container}>
      <Back_Row_Title title="Iniciar sesión!" />
      <View style={mobileStyles.space_between_buttons} />
      <Rounded_Input
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        iconLeft={<Ionicons name="mail" size={20} color="#757575" />}
      />
      <Rounded_Input
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        isPassword
        iconLeft={<Ionicons name="lock-closed" size={20} color="#757575" />}
      />
      {error ? <Text style={{ color: 'red', marginTop: 10 }}>{error}</Text> : null}
      <View style={mobileStyles.space_between_buttons} />
      <Rounded_Button title={loading ? 'Cargando...' : 'Aceptar'} filled onPress={handle_Login} disabled={loading} />
      <TouchableOpacity onPress={() => navigation.navigate('Forgot_password')}>
        <Text style={mobileStyles.forgot}>¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>
      {loading && <ActivityIndicator size="large" color="#1a365d" style={{ marginTop: 20 }} />}
      <Image
        source={require('../../../assets/images/dotor.jpeg')}
        style={mobileStyles.image}
        resizeMode="contain"
      />
    </View>
  );
}

// --- Web Styles ---
const webStyles = StyleSheet.create({
  container: { flex: 1, flexDirection: 'row' },
  leftPanel: {
    flex: 1,
    backgroundColor: '#1a365d',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 100,
    borderBottomRightRadius: 100,
  },
  welcomeTitle: { fontSize: 32, color: '#fff', fontWeight: 'bold', marginBottom: 10 },
  subtitle: { color: '#fff', fontSize: 16, marginBottom: 20 },
  rightPanel: { flex: 1, padding: 50, justifyContent: 'center' },
  loginTitle: { fontSize: 32, fontWeight: 'bold', marginBottom: 10, color: '#000' },
  loginSubtitle: { fontSize: 14, color: '#444', marginBottom: 30 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, marginTop: 12 },
  passwordRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  forgot: { fontSize: 12, color: '#1a365d', textDecorationLine: 'underline' },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 12 },
});

// --- Mobile Styles ---
const mobileStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 80,
  },
  forgot: { color: '#3B82F6', marginTop: 8, textDecorationLine: 'underline' },
  image: { width: 250, height: 250, marginTop: 30 },
  space_between_buttons: { marginTop: 20 },
});
