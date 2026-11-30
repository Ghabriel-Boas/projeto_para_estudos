import { useState } from 'react';
import { FlatList, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { randomUUID } from 'expo-crypto';
import { useAcademic } from '../contexts/AcademicContext';
import { DIAS, METODOS, type Avaliacao, type Disciplina } from '../domain/model';
import { atualizarRegistro, dataBr, dataEntrada, dataLocal, dataValida, erroNota, media, normalizar, numero } from '../domain/rules';
import { DisciplinaCard, RegistroAusente, TarefaCard, voltar } from '../ui/academic';
import {
  Botao, BotaoIcone, Cabecalho, Campo, Card, EstadoVazio, Icon, Mensagem, Progresso, Secao,
  Seletor, Tela, Txt, confirmar, opcoes, styles, useOperacao,
} from '../ui/components';
import { coresDisciplina, useTema } from '../ui/theme';

const formatarNota = (valor: number) => valor.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
export function Disciplinas() {
  const { dados } = useAcademic();
  return <Tela topo rolar={false}><FlatList data={dados.disciplinas} keyExtractor={d => d.id}
    contentContainerStyle={styles.conteudo} ListHeaderComponent={<Cabecalho titulo="Disciplinas"
      descricao="Aulas, tarefas e desempenho por matéria." acao={<BotaoIcone icone="add" label="Nova disciplina"
        onPress={() => router.push('/editar-disciplina/nova')} />} />}
    renderItem={({ item }) => <DisciplinaCard disciplina={item} detalhe={[item.professor, item.semestre].filter(Boolean).join(' · ')} />}
    ListEmptyComponent={<EstadoVazio titulo="Nenhuma disciplina" texto="Cadastre uma matéria para acompanhar suas aulas e suas notas." icone="library-outline" />} />
  </Tela>;
}
function FormDisciplina({ disciplina }: { disciplina?: Disciplina }) {
  const { dados, salvar } = useAcademic();
  const [nome, setNome] = useState(disciplina?.nome ?? '');
  const [professor, setProfessor] = useState(disciplina?.professor ?? '');
  const [semestre, setSemestre] = useState(disciplina?.semestre ?? dados.perfil.semestre);
  const [carga, setCarga] = useState(disciplina?.carga ?? '');
  const [sala, setSala] = useState(disciplina?.sala ?? '');
  const [descricao, setDescricao] = useState(disciplina?.descricao ?? '');
  const [cor, setCor] = useState(disciplina?.cor ?? coresDisciplina[0].valor);
  const [minima, setMinima] = useState(String(disciplina?.minima ?? 6));
  const [metodo, setMetodo] = useState<Disciplina['metodo']>(disciplina?.metodo ?? 'Simples');
  const op = useOperacao();
  async function enviar() {
    const mediaMinima = numero(minima);
    if (!nome.trim() || !professor.trim() || !semestre.trim()) throw new Error('Preencha nome, professor e semestre.');
    if (!Number.isFinite(mediaMinima) || mediaMinima > 10) throw new Error('Informe uma média mínima entre zero e dez.');
    if (carga.trim() && (!Number.isFinite(numero(carga)) || numero(carga) <= 0)) throw new Error('Informe uma carga horária maior que zero.');
    const registro: Disciplina = {
      id: disciplina?.id ?? randomUUID(), nome: nome.trim(), professor: professor.trim(), semestre: semestre.trim(),
      carga: carga.trim(), sala: sala.trim(), descricao: descricao.trim(), cor, minima: mediaMinima, metodo,
    };
    await salvar(atual => ({ ...atual, disciplinas: atualizarRegistro(atual.disciplinas, registro) }));
    if (disciplina) voltar('/disciplinas');
    else router.replace({ pathname: '/disciplina/[id]', params: { id: registro.id } });
  }
  return <Tela>
    <Cabecalho titulo={disciplina ? 'Editar disciplina' : 'Nova disciplina'} />
    <Campo rotulo="Nome" value={nome} onChangeText={setNome} maxLength={100} />
    <Campo rotulo="Professor" value={professor} onChangeText={setProfessor} maxLength={100} />
    <Campo rotulo="Semestre" value={semestre} onChangeText={setSemestre} placeholder="Ex.: 2026.2" maxLength={50} />
    <Seletor rotulo="Cor de identificação" valor={cor} escolher={setCor} itens={coresDisciplina} />
    <Campo rotulo="Carga horária em horas (opcional)" value={carga} onChangeText={setCarga} keyboardType="decimal-pad" />
    <Campo rotulo="Sala (opcional)" value={sala} onChangeText={setSala} maxLength={60} />
    <Campo rotulo="Descrição (opcional)" value={descricao} onChangeText={setDescricao} multiline maxLength={1000} />
    <Campo rotulo="Média mínima" value={minima} onChangeText={setMinima} keyboardType="decimal-pad" maxLength={6} />
    <Seletor rotulo="Método de cálculo" valor={metodo} escolher={setMetodo} itens={opcoes(METODOS)} />
    <Mensagem texto={op.erro} />
    <Botao titulo="Salvar disciplina" icone="checkmark" ocupado={op.ocupado} onPress={() => void op.executar(enviar)} />
  </Tela>;
}
export function EditarDisciplina() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dados } = useAcademic();
  const disciplina = dados.disciplinas.find(d => d.id === id);
  if (!disciplina && id !== 'nova') return <RegistroAusente tipo="Disciplina" abas="/disciplinas" />;
  return <FormDisciplina key={id} disciplina={disciplina} />;
}
function Desempenho({ disciplina, avaliacoes }: { disciplina: Disciplina; avaliacoes: Avaliacao[] }) {
  const { cores } = useTema();
  const atual = media(avaliacoes, disciplina.metodo);
  const comNota = avaliacoes.filter(a => normalizar(a) !== null).sort((a, b) => a.data.localeCompare(b.data));
  const pendentes = avaliacoes.length - comNota.length;
  return <Card>
    <Txt tipo="rotulo" cor={cores.primario}>DESEMPENHO ACADÊMICO</Txt>
    <View style={styles.linha}>
      <View style={styles.flex}><Txt tipo="numero">{atual === null ? '—' : formatarNota(atual)}</Txt><Txt cor={cores.suave} tipo="pequeno">Média atual · escala de 0 a 10</Txt></View>
      <View style={styles.flex}><Txt tipo="numero">{formatarNota(disciplina.minima)}</Txt><Txt cor={cores.suave} tipo="pequeno">Média mínima</Txt></View>
    </View>
    <Txt tipo="forte">{comNota.length} de {avaliacoes.length} avaliações com nota</Txt>
    <Progresso valor={avaliacoes.length ? comNota.length / avaliacoes.length * 100 : 0} />
    <Txt tipo="pequeno" cor={cores.suave}>{atual === null ? 'Aguardando a primeira nota.'
      : (atual >= disciplina.minima ? 'No momento, sua média atinge a meta.' : 'No momento, sua média está abaixo da meta.') +
        (pendentes ? ' Avaliações pendentes: ' + pendentes + '.' : '')}</Txt>
    {comNota.length > 0 && <>
      <Txt tipo="forte">Notas por avaliação</Txt>
      {comNota.map(a => {
        const nota = normalizar(a) ?? 0;
        return <View key={a.id} style={styles.grupo}>
          <View style={styles.cabecalho}><Txt tipo="pequeno" style={styles.flex}>{a.nome}</Txt><Txt tipo="forte">{formatarNota(nota)}</Txt></View>
          <Progresso valor={nota * 10} />
        </View>;
      })}
    </>}
  </Card>;
}
export function DetalhesDisciplina() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dados, agora, salvar } = useAcademic();
  const op = useOperacao();
  const disciplina = dados.disciplinas.find(d => d.id === id);
  if (!disciplina) return <RegistroAusente tipo="Disciplina" abas="/disciplinas" />;
  const tarefas = dados.tarefas.filter(t => t.disciplinaId === id);
  const aulas = dados.aulas.filter(a => a.disciplinaId === id);
  const avaliacoes = dados.avaliacoes.filter(a => a.disciplinaId === id).sort((a, b) => a.data.localeCompare(b.data));
  return <Tela>
    <Cabecalho titulo={disciplina.nome} descricao={[disciplina.professor, disciplina.semestre].join(' · ')} acao={<BotaoIcone icone="create-outline"
      label="Editar disciplina" onPress={() => router.push({ pathname: '/editar-disciplina/[id]', params: { id } })} />} />
    {(disciplina.descricao || disciplina.sala || disciplina.carga) && <Card>
      {!!disciplina.descricao && <Txt>{disciplina.descricao}</Txt>}
      {!!disciplina.sala && <Txt>Local: {disciplina.sala}</Txt>}
      {!!disciplina.carga && <Txt>Carga horária: {disciplina.carga} h</Txt>}
    </Card>}
    <Desempenho disciplina={disciplina} avaliacoes={avaliacoes} />
    <Secao titulo="Avaliações" acao="Adicionar" executa={() => router.push({ pathname: '/avaliacao/[id]', params: { id: 'nova', disciplina: id } })} />
    {avaliacoes.length === 0 && <Txt tipo="pequeno">Cadastre uma avaliação para acompanhar suas notas.</Txt>}
    {avaliacoes.map(a => <Card key={a.id} style={styles.linha} onPress={() => router.push({ pathname: '/avaliacao/[id]', params: { id: a.id } })}>
      <Icon nome="clipboard-outline" /><View style={styles.flex}><Txt tipo="forte">{a.nome}</Txt><Txt tipo="pequeno">{dataBr(a.data)} · Peso {a.peso}</Txt></View>
      <Txt tipo="pequeno">{a.nota === null ? 'Pendente' : formatarNota(a.nota) + '/' + formatarNota(a.maxima)}</Txt>
    </Card>)}
    <Secao titulo="Horários" acao="Adicionar" executa={() => router.push({ pathname: '/aula/[id]', params: { id: 'nova', disciplina: id } })} />
    {aulas.length === 0 && <Txt tipo="pequeno">Nenhum horário cadastrado para esta disciplina.</Txt>}
    {aulas.map(a => <Card key={a.id} style={styles.linha} onPress={() => router.push({ pathname: '/aula/[id]', params: { id: a.id } })}>
      <Icon nome="time-outline" /><View style={styles.flex}>
        <Txt tipo="forte">{DIAS.find(d => d.valor === a.dia)?.texto} · {a.inicio}–{a.fim}</Txt>
        {!!a.sala && <Txt tipo="pequeno">{a.sala}</Txt>}
      </View><Icon nome="chevron-forward" tamanho={16} />
    </Card>)}
    <Secao titulo="Tarefas" acao="Adicionar" executa={() => router.push({ pathname: '/editar-tarefa/[id]', params: { id: 'nova', disciplina: id } })} />
    {tarefas.length === 0 && <Txt tipo="pequeno">Nenhuma tarefa vinculada.</Txt>}
    {tarefas.map(t => <TarefaCard key={t.id} tarefa={t} disciplina={disciplina} agora={agora} />)}
    <Mensagem texto={op.erro} />
    <Botao titulo="Excluir disciplina" icone="trash-outline" variante="perigo" ocupado={op.ocupado} onPress={() =>
      confirmar('Excluir disciplina?', `${tarefas.length} tarefa(s) ficarão sem disciplina. ${avaliacoes.length} avaliação(ões) e ${aulas.length} horário(s) serão excluídos.`,
        () => void op.executar(async () => {
          await salvar(atual => ({ ...atual,
            disciplinas: atual.disciplinas.filter(d => d.id !== id),
            aulas: atual.aulas.filter(a => a.disciplinaId !== id),
            avaliacoes: atual.avaliacoes.filter(a => a.disciplinaId !== id),
            tarefas: atual.tarefas.map(t => t.disciplinaId === id ? { ...t, disciplinaId: '', atualizadaEm: new Date().toISOString() } : t),
          }));
          voltar('/disciplinas');
        }))} />
  </Tela>;
}
function FormAvaliacao({ avaliacao, disciplina }: { avaliacao?: Avaliacao; disciplina: Disciplina }) {
  const { salvar } = useAcademic();
  const [nome, setNome] = useState(avaliacao?.nome ?? '');
  const [nota, setNota] = useState(avaliacao?.nota == null ? '' : String(avaliacao.nota));
  const [maxima, setMaxima] = useState(String(avaliacao?.maxima ?? 10));
  const [peso, setPeso] = useState(String(avaliacao?.peso ?? 1));
  const [data, setData] = useState(dataBr(avaliacao?.data ?? dataLocal()));
  const [observacao, setObs] = useState(avaliacao?.observacao ?? '');
  const op = useOperacao();
  async function enviar() {
    const registro: Avaliacao = {
      id: avaliacao?.id ?? randomUUID(), disciplinaId: disciplina.id, nome: nome.trim(), nota: nota.trim() ? numero(nota) : null,
      maxima: numero(maxima), peso: numero(peso), data: dataEntrada(data.trim()), observacao: observacao.trim(),
    };
    if (!registro.nome || !dataValida(registro.data)) throw new Error('Informe um nome e uma data válida.');
    const erro = erroNota(registro.nota, registro.maxima, registro.peso);
    if (erro) throw new Error(erro);
    await salvar(atual => {
      if (!atual.disciplinas.some(d => d.id === disciplina.id)) throw new Error('A disciplina foi removida.');
      return { ...atual, avaliacoes: atualizarRegistro(atual.avaliacoes, registro) };
    });
    voltar('/disciplinas');
  }
  return <Tela>
    <Cabecalho titulo={avaliacao ? 'Editar avaliação' : 'Nova avaliação'} descricao={disciplina.nome} />
    <Campo rotulo="Nome da avaliação" value={nome} onChangeText={setNome} maxLength={100} />
    <Campo rotulo="Data" value={data} onChangeText={setData} placeholder="DD/MM/AAAA" maxLength={10} />
    <Campo rotulo="Nota obtida" dica="Deixe em branco se a nota ainda não saiu." value={nota} onChangeText={setNota} keyboardType="decimal-pad" />
    <View style={styles.linha}>
      <View style={styles.flex}><Campo rotulo="Nota máxima" value={maxima} onChangeText={setMaxima} keyboardType="decimal-pad" /></View>
      <View style={styles.flex}><Campo rotulo="Peso" value={peso} onChangeText={setPeso} keyboardType="decimal-pad" /></View>
    </View>
    <Campo rotulo="Observação (opcional)" value={observacao} onChangeText={setObs} multiline maxLength={1000} />
    <Mensagem texto={op.erro} />
    <Botao titulo="Salvar avaliação" icone="checkmark" ocupado={op.ocupado} onPress={() => void op.executar(enviar)} />
    {avaliacao && <Botao titulo="Excluir avaliação" variante="perigo" icone="trash-outline" desativado={op.ocupado} onPress={() =>
      confirmar('Excluir avaliação?', 'A média será recalculada ao remover esta avaliação.', () => void op.executar(async () => {
        await salvar(atual => ({ ...atual, avaliacoes: atual.avaliacoes.filter(a => a.id !== avaliacao.id) }));
        voltar('/disciplinas');
      }))} />}
  </Tela>;
}
export function TelaAvaliacao() {
  const params = useLocalSearchParams<{ id: string; disciplina?: string }>();
  const { dados } = useAcademic();
  const avaliacao = dados.avaliacoes.find(a => a.id === params.id);
  const disciplina = dados.disciplinas.find(d => d.id === (avaliacao?.disciplinaId ?? params.disciplina));
  if (!disciplina || (!avaliacao && params.id !== 'nova')) return <RegistroAusente tipo="Avaliação" abas="/disciplinas" />;
  return <FormAvaliacao key={params.id} avaliacao={avaliacao} disciplina={disciplina} />;
}
