// import './global.css';
// import { View } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { NavigationContainer } from '@react-navigation/native';
// import { DefenderProvider } from 'pages/Scoreboard/contexts/DefenderContext';
// import Scorer from 'pages/Scoreboard/Scorer';
// import { PlayerQueueProvider } from './pages/Scoreboard/contexts/PlayerQueueContext';

// export default function App() {
//   return (
//     <NavigationContainer>
//       <SafeAreaView style={{ flex: 1 }}>
//         <DefenderProvider>
//           <PlayerQueueProvider>
//             <View className="h-full w-full flex-1">
//               <Scorer />
//             </View>
//           </PlayerQueueProvider>
//         </DefenderProvider>
//       </SafeAreaView>
//     </NavigationContainer>
//   );
// }

// ─── App.tsx ──────────────────────────────────────────────────────────────────
// Root entry point.
// 1. Imports global.css  → activates NativeWind/Tailwind
// 2. Wraps app in NavigationContainer
// 3. Mounts AppNavigator (all 5 screens)
// ─────────────────────────────────────────────────────────────────────────────

import './global.css'; // ← NativeWind v4 REQUIRES this import

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
<<<<<<< HEAD
import HomeScreen from './pages/HomeScreen'; // 🔥 CHANGE THIS LINE ONLY
import { DefenderProvider } from 'pages/Scoreboard/contexts/DefenderContext';
import { PlayerQueueProvider } from './pages/Scoreboard/contexts/PlayerQueueContext';

export default function App() {
  return (
    <NavigationContainer>
      <SafeAreaView style={{ flex: 1 }}>
        <DefenderProvider>
          <PlayerQueueProvider>
            <View className="h-full w-full flex-1">
              <HomeScreen /> {/* 🔥 HomeScreen instead of Scorer */}
            </View>
          </PlayerQueueProvider>
        </DefenderProvider>
      </SafeAreaView>
    </NavigationContainer>
=======
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" backgroundColor="#ffffff" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
>>>>>>> f91b261c5f64c01f43e48a0dc539736b7fc36168
  );
}
