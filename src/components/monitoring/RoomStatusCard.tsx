import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface RoomStatusCardProps {
  roomName: string;
  percentage: number;
  color: string;
}

export default function RoomStatusCard({ 
  roomName, 
  percentage, 
  color 
}: RoomStatusCardProps) {
  const radius = 35;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (circumference * percentage) / 100;

  return (
    <View style={styles.container}>
      <View style={styles.circleContainer}>
        <Svg width={90} height={90} viewBox="0 0 90 90">
          {/* Fondo del círculo */}
          <Circle
            cx={45}
            cy={45}
            r={radius}
            fill="none"
            stroke="#e0e0e0"
            strokeWidth={strokeWidth}
          />
          
          {/* Progreso del círculo */}
          <Circle
            cx={45}
            cy={45}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 45 45)"
          />
        </Svg>
        
        <View style={styles.percentageContainer}>
          <Text style={styles.percentage}>{percentage}%</Text>
        </View>
      </View>
      
      <View style={styles.labelContainer}>
        <Text style={styles.conditionLabel}>CONDICIÓN</Text>
        <Text style={styles.roomName}>{roomName}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  circleContainer: {
    alignItems: 'center',
    position: 'relative',
    marginBottom: 10,
  },
  percentageContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentage: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a365d',
  },
  labelContainer: {
    alignItems: 'center',
  },
  conditionLabel: {
    fontSize: 10,
    color: '#6c757d',
    fontWeight: '600',
    marginBottom: 2,
  },
  roomName: {
    fontSize: 12,
    color: '#4a90e2',
    fontWeight: '500',
  },
});