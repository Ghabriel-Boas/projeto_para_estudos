import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import { ThemeProvider, useTema } from '../src/ui/theme';
import { Botao, Carregando, EstadoVazio, TelaBase } from '../src/ui/components';

function Navegacao() {
  const { usuario, carregando, erro, recuperar } = useAuth();
  const { cores, escuro } = useTema();
  if (carregando) return <Carregando texto="Abrindo o UniTask…" />;
  if (erro) return <TelaBase topo><EstadoVazio icone="lock-closed-outline" titulo={erro} texto="Tente abrir sua sessão novamente." />
    <Botao titulo="Tentar novamente" onPress={() => void recuperar()} />
  </TelaBase>;
  return <>
    <StatusBar style={escuro ? 'light' : 'dark'} />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }}>
      <Stack.Protected guard={!!usuario}><Stack.Screen name="(private)" /></Stack.Protected>
      <Stack.Protected guard={!usuario}><Stack.Screen name="(auth)" /></Stack.Protected>
    </Stack>
  </>;
}
export default function RootLayout() {
  return <SafeAreaProvider><ThemeProvider><AuthProvider><Navegacao /></AuthProvider></ThemeProvider></SafeAreaProvider>;
}
