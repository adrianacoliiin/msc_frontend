import { View, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Dimensions } from 'react-native';

const icons = [
  { name: 'cube-outline', label: 'Monitoreo' },
  { name: 'bar-chart-outline', label: 'Reportes' },
  { name: 'hardware-chip-outline', label: 'Dispositivos' },
  { name: 'settings-outline', label: 'Mantenimiento' },
];

const screen_width = Dimensions.get('screen').width;
const button_movement = ((screen_width*0.9)/4);

export default function Bottom_Nav() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;

  const handlePress = (index: number) => {
    setSelectedIndex(index);
    Animated.spring(translateX, {
      toValue: index * button_movement, 
      useNativeDriver: true,
    }).start();
  };

  return (


            <View style={styles.container}>
                <Animated.View
                    style={[
                    styles.selector,
                    {transform: [{ translateX }],},
                    ]}
                />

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


  );
}

const styles = StyleSheet.create({


    container: {
    alignSelf:'center',
    width:'90%',
    flexDirection: 'row',
    backgroundColor: '#E3E1E199',
    borderRadius: 999,
    padding: 6,
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom:10,
    height:60,
  },
  selector: {
    position: 'absolute',
    width: 70,
    height: 45,
    borderRadius: 20,
    backgroundColor: 'white',
    zIndex: 0,
    marginLeft:5,

  },
  iconWrapper: {
    width: 70,
    height: 70,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,

  },
});
