// src/components/Rounded_Button.jsx
import { TouchableOpacity, Text, Animated, StyleSheet } from 'react-native';
import { useRef } from 'react';

export default function Rounded_Button({ title, onPress, filled = false, extraStyle = {} }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
    onPress?.();
  };

  return (
    <Animated.View style={[{ transform: [{ scale }] }, styles.buttonWrapper]}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.button,
          filled ? styles.filled : styles.outlined,
          extraStyle,
        ]}
      >
        <Text style={filled ? styles.filledText : styles.outlinedText}>
          {title}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  buttonWrapper: {
    width: '100%',
    maxWidth: 700,
    marginBottom: 12,
  },
  button: {
    borderRadius: 999,
    paddingVertical: 12,
    height:46,
    paddingHorizontal: 24,
    borderWidth: 1,
    alignItems: 'center',
  },
  filled: {
    backgroundColor: '#4874A6', // blue-700
    borderColor: '#4874A6',
  },
  outlined: {
    backgroundColor: 'white',
    borderColor: '#4874A6',
  },
  filledText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  outlinedText: {
    color: '#4874A6',
    fontSize: 16,
    fontWeight: '500',
  },
});
