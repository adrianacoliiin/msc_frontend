import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, GestureResponderEvent, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  onPress: (event: GestureResponderEvent) => void;
  style?: ViewStyle;
}

export default function Google_Button({ onPress, style }: Props) {


  return (
    <TouchableOpacity style={[styles.button, style]} onPress={onPress}>

      <Ionicons name="logo-google" size={18} color="#000" />
      <Text style={styles.text}>Sign in with Google</Text>

    </TouchableOpacity>
  );


}

const styles = StyleSheet.create({

  
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#fff',
    borderColor: '#ccc',
    borderWidth: 1,
    paddingHorizontal: 20,
  },
  text: {
    marginLeft: 8,
    fontSize: 14,
    color: '#000',
  },
});
