import { View, Text, StyleSheet } from 'react-native';

export default function Monitoring() {
  return (
    <View style={styles.container}>
        <Text style={styles.text}>Reports</Text>
      <Text style={styles.text}>Adri no se baña</Text>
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
