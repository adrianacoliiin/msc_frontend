import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Button from '../../components/botones/Rounded_Button';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';


//icons
import { Ionicons } from '@expo/vector-icons';

//components
import Back_Row_Title from '../../components/nav/Back_Row_Title';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login_with'>;
};

export default function Login_with({ navigation }: Props) {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  return (
    <View style={styles.container}>

      <Back_Row_Title title='Iniciar sesión!'></Back_Row_Title>

      <View style={styles.space_between_buttons}></View>
      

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

      <View style={styles.space_between_buttons}>

      </View>

      <Rounded_Button
        title="Aceptar"
        filled
        onPress={() => navigation.navigate('Monitoring')}
        
      />

      <TouchableOpacity onPress={() => console.log('Forgot password')}>
        <Text style={styles.forgot} onPress={() => navigation.navigate('Forgot_password')} >¿Olvidaste tu contraseña?</Text>
      </TouchableOpacity>


      <Image
        source={require('../../../assets/images/dotor.jpeg')}
        style={styles.image}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 80,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E3A8A',
    marginBottom: 24,
    textShadowColor: '#ccc',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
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

  space_between_buttons:{
    marginTop:20
  }
});
