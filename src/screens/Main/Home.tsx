import { View, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { useState } from 'react';

import Monitoring from './Monitoring';
import Reports from './Reports';
import Habitaciones from './Habitaciones';
import Maintenance from './Maintenance';
import Profile from './Profile';

import Bottom_Nav from '../../components/nav/Bottom_nav';
import Sidebar_Nav from '../../components/nav/Side_bar_nav';
import Sensor_Detail_DHT22 from '../../components/Sensor_Details/Sensor_Detail_DHT22';
import Sensor_Detail_PIR from '../../components/Sensor_Details/Sensor_Detail_PIR';
import Sensor_Detail_MQ4 from '../../components/Sensor_Details/Sensor_Detail_MQ4';

export default function Home() {
  const [tab, setTab] = useState(0);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const { width } = useWindowDimensions();

  const isWeb = Platform.OS === 'web' && width >= 768;

  const handleTabChange = (index: number) => {
    console.log('🧭 Cambio de pestaña:', index);

    if (index === tab) {
      // Ya estamos en la pestaña actual
      if (index === 2) {
        console.log('🔁 Reiniciando pantalla de Habitaciones');
        setSelectedDevice(null); // Volver a la lista si estabas en el detalle
      }
    } else {
      // Cambio de pestaña
      setTab(index);
      if (index !== 2) {
        setSelectedDevice(null); // Limpia cuando sales de Habitaciones
      }
    }
  };

  const renderContent = () => {
    if (tab === 2) {
      console.log('TAB 2 - selectedDevice:', selectedDevice);

if (selectedDevice?.deviceId && selectedDevice?.deviceName && selectedDevice?.sensorType) {
  switch (selectedDevice.sensorType) {
    case 'dht22':
      return (
        <Sensor_Detail_DHT22
          deviceId={selectedDevice.deviceId}
          deviceName={selectedDevice.deviceName}
          onBack={() => setSelectedDevice(null)}
        />
      );
    case 'pir':
      return (
        <Sensor_Detail_PIR
          deviceId={selectedDevice.deviceId}
          deviceName={selectedDevice.deviceName}
          onBack={() => setSelectedDevice(null)}
        />
      );
      case 'mq4':
      return (
        <Sensor_Detail_MQ4
          deviceId={selectedDevice.deviceId}
          deviceName={selectedDevice.deviceName}
          onBack={() => setSelectedDevice(null)}
        />
      );
    default:
      console.warn('❗ Sensor type no reconocido:', selectedDevice.sensorType);
      return null;
  }
}
 else {
        console.warn('❗TAB 2 activo pero no hay selectedDevice válido');
      }
    }

    switch (tab) {
      case 0:
        return <Monitoring />;
      case 1:
        return <Reports />;
      case 2:
        return (
          <Habitaciones
            onSelectDevice={(device) => {
              setSelectedDevice(device);
              setTab(2);
            }}
          />
        );
      case 3:
        return <Maintenance />;
      case 4:
        return <Profile />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {isWeb ? (
        <View style={styles.webLayout}>
          <Sidebar_Nav selectedIndex={tab} onSelect={handleTabChange} />
          <View style={styles.content}>{renderContent()}</View>
        </View>
      ) : (
        <>
          <View style={styles.content}>{renderContent()}</View>
          <Bottom_Nav selectedIndex={tab} onSelect={handleTabChange} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { flex: 1 },
  webLayout: { flex: 1, flexDirection: 'row' },
});
