import { View, Text, StyleSheet } from 'react-native';

export default function Monitoring() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Maintenance</Text>
      <Text style={styles.text}>lululemon girly matcha late</Text>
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
