import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ReportFooterProps {
  room: string;
  device: string;
}

export default function ReportFooter({ room, device }: ReportFooterProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {room} | {device}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 20,
  },
  text: {
    fontSize: 14,
    color: '#444',
    textAlign: 'center',
  },
});