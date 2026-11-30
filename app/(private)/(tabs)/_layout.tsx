import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type Icone } from '../../../src/ui/components';
import { tipos, useTema } from '../../../src/ui/theme';

const abas: { name: string; title: string; icone: Icone; ativo: Icone }[] = [
  { name: 'index', title: 'Início', icone: 'home-outline', ativo: 'home' },
  { name: 'tarefas', title: 'Tarefas', icone: 'checkbox-outline', ativo: 'checkbox' },
  { name: 'agenda', title: 'Agenda', icone: 'calendar-outline', ativo: 'calendar' },
  { name: 'disciplinas', title: 'Disciplinas', icone: 'library-outline', ativo: 'library' },
  { name: 'perfil', title: 'Perfil', icone: 'person-circle-outline', ativo: 'person-circle' },
];
export const unstable_settings = { initialRouteName: 'index' };
export default function Abas() {
  const { cores } = useTema();
  const { bottom } = useSafeAreaInsets();
  return <Tabs screenOptions={{
    headerShown: false, tabBarHideOnKeyboard: true, tabBarActiveTintColor: cores.primario,
    tabBarInactiveTintColor: cores.suave, tabBarStyle: { height: 60 + bottom, backgroundColor: cores.card, borderTopColor: cores.borda },
    tabBarLabelStyle: { fontSize: tipos.rotulo.fontSize, fontWeight: '700' },
  }}>
    {abas.map(aba => <Tabs.Screen key={aba.name} name={aba.name} options={{
      title: aba.title, tabBarIcon: ({ color, focused }) => <Icon nome={focused ? aba.ativo : aba.icone} cor={typeof color === 'string' ? color : undefined} tamanho={22} />,
    }} />)}
  </Tabs>;
}
