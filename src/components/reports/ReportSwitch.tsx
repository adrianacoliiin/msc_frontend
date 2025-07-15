import React from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';

interface ReportSwitchProps {
  isEnabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export default function ReportSwitch({ isEnabled, onToggle }: ReportSwitchProps) {
  const animatedValue = React.useRef(new Animated.Value(isEnabled ? 1 : 0)).current;

  React.useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isEnabled ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isEnabled]);

  const handlePress = () => {
    onToggle(!isEnabled);
  };

  const trackColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['#e0e0e0', '#1a365d']
  });

  const thumbTranslateX = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [4, 30]
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handlePress} style={styles.touchable}>
        <Animated.View style={[styles.track, { backgroundColor: trackColor }]}>
          <Animated.View 
            style={[
              styles.thumb,
              { transform: [{ translateX: thumbTranslateX }] }
            ]} 
          />
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 20,
  },
  touchable: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  track: {
    width: 50,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    position: 'relative',
  },
  thumb: {
    position: 'absolute',
    width: 16,
    height: 16,
    backgroundColor: 'white',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
});