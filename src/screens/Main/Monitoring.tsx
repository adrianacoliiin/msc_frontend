import { View, Text, StyleSheet } from 'react-native';

export default function Monitoring() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Monitoreo</Text>
      <Text style={styles.text}>Michh no se baña</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
  },
});
