import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import type { Disciplina, Tarefa } from '../domain/model';
import { dataBr, estadoTarefa } from '../domain/rules';
import { Botao, Card, EstadoVazio, Icon, Tela, Txt, iconesCategoria, styles } from './components';
import { corDisciplina, radius, spacing, useTema } from './theme';

export function Rotulo({ texto }: { texto: string }) {
  const { cores } = useTema();
  const [cor, fundo] = texto === 'Concluída' ? [cores.verde, cores.verdeFundo]
    : texto === 'Atrasada' || texto === 'Alta' ? [cores.erro, cores.erroFundo]
    : texto === 'Em andamento' || texto === 'Média' ? [cores.amarelo, cores.amareloFundo]
    : [cores.primario, cores.baixo];
  return <View style={[visual.rotulo, { backgroundColor: fundo }]}><Txt tipo="pequeno" cor={cor}>{texto}</Txt></View>;
}
export function TarefaCard({ tarefa, disciplina, agora, compacto }: {
  tarefa: Tarefa; disciplina?: Disciplina; agora: Date; compacto?: boolean;
}) {
  const { cores } = useTema();
  return <Card onPress={() => router.push({ pathname: '/tarefa/[id]', params: { id: tarefa.id } })} label={'Abrir tarefa ' + tarefa.titulo}>
    <View style={styles.linha}>
      <View style={[visual.icone, { backgroundColor: cores.baixo }]}><Icon nome={iconesCategoria[tarefa.categoria] || 'flag-outline'} /></View>
      <View style={styles.flex}>
        <Txt tipo="forte" linhas={2}>{tarefa.titulo}</Txt>
        <Txt tipo="pequeno" cor={cores.suave} linhas={2}>{disciplina?.nome || tarefa.categoria} · {dataBr(tarefa.data).slice(0, 5)} às {tarefa.hora}</Txt>
      </View>
      <Icon nome="chevron-forward" tamanho={15} cor={cores.suave} />
    </View>
    {!compacto && <View style={styles.quebrar}>
      <Rotulo texto={estadoTarefa(tarefa, agora.getTime())} /><Rotulo texto={tarefa.prioridade} />
    </View>}
  </Card>;
}
export function DisciplinaCard({ disciplina, detalhe }: { disciplina: Disciplina; detalhe?: string }) {
  const { cores } = useTema();
  const cor = corDisciplina(disciplina.cor);
  return <Card onPress={() => router.push({ pathname: '/disciplina/[id]', params: { id: disciplina.id } })} label={'Abrir disciplina ' + disciplina.nome}>
    <View style={styles.linha}>
      <View style={[visual.iconeDisciplina, { borderColor: cor, backgroundColor: cores.card }]}><Icon nome="book-outline" cor={cores.texto} /></View>
      <View style={styles.flex}><Txt tipo="forte">{disciplina.nome}</Txt>
        <Txt tipo="pequeno" cor={cores.suave}>{detalhe || disciplina.professor || disciplina.semestre}</Txt>
      </View>
      <Icon nome="chevron-forward" tamanho={15} cor={cores.suave} />
    </View>
  </Card>;
}
export function RegistroAusente({ tipo, abas }: { tipo: string; abas: '/tarefas' | '/disciplinas' | '/grade' }) {
  return <Tela><EstadoVazio icone="search-outline" titulo={tipo + ' indisponível'} texto="O registro pode ter sido removido ou pertencer a outra conta." />
    <Botao titulo="Voltar à lista" onPress={() => router.replace(abas)} />
  </Tela>;
}
export function voltar(destino: '/tarefas' | '/disciplinas' | '/grade' | '/perfil') {
  if (router.canGoBack()) router.back();
  else router.replace(destino);
}
const visual = StyleSheet.create({
  rotulo: { alignSelf: 'flex-start', borderRadius: radius.round, paddingVertical: spacing.xs, paddingHorizontal: spacing.md },
  icone: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.medium },
  iconeDisciplina: { width: 44, height: 44, borderWidth: 2, alignItems: 'center', justifyContent: 'center', borderRadius: radius.medium },
});
