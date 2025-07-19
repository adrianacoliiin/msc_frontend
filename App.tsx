//fuentes
import { useFonts as useMontserrat, Montserrat_400Regular, Montserrat_700Bold } from '@expo-google-fonts/montserrat';
import { useFonts as usePoppins, Poppins_400Regular, Poppins_600SemiBold } from '@expo-google-fonts/poppins';

import Toast from 'react-native-toast-message';

import { AuthProvider } from './src/context/Auth_Context';



import App_Naviator from './src/routes/App_Navigator'


export default function App() {


    const [montserratLoaded] = useMontserrat({
    Montserrat_400Regular,
    Montserrat_700Bold,
  });

  const [poppinsLoaded] = usePoppins({
    Poppins_400Regular,
    Poppins_600SemiBold,
  });

  if (!montserratLoaded || !poppinsLoaded) {
    return null; // O <AppLoading />
  }
  
  return (
     <AuthProvider>
      <App_Naviator />
            <Toast /> 
    </AuthProvider>);
}