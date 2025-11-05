/**
 * Tow Bar Control App
 * Abu Dhabi Grand Prix Challenge
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider, useTheme, getPaperTheme } from './src/context/ThemeContext';
import MainScreen from './src/screens/MainScreen';

const AppContent = () => {
  const { isDark } = useTheme();
  const paperTheme = getPaperTheme(isDark);

  return (
    <PaperProvider theme={paperTheme}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <MainScreen />
    </PaperProvider>
  );
};

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
