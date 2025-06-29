import { View, Image, StyleSheet } from 'react-native';
import Rounded_Button from '../components/botones/Rounded_Button';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../routes/App_Navigator';

import Bottom_Nav from '../components/nav/Bottom_nav';


export default function Monitoring() {
  return (
    <View style={{ flex: 1, justifyContent: 'flex-end' }}>
      <Bottom_Nav />
    </View>
  );
}
