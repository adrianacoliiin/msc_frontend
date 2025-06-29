import { View, Image, StyleSheet } from 'react-native';
import Rounded_Button from '../../components/botones/Rounded_Button';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

export default function Login({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../../assets/images/Logo.jpeg')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Rounded_Button
        title="Iniciar Sesión"
        filled
        onPress={() => navigation.navigate('Login_with')}
      />
      <Rounded_Button
        title="Registrarse"
        onPress={() => navigation.navigate('Register')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
  },
  logo: {
    width: 250,
    height: 100,
    marginBottom: 40,
  },
});
