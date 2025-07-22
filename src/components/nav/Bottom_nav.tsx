import { View, TouchableOpacity, StyleSheet, Animated, LayoutChangeEvent } from 'react-native';
import { useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

const icons = [
  { name: 'cube-outline', label: 'Monitoreo' },
  { name: 'bar-chart-outline', label: 'Reportes' },
  { name: 'hardware-chip-outline', label: 'Dispositivos' },
  { name: 'settings-outline', label: 'Mantenimiento' },
  { name: 'person-outline', label: 'Profile'}
];

interface Props{
     selectedIndex:number;
    onSelect:(index:number) => void;
  }



export default function Bottom_Nav({selectedIndex, onSelect}:Props) {

  const [containerWidth, setContainerWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const handlePress = (index: number) => {
    onSelect(index);
    console.log('🧭 Tab cambiada a:', index);

    Animated.spring(translateX, {
      toValue: (containerWidth / 5) * index,
      useNativeDriver: true,
    }).start();
  };

  const onContainerLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.shadowWrapper} onLayout={onContainerLayout}>
        {containerWidth > 0 && (
          <Animated.View
            style={[
              styles.selector,
              {
                transform: [{ translateX }],
                width: containerWidth*0.9 / 5 , 
              },
            ]}
          />
        )}

        {icons.map((icon, index) => (
          <TouchableOpacity
            key={icon.name}
            style={styles.iconWrapper}
            onPress={() => handlePress(index)}
          >
            <Ionicons
              name={icon.name as any}
              size={24}
              color={selectedIndex === index ? '#2C3E73' : '#000'}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingBottom: 10,
    paddingRight:-6,
    marginTop:10,
  },
  shadowWrapper: {
    flexDirection: 'row',
    backgroundColor: '#E3E1E199',
    borderRadius: 999,
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 60,
    width: '90%',
    position: 'relative',
  },
  selector: {
    position: 'absolute',
    height: 45,
    borderRadius: 20,
    backgroundColor: 'white',
    zIndex: 0,
    marginLeft: 6,
    top: 6,
  },
  iconWrapper: {
    flex: 1,
    alignItems: 'center',
    zIndex: 1,
  },
});
