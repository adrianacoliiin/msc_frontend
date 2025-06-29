import { View, Text, StyleSheet } from 'react-native';
import { useState } from 'react';
import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Button from '../../components/botones/Rounded_Button';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';


//components
import Back_Row_Title from '../../components/nav/Back_Row_Title';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Register'>;
};

export default function Register({ navigation }: Props) {
  const [email, setEmail] = useState<string>('');
  const [full_name, setFullName] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  return (
    <View style={styles.container}>
      <Back_Row_Title title='Crear una Cuenta' aling='right'/>

      <View style={styles.space_between}></View>

      <Rounded_Input
        placeholder="Email:"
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
        placeholder="Contraseña :"
        value={password}
        onChangeText={setPassword}
        isPassword
        iconLeft={<Ionicons name="lock-closed" size={20} color="#757575" />}
      />
      <Rounded_Input
        placeholder="Confirmar Contraseña :"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        isPassword
        iconLeft={<Ionicons name="lock-closed" size={20} color="#757575" />}
      />

      <Rounded_Button
        extraStyle={{marginTop:40}}
        title="Crear cuenta"
        filled
        onPress={() => navigation.navigate('Login_with')}

      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 80,
    paddingHorizontal: 20,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 24,
  },

  space_between:{
    marginTop:20,
  }
});
