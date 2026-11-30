import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Alert, AppState, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import type { Dados, PublicUser } from '../domain/model';
import { alterarDados, iniciarConta, testarDaConta } from '../services/academic';
import { Botao, Carregando, EstadoVazio, Tela } from '../ui/components';

type Academico = {
  dados: Dados; agora: Date; aviso: string;
  salvar: (alterar: (dados: Dados) => Dados, notificacoes?: { solicitar: boolean }) => Promise<void>;
  testar: () => Promise<void>;
};
const Contexto = createContext<Academico | null>(null);
export function AcademicProvider({ usuario, children }: { usuario: PublicUser; children: ReactNode }) {
  const [dados, setDados] = useState<Dados>();
  const [agora, setAgora] = useState(() => new Date());
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');
  const [tentativa, tentar] = useState(0);
  useEffect(() => {
    let montado = true;
    iniciarConta(usuario).then(resultado => {
      if (montado) {
        setDados(resultado.dados);
        setAviso(resultado.aviso || '');
      }
    }).catch(falha => { if (montado) setErro(falha instanceof Error ? falha.message : 'Erro ao abrir os dados.'); });
    return () => { montado = false; };
  }, [usuario, tentativa]);
  useEffect(() => {
    const atualizarRelogio = () => setAgora(new Date());
    const relogio = setInterval(atualizarRelogio, 15_000);
    const listener = AppState.addEventListener('change', estado => { if (estado === 'active') atualizarRelogio(); });
    return () => { clearInterval(relogio); listener.remove(); };
  }, []);
  if (erro) return <Tela><EstadoVazio icone="cloud-offline-outline" titulo="Falha ao abrir seus dados" texto={erro} />
    <Botao titulo="Tentar novamente" onPress={() => { setErro(''); tentar(n => n + 1); }} />
  </Tela>;
  if (!dados) return <Carregando texto="Carregando seu semestre…" />;
  return <Contexto.Provider value={{
    dados, agora, aviso, testar: () => testarDaConta(usuario.id),
    salvar: async (alterar, notificacoes) => {
      const resultado = await alterarDados(usuario, alterar, notificacoes);
      setDados(resultado.dados);
      setAgora(new Date());
      if (notificacoes) {
        setAviso(resultado.aviso || '');
        if (resultado.aviso && Platform.OS !== 'web') Alert.alert('Lembretes', resultado.aviso);
      }
      if (Platform.OS !== 'web') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    },
  }}>{children}</Contexto.Provider>;
}
export function useAcademic() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('Dados acadêmicos indisponíveis.');
  return contexto;
}
