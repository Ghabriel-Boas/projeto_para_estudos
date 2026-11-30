import { Stack } from 'expo-router';
import { useTema } from '../../src/ui/theme';
export const unstable_settings = { initialRouteName: 'login' };
export default function AuthLayout() {
  const { cores } = useTema();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }}>
    <Stack.Screen name="login" /><Stack.Screen name="cadastro" />
  </Stack>;
}
