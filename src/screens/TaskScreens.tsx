import { useState } from 'react';
import { FlatList, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { useAcademic } from '../contexts/AcademicContext';
import { CATEGORIAS, LEMBRETES, PRIORIDADES, STATUS, type Tarefa } from '../domain/model';
import { atualizarRegistro, dataBr, dataEntrada, dataLocal, dataValida, estadoTarefa, filtrarTarefas, horaValida, lembreteEm } from '../domain/rules';
import {
  Botao, BotaoIcone, Cabecalho, Campo, Card, EstadoVazio, Mensagem, Seletor, Tela, Txt,
  confirmar, opcoes, styles, useOperacao,
} from '../ui/components';
import { RegistroAusente, Rotulo, TarefaCard, voltar } from '../ui/academic';
import { useTema } from '../ui/theme';

const statusFiltro = ['Pendente', 'Em andamento', 'Concluída', 'Atrasada'];
const lembretes = LEMBRETES.map(l => ({ ...l, texto: l.valor ? l.texto + ' antes' : l.texto }));
export function Tarefas() {
  const { dados, agora } = useAcademic();
  const [busca, setBusca] = useState('');
  const [disciplina, setDisciplina] = useState('');
  const [prioridade, setPrioridade] = useState('');
  const [estado, setEstado] = useState('');
  const [ordem, setOrdem] = useState('Prazo');
  const [filtros, setFiltros] = useState(false);
  const lista = filtrarTarefas(dados.tarefas, { busca, disciplina, prioridade, estado, ordem }, agora.getTime());
  const quantidadeFiltros = Number(!!disciplina) + Number(!!prioridade) + Number(!!estado);
  return <Tela topo rolar={false}>
    <FlatList data={lista} keyExtractor={item => item.id} contentContainerStyle={styles.conteudo}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={<View style={styles.grupo}>
        <Cabecalho titulo="Tarefas" descricao="Organize suas entregas e seus estudos." acao={<BotaoIcone icone="add" label="Nova tarefa"
          onPress={() => router.push('/editar-tarefa/nova')} />} />
        <Campo rotulo="Buscar tarefas" value={busca} onChangeText={setBusca} placeholder="Digite um título ou descrição" />
        <Botao titulo={(filtros ? 'Ocultar filtros' : 'Filtros e ordenação') + (quantidadeFiltros ? ' · ' + quantidadeFiltros : '')}
          icone="options-outline" variante="secundario" compacto onPress={() => setFiltros(a => !a)} />
        {filtros && <Card>
          <Seletor rotulo="Disciplina" valor={disciplina} escolher={setDisciplina} itens={[
            { valor: '', texto: 'Todas' }, ...dados.disciplinas.map(d => ({ valor: d.id, texto: d.nome })),
          ]} />
          <Seletor rotulo="Prioridade" valor={prioridade} escolher={setPrioridade} itens={[{ valor: '', texto: 'Todas' }, ...opcoes(PRIORIDADES)]} />
          <Seletor rotulo="Status" valor={estado} escolher={setEstado} itens={[{ valor: '', texto: 'Todos' }, ...opcoes(statusFiltro)]} />
          <Seletor rotulo="Ordenar por" valor={ordem} escolher={setOrdem} itens={opcoes(['Prazo', 'Prioridade'])} />
          <Botao titulo="Limpar filtros" variante="secundario" compacto onPress={() => { setDisciplina(''); setPrioridade(''); setEstado(''); setOrdem('Prazo'); }} />
        </Card>}
        <Txt tipo="pequeno">{lista.length} {lista.length === 1 ? 'tarefa' : 'tarefas'}</Txt>
      </View>}
      renderItem={({ item }) => <TarefaCard tarefa={item} agora={agora} disciplina={dados.disciplinas.find(d => d.id === item.disciplinaId)} />}
      ListEmptyComponent={<EstadoVazio icone="checkbox-outline" titulo="Nenhuma tarefa encontrada"
        texto={dados.tarefas.length ? 'Experimente mudar a busca ou os filtros.' : 'Toque no botão de adicionar para cadastrar sua primeira tarefa.'} />} />
  </Tela>;
}
function FormTarefa({ tarefa, disciplinaInicial }: { tarefa?: Tarefa; disciplinaInicial?: string }) {
  const { dados, salvar } = useAcademic();
  const [titulo, setTitulo] = useState(tarefa?.titulo ?? '');
  const [descricao, setDescricao] = useState(tarefa?.descricao ?? '');
  const [disciplinaId, setDisciplina] = useState(tarefa?.disciplinaId ?? disciplinaInicial ?? '');
  const [categoria, setCategoria] = useState<Tarefa['categoria']>(tarefa?.categoria ?? 'Trabalho');
  const [prioridade, setPrioridade] = useState<Tarefa['prioridade']>(tarefa?.prioridade ?? 'Média');
  const [status, setStatus] = useState<Tarefa['status']>(tarefa?.status ?? 'Pendente');
  const [data, setData] = useState(dataBr(tarefa?.data ?? dataLocal()));
  const [hora, setHora] = useState(tarefa?.hora ?? '23:59');
  const [lembrete, setLembrete] = useState(tarefa?.lembrete ?? 0);
  const op = useOperacao();
  async function enviar() {
    const dataISO = dataEntrada(data.trim());
    const horaLimpa = hora.trim();
    if (!titulo.trim()) throw new Error('Informe um título.');
    if (!dataValida(dataISO) || !horaValida(horaLimpa)) throw new Error('Informe uma data e um horário válidos, no formato DD/MM/AAAA e HH:MM.');
    const hoje = new Date().toISOString();
    const registro: Tarefa = {
      id: tarefa?.id ?? randomUUID(), titulo: titulo.trim(), descricao: descricao.trim(), disciplinaId,
      categoria, prioridade, status, data: dataISO, hora: horaLimpa, lembrete,
      criadaEm: tarefa?.criadaEm ?? hoje, atualizadaEm: hoje,
      concluidaEm: status === 'Concluída' ? tarefa?.concluidaEm ?? hoje : undefined,
    };
    const instante = lembreteEm(registro);
    if (instante !== null && instante <= Date.now() && (!tarefa || tarefa.lembrete !== lembrete || tarefa.data !== dataISO || tarefa.hora !== horaLimpa || tarefa.status === 'Concluída')) {
      throw new Error('O horário do lembrete já passou. Reduza a antecedência ou selecione Sem lembrete.');
    }
    await salvar(atual => {
      if (disciplinaId && !atual.disciplinas.some(d => d.id === disciplinaId)) throw new Error('Selecione uma disciplina disponível.');
      return { ...atual, tarefas: atualizarRegistro(atual.tarefas, registro) };
    }, { solicitar: instante !== null && instante > Date.now() });
    voltar('/tarefas');
  }
  return <Tela>
    <Cabecalho titulo={tarefa ? 'Editar tarefa' : 'Nova tarefa'} descricao="Defina o prazo e acompanhe seu progresso." />
    <Campo rotulo="Título" value={titulo} onChangeText={setTitulo} maxLength={120} placeholder="Ex.: relatório de laboratório" />
    <Campo rotulo="Descrição" value={descricao} onChangeText={setDescricao} multiline maxLength={1200} />
    <Seletor rotulo="Disciplina" valor={disciplinaId} escolher={setDisciplina} itens={[
      { valor: '', texto: 'Sem disciplina' }, ...dados.disciplinas.map(d => ({ valor: d.id, texto: d.nome })),
    ]} />
    <Seletor rotulo="Categoria" valor={categoria} escolher={setCategoria} itens={opcoes(CATEGORIAS)} />
    <View style={styles.linha}>
      <View style={styles.flex}><Campo rotulo="Data de entrega" value={data} onChangeText={setData} placeholder="DD/MM/AAAA" maxLength={10} /></View>
      <View style={styles.flex}><Campo rotulo="Horário" value={hora} onChangeText={setHora} placeholder="HH:MM" maxLength={5} /></View>
    </View>
    <Seletor rotulo="Prioridade" valor={prioridade} escolher={setPrioridade} itens={opcoes(PRIORIDADES)} />
    <Seletor rotulo="Status" valor={status} escolher={setStatus} itens={opcoes(STATUS)} />
    <Seletor rotulo="Lembrete" valor={lembrete} escolher={setLembrete} itens={lembretes} />
    <Mensagem texto={op.erro} />
    <Botao titulo="Salvar tarefa" icone="checkmark" ocupado={op.ocupado} onPress={() => void op.executar(enviar)} />
  </Tela>;
}
export function EditarTarefa() {
  const { id, disciplina } = useLocalSearchParams<{ id: string; disciplina?: string }>();
  const { dados } = useAcademic();
  const tarefa = dados.tarefas.find(t => t.id === id);
  if (!tarefa && id !== 'nova') return <RegistroAusente tipo="Tarefa" abas="/tarefas" />;
  return <FormTarefa key={id} tarefa={tarefa} disciplinaInicial={disciplina} />;
}
export function DetalhesTarefa() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dados, agora, salvar } = useAcademic();
  const { cores } = useTema();
  const [sucesso, setSucesso] = useState('');
  const op = useOperacao();
  const tarefa = dados.tarefas.find(t => t.id === id);
  if (!tarefa) return <RegistroAusente tipo="Tarefa" abas="/tarefas" />;
  const concluida = tarefa.status === 'Concluída';
  const disciplina = dados.disciplinas.find(d => d.id === tarefa.disciplinaId);
  return <Tela>
    <Cabecalho apoio={tarefa.categoria.toUpperCase()} titulo={tarefa.titulo} />
    <View style={styles.quebrar}><Rotulo texto={estadoTarefa(tarefa, agora.getTime())} /><Rotulo texto={tarefa.prioridade} /></View>
    <Card>
      <Txt tipo="secao">Prazo</Txt>
      <Txt>{dataBr(tarefa.data)} às {tarefa.hora}</Txt>
      <Txt cor={cores.suave}>{disciplina?.nome ?? 'Sem disciplina'}</Txt>
      <Txt cor={cores.suave}>{lembretes.find(l => l.valor === tarefa.lembrete)?.texto ?? 'Sem lembrete'}</Txt>
    </Card>
    {!!tarefa.descricao && <Card><Txt tipo="secao">Descrição</Txt><Txt>{tarefa.descricao}</Txt></Card>}
    <Mensagem texto={op.erro || sucesso} sucesso={!op.erro} />
    <Botao titulo={concluida ? 'Reabrir tarefa' : 'Concluir tarefa'} icone={concluida ? 'refresh' : 'checkmark'} ocupado={op.ocupado} onPress={() =>
      void op.executar(async () => {
        const agoraISO = new Date().toISOString();
        await salvar(atual => ({
          ...atual, tarefas: atual.tarefas.map(t => t.id === id ? {
            ...t, status: concluida ? 'Pendente' : 'Concluída', atualizadaEm: agoraISO, concluidaEm: concluida ? undefined : agoraISO,
          } : t),
        }), { solicitar: false });
        setSucesso(concluida ? 'Tarefa reaberta.' : 'Tarefa concluída.');
      })} />
    <Botao titulo="Editar tarefa" icone="create-outline" variante="secundario" desativado={op.ocupado}
      onPress={() => router.push({ pathname: '/editar-tarefa/[id]', params: { id } })} />
    <Botao titulo="Excluir tarefa" icone="trash-outline" variante="perigo" desativado={op.ocupado} onPress={() =>
      confirmar('Excluir tarefa?', tarefa.titulo + ' será removida da lista e da agenda.', () => void op.executar(async () => {
        await salvar(atual => ({ ...atual, tarefas: atual.tarefas.filter(t => t.id !== id) }), { solicitar: false });
        voltar('/tarefas');
      }))} />
  </Tela>;
}
