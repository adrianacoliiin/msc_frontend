import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Login from '../screens/Login_procces/Login';
import Register from '../screens/Login_procces/Register';
import Login_with from '../screens/Login_procces/Login_with';
import Forgot_password from '../screens/Login_procces/Forgot_password';
import ResetPassword from '../screens/Login_procces/ResetPassword';
import Home from '../screens/Main/Home';
import Sensor_Detail_DHT22 from '../components/Sensor_Details/Sensor_Detail_DHT22';
import Sensor_Detail_MQ4 from '../components/Sensor_Details/Sensor_Detail_MQ4';
import Sensor_Detail_PIR from '../components/Sensor_Details/Sensor_Detail_PIR';

// Tipado explícito de las rutas y sus parámetros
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

export default function App_Navigator() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator id={undefined} initialRouteName="Login" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Login_with" component={Login_with} />
          <Stack.Screen name="Register" component={Register} />
          <Stack.Screen name="Forgot_password" component={Forgot_password} />
          <Stack.Screen name="ResetPassword" component={ResetPassword} />
          <Stack.Screen name="Home" component={Home} />

          {/* Detalles de sensores */}
          <Stack.Screen name="Sensor_Detail_DHT22" component={Sensor_Detail_DHT22} />
          <Stack.Screen name="Sensor_Detail_PIR" component={Sensor_Detail_PIR} />
          <Stack.Screen name="Sensor_Detail_MQ4" component={Sensor_Detail_MQ4} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
