// ─── src/navigation/AppNavigator.tsx ─────────────────────────────────────────
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types/navigation.types';

import HomeScreen from '../screens/HomeScreen';
import CreateMatchScreen from '../screens/CreateMatchScreen';
import TossScreen from '../screens/TossScreen';
import SelectSubstitutesScreen from '../screens/SelectSubstitutesScreen';
import ConfirmationScreen from '../screens/ConfirmationScreen';
import ScorerManagement from '../screens/scorerManagement'; // ✅ IMPORTED

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => (
  <Stack.Navigator
    initialRouteName="Home"
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
      contentStyle: { backgroundColor: '#f8fafc' },
    }}>

    <Stack.Screen name="Home" component={HomeScreen} />
    <Stack.Screen name="CreateMatch" component={CreateMatchScreen} />
    <Stack.Screen name="Toss" component={TossScreen} />
    <Stack.Screen name="SelectSubstitutes" component={SelectSubstitutesScreen} />
    <Stack.Screen name="Confirmation" component={ConfirmationScreen} />

    {/* ✅ SCORER SCREEN - Receives match from Confirmation */}
    <Stack.Screen
      name="Scorer"
      component={ScorerManagement}
      options={{
        animation: 'slide_from_right'
      }}
    />
  </Stack.Navigator>
);

export default AppNavigator;
