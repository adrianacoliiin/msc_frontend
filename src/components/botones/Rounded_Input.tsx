import { View, TextInput, StyleSheet, TouchableOpacity, TextInputProps, ViewStyle } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  isPassword?: boolean;
  style?: ViewStyle;
  iconLeft?:React.ReactNode;
}

export default function Rounded_Input({
  value,
  onChangeText,
  placeholder,
  isPassword = false,
  style = {},
  iconLeft,
}: Props) {
  const [secure, setSecure] = useState<boolean>(isPassword);

  return (
    <View style={[styles.inputContainer, style]}>
      {iconLeft && <View style={{ marginRight: 8 }}>{iconLeft}</View>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secure}
        style={styles.input}
        placeholderTextColor="#888"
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
  inputContainer: {
    maxWidth: 700,
    width: '100%',
    height: 46,
    backgroundColor: '#F3F3F3',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#F3F3F3',
    paddingHorizontal: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#111',
  },
  icon: {
    marginLeft: 10,
  },
});
