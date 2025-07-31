import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';

interface Props {
  sensors: {
    id: string;
    type: 'dht22' | 'mq4' | 'pir';
  }[];
  selectedSensorId: string | null;
  onSelect: (sensorId: string) => void;
}

const SensorSelectorButtons: React.FC<Props> = ({ sensors, selectedSensorId, onSelect }) => {
  const renderIcon = (type: string, isActive: boolean) => {
    const color = isActive ? 'white' : '#1a365d';
    const size = 20;

    switch (type) {
      case 'dht22':
        return <Ionicons name="thermometer-outline" size={size} color={color} />;
      case 'mq4':
        return <MaterialCommunityIcons name="fire" size={size} color={color} />;
      case 'pir':
        return <FontAwesome5 name="walking" size={size} color={color} />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {sensors.map((sensor) => {
        const isActive = sensor.id === selectedSensorId;
        return (
          <TouchableOpacity
            key={sensor.id}
            style={[styles.button, isActive ? styles.active : styles.inactive]}
            onPress={() => onSelect(sensor.id)}
          >
            {renderIcon(sensor.type, isActive)}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default SensorSelectorButtons;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginVertical: 16,
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    backgroundColor: '#1a365d',
  },
  inactive: {
    backgroundColor: '#e5e7eb', // gris claro
  },
});
