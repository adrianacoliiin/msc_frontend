import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';

// Componentes
import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Button from '../../components/botones/Rounded_Button';
import Back_Row_Title from '../../components/nav/Back_Row_Title';
import Web_input from '../../components/botones/Web_input';
import Web_Button from '../../components/botones/Web_button';
import Google_Button from '../../components/botones/Google_button';


import { API_URL } from '@env';
import * as SecureStore from 'expo-secure-store';


type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login_with'>;
};

export default function Login_with({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { width } = useWindowDimensions();
  const isWeb = width > 800;

  //Funcion de login

  const handle_Login = async () =>{

    if(!email || !password){
      alert('Ingresa email y contraseña')
      return;
    }
    try{


      const response = await fetch(`${API_URL}/auth/login`,{

        method:'POST',
        headers:{
          'Content-Type':'application/json'
        },

        body: JSON.stringify({
          email,password
        })
      })


      const data = await response.json();
      

      if(response.ok) {
        console.log('Login exitoso', data);

        const token = data.token;

        if(isWeb){
          localStorage.setItem('userToken', token);
        }else{
          await SecureStore.setItemAsync('userToken', token)
        }

        navigation.navigate('Home');

      }else{

        console.error('Error al iniciar sesion', data);
        alert(data.message || "Hubo un error");
      }
    
    
    }catch(error){

      console.error('Hubo un error con el server', error);
      alert('Error con el servidor')

    }
  }

  if (isWeb) {
    return (
      <View style={webStyles.container}>


        <View style={webStyles.leftPanel}>


          <Text style={webStyles.welcomeTitle}>¡Hola, bienvenido!</Text>
          <Text style={webStyles.subtitle}>¿No tienes una cuenta?</Text>


            <Web_Button
              title="Registarte"
              onPress={() => navigation.navigate('Register')}
              style={{backgroundColor:"#203D7F", width:150, borderColor:'#ffffff', borderWidth:3, borderRadius:14}}
            />


        </View>

        {/* Lado derecho */}
        <View style={webStyles.rightPanel}>
          <Text style={webStyles.loginTitle}>Welcome back!</Text>
          <Text style={webStyles.loginSubtitle}>
            Introduzca sus credenciales para acceder a su cuenta.
          </Text>

          <Text style={webStyles.label}>Email</Text>
          <Web_input
            placeholder="Ingresa email:"
            value={email}
            onChangeText={setEmail}
          />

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

          <View style={webStyles.checkboxRow}>
            <Ionicons name="square-outline" size={16} color="black" />
            <Text style={{ marginLeft: 4, fontSize: 12 }}>Recuérdame</Text>
          </View>

          <Web_Button
            title="Iniciar sesión"
            onPress={handle_Login}
          />

          <Google_Button onPress={() => console.log('Sign in with Google')} />
        </View>
      </View>
    );
  }

  // Estructura móvil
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
      <View style={mobileStyles.space_between_buttons} />
      <Rounded_Button
        title="Aceptar"
        filled
        onPress={handle_Login}
      />
      <TouchableOpacity onPress={() => navigation.navigate('Forgot_password')}>
        <Text style={mobileStyles.forgot}>¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>
      <Image
        source={require('../../../assets/images/dotor.jpeg')}
        style={mobileStyles.image}
        resizeMode="contain"
      />
    </View>
  );
}

// Web styles
const webStyles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  leftPanel: {
    flex: 1,
    backgroundColor: '#203D7F',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 100,
    borderBottomRightRadius: 100,
  },
  welcomeTitle: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
  },
  registerButton: {
    borderWidth: 2,
    borderColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  registerText: {
    color: '#fff',
    fontSize: 16,
  },
  rightPanel: {
    flex: 1,
    padding: 50,
    justifyContent: 'center',
  },
  loginTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#000',
  },
  loginSubtitle: {
    fontSize: 14,
    color: '#444',
    marginBottom: 30,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 12,
  },
  passwordRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  forgot: {
    fontSize: 12,
    color: '#1E3A8A',
    textDecorationLine: 'underline',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
});

// Mobile styles
const mobileStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 80,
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
  space_between_buttons: {
    marginTop: 20,
  },
});
