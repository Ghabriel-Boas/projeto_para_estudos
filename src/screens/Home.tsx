import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useAcademic } from '../contexts/AcademicContext';
import { dataLocal, deslocar, estadoTarefa, prazo } from '../domain/rules';
import { proximasAulas, type Evento } from '../domain/calendar';
import { DisciplinaCard, TarefaCard } from '../ui/academic';
import { Avatar, Botao, Cabecalho, Card, EstadoVazio, Icon, Progresso, Secao, Tela, Txt, styles, type Icone } from '../ui/components';
import { radius, spacing, useTema } from '../ui/theme';
import { EventoCard } from './AgendaScreens';

const dataExtensa = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
function Indicador({ valor, nome, icone, tom }: { valor: number; nome: string; icone: Icone; tom: 'principal' | 'verde' | 'erro' }) {
  const { cores } = useTema();
  const [cor, fundo] = tom === 'verde' ? [cores.verde, cores.verdeFundo] : tom === 'erro'
    ? [cores.erro, cores.erroFundo] : [cores.primario, cores.baixo];
  return <Card style={visual.indicador}>
    <View style={[visual.iconeStatus, { backgroundColor: fundo }]}><Icon nome={icone} cor={cor} tamanho={17} /></View>
    <Txt tipo="numero">{valor}</Txt><Txt tipo="pequeno" cor={cores.suave}>{nome}</Txt>
  </Card>;
}
export default function Home() {
  const { dados, agora } = useAcademic();
  const { cores } = useTema();
  const hoje = dataLocal(agora);
  const segunda = deslocar(hoje, -((agora.getDay() + 6) % 7));
  const domingo = deslocar(segunda, 6);
  const naSemana = (data: string) => data >= segunda && data <= domingo;
  const dataConclusao = (iso?: string) => iso ? dataLocal(new Date(iso)) : '';
  const semana = dados.tarefas.filter(t => naSemana(t.data) || naSemana(dataConclusao(t.concluidaEm)));
  const concluidasSemana = semana.filter(t => t.status === 'Concluída').length;
  const percentual = semana.length ? Math.round(concluidasSemana / semana.length * 100) : 0;
  const estados = dados.tarefas.map(t => estadoTarefa(t, agora.getTime()));
  const futuras = dados.tarefas.filter(t => t.status !== 'Concluída' && prazo(t) >= agora.getTime()).sort((a, b) => prazo(a) - prazo(b));
  const provas = futuras.filter(t => t.categoria === 'Prova');
  const avaliacoes: Evento[] = [
    ...provas.map(item => ({ tipo: 'tarefa' as const, item, data: item.data, hora: item.hora })),
    ...dados.avaliacoes.filter(item => item.nota === null && item.data >= hoje &&
      !provas.some(t => t.disciplinaId === item.disciplinaId && t.titulo.toLowerCase() === item.nome.toLowerCase() && t.data === item.data))
      .map(item => ({ tipo: 'avaliacao' as const, item, data: item.data, hora: '' })),
  ].sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora)).slice(0, 3);
  const trabalhos = futuras.filter(t => t.categoria === 'Trabalho' || t.categoria === 'Projeto').slice(0, 3);
  const aulas = proximasAulas(dados, agora);
  const dataFormatada = dataExtensa.format(agora);
  return <Tela topo>
    <Cabecalho apoio="UNITASK" titulo={'Olá, ' + dados.perfil.nome.split(/\s+/)[0] + '!'}
      descricao={dataFormatada.charAt(0).toUpperCase() + dataFormatada.slice(1)}
      acao={<Avatar nome={dados.perfil.nome} foto={dados.perfil.foto} />} />
    <View style={[visual.hero, { backgroundColor: cores.hero }]}>
      <View style={[visual.anel, { borderColor: cores.heroPainel }]} pointerEvents="none" />
      <View style={styles.cabecalho}>
        <View style={styles.flex}>
          <Txt tipo="rotulo" cor={cores.heroAcento}>PROGRESSO DA SEMANA</Txt>
          <Txt tipo="secao" cor={cores.branco}>{percentual}% concluído</Txt>
        </View>
        <View style={[visual.iconeHero, { backgroundColor: cores.heroPainel }]}><Icon nome="trending-up-outline" cor={cores.heroAcento} /></View>
      </View>
      <Progresso valor={percentual} hero />
      <Txt tipo="pequeno" cor={cores.heroTexto}>{semana.length ? `${concluidasSemana} de ${semana.length} tarefas concluídas` : 'Cadastre uma tarefa para começar.'}</Txt>
    </View>
    <View style={visual.metricas}>
      <Indicador valor={estados.filter(e => e === 'Pendente' || e === 'Em andamento').length} nome="Pendentes" icone="time-outline" tom="principal" />
      <Indicador valor={estados.filter(e => e === 'Concluída').length} nome="Concluídas" icone="checkmark-outline" tom="verde" />
      <Indicador valor={estados.filter(e => e === 'Atrasada').length} nome="Atrasadas" icone="alert-outline" tom="erro" />
    </View>
    <Botao titulo="Nova tarefa" icone="add" onPress={() => router.push('/editar-tarefa/nova')} />
    <Secao titulo="Próximas avaliações" acao="Agenda" executa={() => router.navigate('/agenda')} />
    {avaliacoes.length ? avaliacoes.map(e => <EventoCard key={e.tipo + e.item.id} evento={e} />)
      : <EstadoVazio icone="clipboard-outline" titulo="Nenhuma avaliação próxima" texto="Provas e avaliações pendentes aparecem aqui." />}
    <Secao titulo="Próximos trabalhos" acao="Tarefas" executa={() => router.navigate('/tarefas')} />
    {trabalhos.length ? trabalhos.map(t => <TarefaCard key={t.id} tarefa={t} agora={agora} compacto
      disciplina={dados.disciplinas.find(d => d.id === t.disciplinaId)} />) : <Txt tipo="pequeno" cor={cores.suave}>Nenhum trabalho com prazo futuro.</Txt>}
    <Secao titulo="Próximas aulas" acao="Grade" executa={() => router.push('/grade')} />
    {aulas.length ? aulas.map(e => <EventoCard key={e.data + e.item.id} evento={e} mostrarData />)
      : <Txt tipo="pequeno" cor={cores.suave}>Nenhum horário cadastrado.</Txt>}
    <Secao titulo="Suas disciplinas" acao="Ver todas" executa={() => router.navigate('/disciplinas')} />
    {dados.disciplinas.length ? dados.disciplinas.slice(0, 3).map(d => <DisciplinaCard key={d.id} disciplina={d} />)
      : <Txt tipo="pequeno" cor={cores.suave}>Cadastre sua primeira disciplina na aba Disciplinas.</Txt>}
  </Tela>;
}
const visual = StyleSheet.create({
  hero: { borderRadius: radius.hero, padding: spacing.xl, gap: spacing.md, overflow: 'hidden' },
  anel: { position: 'absolute', width: 172, height: 172, right: -65, top: -85, borderWidth: 19, borderRadius: radius.round },
  iconeHero: { borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center', width: 44, height: 44 },
  metricas: { flexDirection: 'row', gap: spacing.sm },
  indicador: { flex: 1, minWidth: 0, padding: spacing.sm + 2, gap: spacing.xs },
  iconeStatus: { width: 30, height: 30, borderRadius: radius.small, alignItems: 'center', justifyContent: 'center' },
});
