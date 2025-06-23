import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Login from '../screens/Login';
import Register from '../screens/Register';
import Login_with from '../screens/Login_with';

const Stack = createNativeStackNavigator();

export default function App_Navigator() {

    //ahorita para moverte le cambias en initial route en lo que vemos que pedo
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Login_with" component={Login_with} />
        <Stack.Screen name="Register" component={Register} />
 
      </Stack.Navigator>
    </NavigationContainer>
  );
}
