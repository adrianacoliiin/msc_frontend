import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';

// Components
import Web_input from '../../components/botones/Web_input';
import Web_Button from '../../components/botones/Web_button';
import Google_Button from '../../components/botones/Google_button';
import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Button from '../../components/botones/Rounded_Button';
import Back_Row_Title from '../../components/nav/Back_Row_Title';

//ruta del env
import { API_URL } from '@env';


type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Register'>;
};

export default function Register({ navigation }: Props) {
  const [full_name, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { width } = useWindowDimensions();
  const isWeb = width > 800;


  

  //Fucion de registro


  const handle_Register = async () =>{

    if(!email || !password){
      alert('ingresa email y contraseña')
      return;
    }

    try{

      const response = await fetch(`${API_URL}/auth/register`,{
        method:'POST',
        headers: {
          'Content-Type':'application/json'
        },
        body: JSON.stringify({
          email,password,
          full_name: full_name || null //cuando este en el back ya jala
        })
      });

      const data = await response.json();

      if(response.ok) {
        console.log('Registro exitoso', data);
        alert('Registro exitoso');
        navigation.navigate('Login_with');
      }else{
        console.error('Erroe en el registro', data);
        alert(data.message || "Ocurrio un error");
      }
      }catch(error){
        console.error('Error de server:', error);
        alert('No se puede conectar con el servidor')
      }
    }


  // Acomodo en WEB 0____________________________________________________________0
  if (isWeb) {
    return (
      <View style={webStyles.container}>
        {/* Right Panel (Formulario) */}
        <View style={webStyles.leftPanel}>
          <Text style={webStyles.title}>Empiece ahora!</Text>

          <Text style={webStyles.label}>Nombre</Text>
          <Web_input
            placeholder="Ingresar nombre"
            value={full_name}
            onChangeText={setFullName}

          />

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

          <View style={{marginTop:40}}></View>


          <Web_Button
            title="Registrarse"
            onPress={handle_Register}

          />

          <Google_Button onPress={() => console.log('Sign in with Google')} />
        </View>


        <View style={webStyles.rightPanel}>
          <Text style={webStyles.welcomeTitle}>¡Bienvenido de nuevo!</Text>
          <Text style={webStyles.subtitle}>¿Ya tienes una cuenta?</Text>


          <Web_Button
            title="Iniciar Sesion"
            onPress={() => navigation.navigate('Login_with')}
            style={{backgroundColor:"#203D7F", width:150, borderColor:'#ffffff', borderWidth:3, borderRadius:14}}

          />




        </View>



      </View>
    );
  }


  // Acomodo en Movil 0____________________________________________________________0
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
        placeholder="Nombre completo"
        value={full_name}
        onChangeText={setFullName}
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
      <Rounded_Button
        extraStyle={{ marginTop: 40 }}
        title="Crear cuenta"
        filled
        onPress={handle_Register}
      />
    </View>
  );
}

// Styles for Web 0_0_________________________________________________________________________
const webStyles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  leftPanel: {
    flex: 1,
    padding: 50,
    justifyContent: 'center',
  },
  rightPanel: {
    flex: 1,
    backgroundColor: '#203D7F',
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
  forgot: {
    alignSelf: 'flex-end',
    marginBottom: 20,
    fontSize: 12,
    color: '#1E3A8A',
    textDecorationLine: 'underline',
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
  loginButton: {
    borderWidth: 2,
    borderColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderRadius: 12,
  },
  loginText: {
    color: '#fff',
    fontSize: 16,
  },
});

// Styles for Mobile 0-0__________________________________________________________________________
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
