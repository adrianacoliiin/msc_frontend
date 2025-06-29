import { View, StyleSheet } from 'react-native';
import { useState } from 'react';

// Vistas (pantallas internas)
import Monitoring from './Monitoring';
import Reports from './Reports';
import Devices from './Devices';
import Maintenance from './Maintenance';

// Componente de navegación inferior
import Bottom_Nav from '../../components/nav/Bottom_nav';

export default function Home() {
  const [tab, setTab] = useState(0);

  const renderContent = () => {
    switch (tab) {
      case 0:
        return <Monitoring />;
      case 1:
        return <Reports />;
      case 2:
        return <Devices />;
      case 3:
        return <Maintenance />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>{renderContent()}</View>
      <Bottom_Nav selectedIndex={tab} onSelect={setTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
  },
});
