// pages/_layout.tsx
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="createMatch" options={{ headerShown: false }} />
      <Stack.Screen name="toss" options={{ headerShown: false }} />
      <Stack.Screen name="jerseySelection" options={{ headerShown: false }} />
      <Stack.Screen name="matchSummary" options={{ headerShown: false }} />
      <Stack.Screen name="scorer" options={{ headerShown: false }} />
      <Stack.Screen name="SubstituteSelection" options={{ headerShown: false }} />
    </Stack>
  );
}
