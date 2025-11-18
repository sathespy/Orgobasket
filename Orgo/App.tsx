import React, { JSX } from 'react';
import { StatusBar } from 'react-native';
import 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import { COLORS } from './src/theme'; 

function App(): JSX.Element {
  return (
    <>
      <StatusBar 
        barStyle="light-content" 
        backgroundColor={COLORS.primary}
      />
      <AppNavigator />
    </>
  );
}

export default App;