import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useState } from 'react';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../routes/App_Navigator';
import { Ionicons } from '@expo/vector-icons';

//components
import Rounded_Input from '../../components/botones/Rounded_Input';
import Rounded_Button from '../../components/botones/Rounded_Button';
import Back_Row_Title from '../../components/nav/Back_Row_Title';

type Props = {

    //para que jale la navegación de stack
    navigation: NativeStackNavigationProp<RootStackParamList, 'Forgot_password'>;

};

export default function Forgot_password({navigation}:Props){

    const[email, setEmail] = useState<string>('');

    return(

        <View style={styles.container}>

            <Back_Row_Title title='Olvidaste tu contraseña?'/>

            <View style={{marginTop:20}}></View>

            <Rounded_Input
            placeholder='Ingresa tu email'
            value={email}
            onChangeText={setEmail}
             iconLeft={<Ionicons name="mail" size={20} color="#757575" />}
             />

             <Text style={styles.normal_text}>
                * Le enviaremos un mensaje para establecer o restablecer su nueva contraseña.
             </Text>


            <Rounded_Button
                extraStyle={{marginTop:40}}
                title="Aceptar"
                filled
                onPress={() => navigation.navigate('Login')}
            />

    

        </View>


    );
}

const styles = StyleSheet.create({

    container:{
        flex:1,
        backgroundColor:'#fff',
        paddingHorizontal: 20,
        paddingTop: 80,
        alignItems:'center',

    },

    normal_text:{
        fontSize:12,
        color:'#676767'
    }
})