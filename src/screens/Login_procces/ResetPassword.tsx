// src/screens/Login_procces/ResetPassword.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import Toast from 'react-native-toast-message';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';

import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Button from '../../components/botones/Rounded_Button';
import Back_Row_Title from '../../components/nav/Back_Row_Title';
import { API_URL } from '@env';
import { Ionicons } from '@expo/vector-icons';

type Props = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;

export default function ResetPassword({ navigation, route }: Props) {
  const paramToken = route.params?.token;
  const [tokenInput, setTokenInput] = useState('');
  const token = paramToken || tokenInput;

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { width } = useWindowDimensions();
  const isWeb = width > 800;

  const handleReset = async () => {
    setError('');
    if (!token) {
      setError('Necesitamos el token para cambiar la contraseña');
      return;
    }
    if (!password || !confirm) {
      setError('Completa ambos campos');
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword: password }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        Toast.show({
          type: 'success',
          text1: '¡Listo!',
          text2: data.message,
          position: 'top',
          visibilityTime: 3000,
        });
        navigation.navigate('Login_with');
      } else {
        setError(data.message || 'Error al restablecer');
      }
    } catch (err) {
      console.error(err);
      setError('No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const renderForm = () => (
    <>
      {/** Si no viene token por params, pedírselo al usuario **/}
      {!paramToken && (
        <Rounded_Input
          placeholder="Pega aquí tu token"
          value={tokenInput}
          onChangeText={setTokenInput}
        />
      )}

      <Rounded_Input
        placeholder="Nueva contraseña"
        value={password}
        onChangeText={setPassword}
        isPassword
        iconLeft={<Ionicons name="lock-closed" size={20} color="#757575" />}
      />
      <Rounded_Input
        placeholder="Confirmar contraseña"
        value={confirm}
        onChangeText={setConfirm}
        isPassword
        iconLeft={<Ionicons name="lock-closed" size={20} color="#757575" />}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <Rounded_Button
        title={loading ? 'Enviando…' : 'Confirmar'}
        filled
        onPress={handleReset}
        disabled={loading}
      />
      {loading && (
        <ActivityIndicator
          size="large"
          color="#1a365d"
          style={{ marginTop: 20 }}
        />
      )}
    </>
  );

  // --- WEB UI ---
  if (isWeb) {
    return (
      <View style={styles.webContainer}>
        <View style={styles.webPanel}>
          <Text style={styles.webTitle}>Restablecer contraseña</Text>
          {renderForm()}
        </View>
      </View>
    );
  }

  // --- MOBILE UI ---
  return (
    <View style={styles.container}>
      <Back_Row_Title title="Restablecer contraseña" />
      {renderForm()}
    </View>
  );
}

const styles = StyleSheet.create({
  webContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  webPanel: { width: '30%', minWidth: 300, padding: 20 },
  webTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 80,
    backgroundColor: '#fff',
  },
  error: { color: 'red', marginVertical: 8 },
});
