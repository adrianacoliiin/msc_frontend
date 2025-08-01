import { TouchableOpacity, Text, Animated, StyleSheet, ViewStyle, View } from 'react-native';
import { useRef } from 'react';

//icons
import { Ionicons } from '@expo/vector-icons';

interface RoundedButtonProps {
  title: string;
  onPress: () => void;
  filled?: boolean;
  extraStyle?: ViewStyle;
  iconRight?: React.ReactNode;
  iconLeft?: React.ReactNode;
  disabled?: boolean;
}

export default function Rounded_Button({
  title,
  onPress,
  filled = false,
  extraStyle = {},
  iconRight,
  iconLeft,
}: RoundedButtonProps) {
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
    <Animated.View style={[{ transform: [{ scale }] }, styles.buttonWrapper, extraStyle]}>
      <TouchableOpacity
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[styles.button, filled ? styles.filled : styles.outlined]}
      >
        {iconLeft && <View style={{ marginRight: 8 }}>{iconLeft}</View>}
        <Text style={filled ? styles.filledText : styles.outlinedText}>
          {title}
        </Text>
        {iconRight && <View style={{ marginLeft: 8 }}>{iconRight}</View>}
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
    borderRadius: 10,
    paddingVertical: 12,
    height: 46,
    paddingHorizontal: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row', // permite ícono + texto
  },
  filled: {
    backgroundColor: '#1a365d',
    borderColor: '#1a365d',
  },
  outlined: {
    backgroundColor: 'white',
    borderColor: '#1a365d',
  },
  filledText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  outlinedText: {
    color: '#1a365d',
    fontSize: 16,
    fontWeight: '500',
  },
});
