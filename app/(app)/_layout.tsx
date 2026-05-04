import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="identificar" />
      <Stack.Screen name="paciente/[sus]" />
      <Stack.Screen name="afericao/has" />
      <Stack.Screen name="afericao/diabetes" />
    </Stack>
  );
}
