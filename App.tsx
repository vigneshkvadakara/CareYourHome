import { DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation/RootNavigator';
import { SplashOverlay } from './src/screens/onboarding/SplashOverlay';
import { AppDataProvider } from './src/store/AppDataProvider';
import { AuthProvider, useAuth } from './src/store/AuthProvider';
import { ToastProvider } from './src/store/ToastProvider';
import { colors, fonts } from './src/theme';

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    notification: colors.error,
  },
  fonts: {
    regular: { fontFamily: fonts.regular, fontWeight: 'normal' },
    medium: { fontFamily: fonts.medium, fontWeight: 'normal' },
    bold: { fontFamily: fonts.bold, fontWeight: 'normal' },
    heavy: { fontFamily: fonts.extrabold, fontWeight: 'normal' },
  },
};

function AppShell() {
  const { status } = useAuth();
  const booting = status === 'booting';
  return (
    <>
      <StatusBar barStyle={booting ? 'light-content' : 'dark-content'} />
      {!booting && (
        <NavigationContainer theme={navigationTheme}>
          <RootNavigator />
        </NavigationContainer>
      )}
      <SplashOverlay visible={booting} />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppDataProvider>
          <ToastProvider>
            <AppShell />
          </ToastProvider>
        </AppDataProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
