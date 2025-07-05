import { View, TextInput, StyleSheet, TouchableOpacity, TextInputProps, ViewStyle } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';


//Esto es lo que va a recibir el input para que se pueda modificar


interface Props {
    value: string;
    onChangeText: (text: string) =>void;
    placeholder: string;
    isPassword?: boolean;
    style?: ViewStyle;
    iconLeft?:React.ReactNode;

}



export default function Web_input({

    value,
    onChangeText,
    placeholder,
    isPassword = false,
    style= {},
    iconLeft,
}:Props ){

    const [secure, setSecure] = useState<boolean>(isPassword);

    return(

        <View style= {[styles.input_container, style]}>
            {iconLeft && <View style={{ marginRight: 8 }}>{iconLeft}</View>}

            <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            secureTextEntry={secure}
            style={styles.text_input}
            placeholderTextColor="#D9D9D9"
            
            />
                 
            {isPassword && (
                <TouchableOpacity onPress={() => setSecure(!secure)} style={styles.icon}>
                    <Ionicons
                        name={secure ? 'eye-outline' : 'eye-off-outline'}
                        size={22}
                        color="#4B5563"
                      />
                </TouchableOpacity>
                  )}
                </View>
    );
}


const styles = StyleSheet.create({

    input_container:{
        flexDirection:"row",
        borderColor: '#ccc',
        borderWidth: 1,
        borderRadius: 8,
        marginBottom: 6,
    },

    text_input:{ 
        fontSize: 15,
        color:'#000000',
        fontStyle: "normal",
        padding: 12,
        width:"93%",
    

    },
      icon: {
        alignSelf:"center",
        marginLeft: 10,
    },


})