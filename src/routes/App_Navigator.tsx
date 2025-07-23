import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import Login from '../screens/Login_procces/Login';
import Register from '../screens/Login_procces/Register';
import Login_with from '../screens/Login_procces/Login_with';
import Forgot_password from '../screens/Login_procces/Forgot_password';
import Home from '../screens/Main/Home';

// Tipado explícito de las rutas y sus parámetros
export type RootStackParamList = {
  Login: undefined;
  Login_with: undefined;
  Register: undefined;
  Forgot_password: undefined;
  Home: undefined;
};

// 💡 Aquí aseguramos el tipo correcto para Stack
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App_Navigator() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator 
          id={undefined}
          initialRouteName="Login" 
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Login_with" component={Login_with} />
          <Stack.Screen name="Register" component={Register} />
          <Stack.Screen name="Forgot_password" component={Forgot_password} />
          <Stack.Screen name="Home" component={Home} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}