//src/routes/App_Navigator.tsx
import React from 'react';
import { Platform, Text } from 'react-native';
import {
  NavigationContainer,
  LinkingOptions
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useAuth } from '../context/Auth_Context';

import Login from '../screens/Login_procces/Login';
import Login_with from '../screens/Login_procces/Login_with';
import Register from '../screens/Login_procces/Register';
import Forgot_password from '../screens/Login_procces/Forgot_password';
import ResetPassword from '../screens/Login_procces/ResetPassword';
import Home from '../screens/Main/Home';
import Sensor_Detail_DHT22 from '../components/Sensor_Details/Sensor_Detail_DHT22';
import Sensor_Detail_PIR from '../components/Sensor_Details/Sensor_Detail_PIR';
import Sensor_Detail_MQ4 from '../components/Sensor_Details/Sensor_Detail_MQ4';

// Tipado de rutas
export type RootStackParamList = {
  Login: undefined;
  Login_with: undefined;
  Register: undefined;
  Forgot_password: undefined;
  ResetPassword: { token?: string };
  Home: undefined;
  Sensor_Detail_DHT22: { deviceId: string; deviceName: string };
  Sensor_Detail_PIR: { deviceId: string; deviceName: string };
  Sensor_Detail_MQ4: { deviceId: string; deviceName: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Configuración de deep-linking SOLO para web
const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['http://localhost:8081', 'http://localhost:19006'],
  config: {
    screens: {
      ResetPassword: 'reset-password',
      Login: 'login',
      Register: 'register',
      Forgot_password: 'forgot-password',
      Home: 'home',
      Sensor_Detail_DHT22: 'sensor/dht22/:deviceId/:deviceName',
      Sensor_Detail_PIR: 'sensor/pir/:deviceId/:deviceName',
      Sensor_Detail_MQ4: 'sensor/mq4/:deviceId/:deviceName',
    },
  },
};

export default function App_Navigator() {
  const { isAuthenticated, loading } = useAuth();

  // Mientras recarga la sesión, esperamos
  if (loading) {
    return (
      <GestureHandlerRootView style={{flex:1,justifyContent:'center',alignItems:'center'}}>
        <Text>Cargando sesión…</Text>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer
        linking={Platform.OS === 'web' ? linking : undefined}
        fallback={<Text>Cargando navegación…</Text>}
      >
        <Stack.Navigator
          initialRouteName={isAuthenticated ? 'Home' : 'Login'}
          screenOptions={{ headerShown: false }}
        >
          {/* PANTALLAS PÚBLICAS - Siempre disponibles */}
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Login_with" component={Login_with} />
          <Stack.Screen name="Register" component={Register} />
          <Stack.Screen name="Forgot_password" component={Forgot_password} />
          <Stack.Screen name="ResetPassword" component={ResetPassword} />
          
          {/* PANTALLAS PRIVADAS - Solo si está autenticado */}
          {isAuthenticated && (
            <>
              <Stack.Screen name="Home" component={Home} />
              <Stack.Screen
                name="Sensor_Detail_DHT22"
                component={Sensor_Detail_DHT22}
              />
              <Stack.Screen
                name="Sensor_Detail_PIR"
                component={Sensor_Detail_PIR}
              />
              <Stack.Screen
                name="Sensor_Detail_MQ4"
                component={Sensor_Detail_MQ4}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}