import { View, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { useState } from 'react';

import Monitoring from './Monitoring';
import Reports from './Reports';
import Habitaciones from './Habitaciones';
import Maintenance from './Maintenance';
import Profile from './Profile';

import Bottom_Nav from '../../components/nav/Bottom_nav';
import Sidebar_Nav from '../../components/nav/Side_bar_nav';

export default function Home() {
  const [tab, setTab] = useState(0);
  const { width } = useWindowDimensions();

  const renderContent = () => {
    switch (tab) {
      case 0: return <Monitoring />;
      case 1: return <Reports />;
      case 2: return <Habitaciones />;
      case 3: return <Maintenance />;
      case 4: return <Profile />;
      default: return null;
    }
  };

  const isWeb = Platform.OS === 'web' && width >= 768; // Ajusta el umbral según necesites

  return (
    <View style={styles.container}>
      {isWeb ? (
        <View style={styles.webLayout}>
          <Sidebar_Nav selectedIndex={tab} onSelect={setTab} />
          <View style={styles.content}>{renderContent()}</View>
        </View>
      ) : (
        <>
          <View style={styles.content}>{renderContent()}</View>
          <Bottom_Nav selectedIndex={tab} onSelect={setTab} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { flex: 1 },
  webLayout: {
    flex: 1,
    flexDirection: 'row',
  },
});
