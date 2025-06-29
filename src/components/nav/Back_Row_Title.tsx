import { TouchableOpacity, Text, Animated, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

interface Props {
    title:string;
    aling?: 'left' | 'center' | 'right';
}

export default function Back_Row_Title({ title, aling = 'right' }: Props) {

    const navigation = useNavigation();

    return(
        
        <View style={styles.container}>

            <TouchableOpacity style={styles.row} onPress={()=> navigation.goBack()}>

                <Ionicons name="arrow-back" size={28} color="#203D7F"/>

            </TouchableOpacity>

            <View style={styles.title_container}>

                <Text style={styles.title}>{title}</Text>

            </View>

        </View>

          
    );
}

const styles = StyleSheet.create({

    container:{
        width:'auto',
        marginBottom: 20,
        paddingHorizontal: 10,
        flexDirection: 'row',
        alignItems:'stretch',
        justifyContent: 'flex-start'
    },
    row:{
        marginTop:10,
        marginRight: 16,
    },

    title_container:{
        flex:1,
        alignItems: 'flex-end',
    },

    title:{
        maxWidth:150,
        textAlign:'right',
        fontSize:36,
        color:'#000000',
        fontWeight:'bold',
    },

});

