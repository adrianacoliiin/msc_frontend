import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Login from '../screens/Login_procces/Login';
import Register from '../screens/Login_procces/Register';
import Login_with from '../screens/Login_procces/Login_with';
import Forgot_password from '../screens/Login_procces/Forgot_password';
import Monitoring from '../screens/Monitoring';

// Tipado explícito de las rutas y sus parámetros
export type RootStackParamList = {
  Login: undefined;
  Login_with: undefined;
  Register: undefined;
  Forgot_password: undefined;
  Monitoreo: undefined;
};

// 💡 Aquí aseguramos el tipo correcto para Stack
const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App_Navigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Login_with" component={Login_with} />
        <Stack.Screen name="Register" component={Register} />
        <Stack.Screen name="Forgot_password" component={Forgot_password} />
        <Stack.Screen name="Monitoring" component={Monitoring} />
        
      </Stack.Navigator>
    </NavigationContainer>
  );
}
