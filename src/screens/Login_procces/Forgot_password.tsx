// src/screens/Login_procces/Forgot_password.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';

import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Button from '../../components/botones/Rounded_Button';
import Back_Row_Title from '../../components/nav/Back_Row_Title';
import { API_URL } from '@env';

type Props = {
  navigation: NativeStackNavigationProp<
    RootStackParamList,
    'Forgot_password'
  >;
};

export default function Forgot_password({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { width } = useWindowDimensions();
  const isWeb = width > 800;

  const validateEmail = (e: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

  const handleForgot = async () => {
    setError('');
    if (!email.trim()) {
      setError('Ingresa tu correo');
      return;
    }
    if (!validateEmail(email)) {
      setError('Correo inválido');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        Toast.show({
          type: 'success',
          text1: 'Éxito',
          text2: data.message,
          position: 'top',
          visibilityTime: 3000,
        });
        navigation.navigate('Login_with');
      } else {
        setError(data.message || 'Error al solicitar restablecer');
      }
    } catch (err) {
      console.error(err);
      setError('No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  // --- WEB UI ---
  if (isWeb) {
    return (
      <View style={styles.webContainer}>
        <View style={styles.webPanel}>
          <Text style={styles.webTitle}>Recuperar contraseña</Text>
          <Text style={styles.webSubtitle}>
            Introduce el email asociado a tu cuenta
          </Text>
          <Rounded_Input
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Rounded_Button
            title={loading ? 'Enviando…' : 'Confirmar'}
            filled
            onPress={handleForgot}
            disabled={loading}
          />
        </View>
      </View>
    );
  }

  // --- MOBILE UI ---
  return (
    <View style={styles.container}>
      <Back_Row_Title title="¿Olvidaste tu contraseña?" />
      <Rounded_Input
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Rounded_Button
        title={loading ? 'Enviando…' : 'Aceptar'}
        filled
        onPress={handleForgot}
        disabled={loading}
      />
      {loading && (
        <ActivityIndicator
          size="large"
          color="#1a365d"
          style={{ marginTop: 20 }}
        />
      )}
      <TouchableOpacity onPress={() => navigation.navigate('Login_with')}>
        <Text style={styles.backToLogin}>← Volver al inicio</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  webContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  webPanel: { width: '30%', minWidth: 300, padding: 20 },
  webTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  webSubtitle: { marginBottom: 20, color: '#555' },
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 80,
    backgroundColor: '#fff',
  },
  error: { color: 'red', marginVertical: 8 },
  backToLogin: {
    color: '#3B82F6',
    marginTop: 30,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});
