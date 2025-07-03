import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function Reports() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Header */}
        <Text style={styles.title}>Reportes</Text>

        {/* Icon Selector */}
        <View style={styles.iconRow}>
          <Ionicons name="thermometer-outline" size={28} style={styles.activeIcon} />
          <Ionicons name="water-outline" size={28} style={styles.icon} />
          <Ionicons name="flame-outline" size={28} style={styles.icon} />
          <Ionicons name="swap-horizontal-outline" size={28} style={styles.icon} />
        </View>

        <Text style={styles.subtitle}>Temperatura</Text>

        {/* Card */}
        <View style={styles.card}>
          {/* Aquí puedes usar una librería de gauge chart para renderizar el medidor */}
          <View style={styles.gaugeContainer}>
            <Ionicons name="thermometer" size={32} color="orangered" />
            <Text style={styles.temperatureValue}>23 °C</Text>
            <Text style={styles.temperatureLabel}>Temperatura</Text>
          </View>

          <View style={styles.minMaxContainer}>
            <View style={styles.minMaxRow}>
              <Text style={styles.minMaxLabel}>Min</Text>
              <Text style={styles.minMaxValue}>19 °C</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.minMaxRow}>
              <Text style={styles.minMaxLabel}>Max</Text>
              <Text style={styles.minMaxValue}>24 °C</Text>
            </View>
          </View>
        </View>

        {/* Switch (falso por ahora) */}
        <View style={styles.switchTrack}>
          <View style={styles.switchThumb} />
        </View>

        {/* Footer */}
        <Text style={styles.footerText}>Habitación 1 | Dispositivo 1</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
  },
  scrollContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  iconRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    width: '80%',
  },
  icon: {
    color: '#1a365d',
    backgroundColor: '#e6e6e6',
    borderRadius: 50,
    padding: 10,
  },
  activeIcon: {
    color: 'white',
    backgroundColor: '#1a365d',
    borderRadius: 50,
    padding: 10,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  card: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 28,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  gaugeContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  temperatureValue: {
    fontSize: 36,
    fontWeight: 'bold',
    marginVertical: 4,
  },
  temperatureLabel: {
    fontSize: 14,
    color: '#6c757d',
  },
  minMaxContainer: {
    width: '100%',
  },
  minMaxRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  minMaxLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  minMaxValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 4,
  },
  switchTrack: {
    width: 50,
    height: 24,
    backgroundColor: '#e0e0e0',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
    marginBottom: 20,
  },
  switchThumb: {
    width: 16,
    height: 16,
    backgroundColor: '#1a365d',
    borderRadius: 8,
  },
  footerText: {
    fontSize: 14,
    color: '#444',
    marginBottom: 20,
  },
});
