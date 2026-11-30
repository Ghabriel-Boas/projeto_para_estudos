import { Stack } from 'expo-router';
import { AcademicProvider } from '../../src/contexts/AcademicContext';
import { useAuth } from '../../src/contexts/AuthContext';
import { useTema } from '../../src/ui/theme';

export const unstable_settings = { initialRouteName: '(tabs)' };
export default function PrivateLayout() {
  const { usuario } = useAuth();
  const { cores } = useTema();
  if (!usuario) return null;
  return <AcademicProvider key={usuario.id} usuario={usuario}>
    <Stack screenOptions={{
      headerStyle: { backgroundColor: cores.fundo }, headerTintColor: cores.texto, headerShadowVisible: false,
      headerBackButtonDisplayMode: 'minimal', contentStyle: { backgroundColor: cores.fundo },
    }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="tarefa/[id]" options={{ title: 'Detalhes da tarefa' }} />
      <Stack.Screen name="editar-tarefa/[id]" options={{ title: 'Tarefa' }} />
      <Stack.Screen name="disciplina/[id]" options={{ title: 'Detalhes da disciplina' }} />
      <Stack.Screen name="editar-disciplina/[id]" options={{ title: 'Disciplina' }} />
      <Stack.Screen name="avaliacao/[id]" options={{ title: 'Avaliação' }} />
      <Stack.Screen name="aula/[id]" options={{ title: 'Horário de aula' }} />
      <Stack.Screen name="grade" options={{ title: 'Grade semanal' }} />
      <Stack.Screen name="editar-perfil" options={{ title: 'Editar perfil' }} />
      <Stack.Screen name="configuracoes" options={{ title: 'Configurações' }} />
    </Stack>
  </AcademicProvider>;
}
