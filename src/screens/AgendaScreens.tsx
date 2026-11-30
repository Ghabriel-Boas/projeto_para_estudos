import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { useAcademic } from '../contexts/AcademicContext';
import { DIAS, type Aula } from '../domain/model';
import { eventosDia, type Evento } from '../domain/calendar';
import { atualizarRegistro, conflito, dataBr, dataLocal, deslocar, horaValida } from '../domain/rules';
import { RegistroAusente, TarefaCard, voltar } from '../ui/academic';
import {
  Botao, BotaoIcone, Cabecalho, Campo, Card, EstadoVazio, Icon, Mensagem, Secao,
  Seletor, Tela, Txt, confirmar, styles, useOperacao,
} from '../ui/components';
import { radius, spacing, useTema } from '../ui/theme';

const mesPt = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const diaPt = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
function capitalizar(s: string) { return s.charAt(0).toUpperCase() + s.slice(1); }
export function EventoCard({ evento, mostrarData }: { evento: Evento; mostrarData?: boolean }) {
  const { dados, agora } = useAcademic();
  const { cores } = useTema();
  const disciplina = dados.disciplinas.find(d => d.id === evento.item.disciplinaId);
  if (evento.tipo === 'tarefa') return <TarefaCard tarefa={evento.item} disciplina={disciplina} agora={agora} compacto />;
  const aula = evento.tipo === 'aula';
  const nome = evento.tipo === 'aula' ? disciplina?.nome ?? 'Aula' : evento.item.nome;
  const detalhe = evento.tipo === 'aula'
    ? [mostrarData ? dataBr(evento.data).slice(0, 5) : '', evento.item.inicio + '–' + evento.item.fim, evento.item.sala || disciplina?.sala].filter(Boolean).join(' · ')
    : ['Avaliação', disciplina?.nome, evento.item.nota === null ? 'Nota pendente' : 'Com nota'].filter(Boolean).join(' · ');
  return <Card style={styles.linha} onPress={() => router.push({
    pathname: aula ? '/aula/[id]' : '/avaliacao/[id]', params: { id: evento.item.id },
  })}>
    <Icon nome={aula ? 'school-outline' : 'clipboard-outline'} />
    <View style={styles.flex}><Txt tipo="forte">{nome}</Txt><Txt tipo="pequeno" cor={cores.suave}>{detalhe}</Txt></View>
    <Icon nome="chevron-forward" cor={cores.suave} tamanho={16} />
  </Card>;
}
export function Agenda() {
  const { dados, agora } = useAcademic();
  const { cores } = useTema();
  const hoje = dataLocal(agora);
  const [selecionado, selecionar] = useState(hoje);
  const [mes, setMes] = useState(() => new Date(agora.getFullYear(), agora.getMonth(), 1, 12));
  const primeiro = deslocar(dataLocal(mes), -(mes.getDay() + 6) % 7);
  const fim = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const tamanho = Math.ceil(((mes.getDay() + 6) % 7 + fim) / 7) * 7;
  const eventos = eventosDia(dados, selecionado);
  const proximos = Array.from({ length: 14 }, (_, i) => deslocar(selecionado, i + 1))
    .map(data => ({ data, eventos: eventosDia(dados, data) }))
    .filter(dia => dia.eventos.length).slice(0, 3);
  function navegar(direcao: number) {
    const novo = new Date(mes.getFullYear(), mes.getMonth() + direcao, 1, 12);
    setMes(novo);
    selecionar(dataLocal(novo));
  }
  return <Tela topo>
    <Cabecalho titulo="Agenda" descricao="Prazos e aulas no mesmo calendário." />
    <Card>
      <View style={styles.cabecalho}>
        <BotaoIcone icone="chevron-back" label="Mês anterior" onPress={() => navegar(-1)} />
        <Txt tipo="forte" style={styles.centroTexto}>{capitalizar(mesPt.format(mes))}</Txt>
        <BotaoIcone icone="chevron-forward" label="Próximo mês" onPress={() => navegar(1)} />
      </View>
      <View style={visual.calendario}>
        {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((dia, i) => <View key={i} style={visual.cabDia}>
          <Txt tipo="pequeno" cor={cores.suave}>{dia}</Txt></View>)}
        {Array.from({ length: tamanho }, (_, i) => {
          const data = deslocar(primeiro, i);
          const escolhido = data === selecionado;
          const fora = data.slice(0, 7) !== dataLocal(mes).slice(0, 7);
          const qtd = eventosDia(dados, data).length;
          return <Pressable key={data} accessibilityRole="button" accessibilityState={{ selected: escolhido }}
            accessibilityLabel={diaPt.format(new Date(data + 'T12:00:00')) + (data === hoje ? ', hoje' : '') + (qtd ? ', compromissos: ' + qtd : '')}
            onPress={() => { selecionar(data); if (fora) setMes(new Date(data.slice(0, 7) + '-01T12:00:00')); }}
            style={[visual.dia, escolhido && { backgroundColor: cores.botao }, !escolhido && data === hoje && { backgroundColor: cores.baixo }]}>
            <Txt tipo={escolhido ? 'forte' : 'pequeno'} cor={escolhido ? cores.branco : fora ? cores.suave : cores.texto}>{Number(data.slice(-2))}</Txt>
            <View style={[visual.ponto, { backgroundColor: qtd ? escolhido ? cores.heroAcento : cores.primario : cores.transparente }]} />
          </Pressable>;
        })}
      </View>
      <Botao titulo="Hoje" variante="secundario" compacto onPress={() => {
        selecionar(hoje); setMes(new Date(hoje.slice(0, 7) + '-01T12:00:00'));
      }} />
    </Card>
    <Botao titulo="Ver grade semanal" icone="time-outline" variante="secundario" onPress={() => router.push('/grade')} />
    <Secao titulo={capitalizar(diaPt.format(new Date(selecionado + 'T12:00:00')))} />
    {eventos.length ? eventos.map(evento => <EventoCard key={evento.tipo + evento.item.id} evento={evento} />)
      : <EstadoVazio icone="calendar-clear-outline" titulo="Dia livre" texto="Nenhum compromisso cadastrado para esta data." />}
    {proximos.length > 0 && <Secao titulo="Próximos dias" />}
    {proximos.map(dia => <View key={dia.data} style={styles.grupo}>
      <Txt tipo="forte">{capitalizar(diaPt.format(new Date(dia.data + 'T12:00:00')))}</Txt>
      {dia.eventos.map(evento => <EventoCard key={evento.tipo + evento.item.id} evento={evento} />)}
    </View>)}
  </Tela>;
}
export function Grade() {
  const { dados } = useAcademic();
  const { cores } = useTema();
  return <Tela>
    <Cabecalho titulo="Grade semanal" descricao="Horários recorrentes de cada disciplina." acao={<BotaoIcone icone="add" label="Adicionar horário"
      onPress={() => router.push('/aula/nova')} />} />
    {dados.aulas.length === 0 && <EstadoVazio icone="time-outline" titulo="Grade vazia" texto="Adicione um horário para organizar suas aulas." />}
    {DIAS.map(dia => {
      const aulas = dados.aulas.filter(a => a.dia === dia.valor).sort((a, b) => a.inicio.localeCompare(b.inicio));
      return <View key={dia.valor} style={styles.grupo}>
        <Txt tipo="forte">{dia.texto}</Txt>
        {aulas.length ? aulas.map(aula => <EventoCard key={aula.id} evento={{ tipo: 'aula', item: aula, hora: aula.inicio, data: '' }} />)
          : <Txt tipo="pequeno" cor={cores.suave}>Sem aulas</Txt>}
      </View>;
    })}
  </Tela>;
}
function FormAula({ aula, disciplinaInicial }: { aula?: Aula; disciplinaInicial?: string }) {
  const { dados, salvar } = useAcademic();
  const [disciplinaId, setDisciplina] = useState(aula?.disciplinaId ?? disciplinaInicial ?? dados.disciplinas[0]?.id ?? '');
  const [dia, setDia] = useState(aula?.dia ?? 1);
  const [inicio, setInicio] = useState(aula?.inicio ?? '14:00');
  const [fim, setFim] = useState(aula?.fim ?? '15:00');
  const [sala, setSala] = useState(aula?.sala ?? '');
  const op = useOperacao();
  async function enviar() {
    const registro: Aula = { id: aula?.id ?? randomUUID(), disciplinaId, dia, inicio: inicio.trim(), fim: fim.trim(), sala: sala.trim() };
    if (!horaValida(registro.inicio) || !horaValida(registro.fim) || registro.inicio >= registro.fim) {
      throw new Error('Use o formato HH:MM e informe um término posterior ao início.');
    }
    await salvar(atual => {
      if (!atual.disciplinas.some(d => d.id === disciplinaId)) throw new Error('Selecione uma disciplina disponível.');
      const sobreposta = conflito(registro, atual.aulas);
      if (sobreposta) {
        const nome = atual.disciplinas.find(d => d.id === sobreposta.disciplinaId)?.nome;
        throw new Error('Conflito com ' + (nome || 'outra aula') + ' (' + sobreposta.inicio + '–' + sobreposta.fim + ').');
      }
      return { ...atual, aulas: atualizarRegistro(atual.aulas, registro) };
    });
    voltar('/grade');
  }
  if (!dados.disciplinas.length) return <Tela>
    <EstadoVazio icone="library-outline" titulo="Cadastre uma disciplina primeiro" texto="Cada horário precisa estar vinculado a uma disciplina." />
    <Botao titulo="Nova disciplina" onPress={() => router.replace('/editar-disciplina/nova')} />
  </Tela>;
  return <Tela>
    <Cabecalho titulo={aula ? 'Editar horário' : 'Novo horário'} descricao="Este horário se repete toda semana." />
    <Seletor rotulo="Disciplina" valor={disciplinaId} escolher={setDisciplina} itens={dados.disciplinas.map(d => ({ valor: d.id, texto: d.nome }))} />
    <Seletor rotulo="Dia da semana" valor={dia} escolher={setDia} itens={DIAS} />
    <View style={styles.linha}>
      <View style={styles.flex}><Campo rotulo="Início" value={inicio} onChangeText={setInicio} maxLength={5} placeholder="HH:MM" /></View>
      <View style={styles.flex}><Campo rotulo="Término" value={fim} onChangeText={setFim} maxLength={5} placeholder="HH:MM" /></View>
    </View>
    <Campo rotulo="Sala (opcional)" value={sala} onChangeText={setSala} maxLength={60} />
    <Mensagem texto={op.erro} />
    <Botao titulo="Salvar horário" icone="checkmark" ocupado={op.ocupado} onPress={() => void op.executar(enviar)} />
    {aula && <Botao titulo="Excluir horário" icone="trash-outline" variante="perigo" desativado={op.ocupado} onPress={() =>
      confirmar('Excluir horário?', 'Esta aula será removida da grade semanal e da agenda.', () => void op.executar(async () => {
        await salvar(atual => ({ ...atual, aulas: atual.aulas.filter(a => a.id !== aula.id) }));
        voltar('/grade');
      }))} />}
  </Tela>;
}
export function TelaAula() {
  const { id, disciplina } = useLocalSearchParams<{ id: string; disciplina?: string }>();
  const { dados } = useAcademic();
  const aula = dados.aulas.find(a => a.id === id);
  if (!aula && id !== 'nova') return <RegistroAusente tipo="Horário" abas="/grade" />;
  return <FormAula key={id} aula={aula} disciplinaInicial={disciplina} />;
}
const visual = StyleSheet.create({
  calendario: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  cabDia: { width: '14.28%', alignItems: 'center', paddingVertical: spacing.xs },
  dia: { width: '14.28%', minHeight: 44, borderRadius: radius.small, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  ponto: { width: 4, height: 4, borderRadius: radius.round },
});
