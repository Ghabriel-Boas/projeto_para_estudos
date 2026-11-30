import AsyncStorage from '@react-native-async-storage/async-storage';
import { CATEGORIAS, METODOS, PRIORIDADES, STATUS, type Dados, type PublicUser } from '../domain/model';
import { dadosIniciais } from '../domain/demo';
import { dataValida, horaValida, erroNota } from '../domain/rules';

export const chave = (nome: string) => 'unitask:' + nome;
export async function lerJSON<T>(nome: string): Promise<T | null> {
  try {
    const texto = await AsyncStorage.getItem(chave(nome));
    if (texto === null) return null;
    const valor: T | null = JSON.parse(texto);
    if (valor === null) throw new Error('Dados locais inválidos.');
    return valor;
  } catch {
    throw new Error('Não foi possível ler os dados locais. Tente novamente.');
  }
}
export async function gravarJSON(nome: string, valor: unknown) {
  try {
    await AsyncStorage.setItem(chave(nome), JSON.stringify(valor));
  } catch {
    throw new Error('Não foi possível salvar os dados locais. Tente novamente.');
  }
}
const texto = (valor: unknown) => typeof valor === 'string';
const campos = (obj: object, nomes: string[]) => nomes.every(nome => texto((obj as Record<string, unknown>)[nome]));
const lista = (itens: unknown) => Array.isArray(itens) && itens.every(item => item && typeof item === 'object' && texto(item.id));
function dadosValidos(dados: Dados) {
  return dados.versao === 1 && dados.perfil && campos(dados.perfil, ['nome', 'instituicao', 'curso', 'semestre']) &&
    (dados.perfil.foto === undefined || texto(dados.perfil.foto)) && typeof dados.notificacoes === 'boolean' &&
    dados.lembretes && typeof dados.lembretes === 'object' && !Array.isArray(dados.lembretes) &&
    Object.values(dados.lembretes).every(texto) &&
    (!dados.exemplos || ['tarefas', 'disciplinas', 'aulas', 'avaliacoes'].every(nome => {
      const ids = dados.exemplos?.[nome as keyof NonNullable<Dados['exemplos']>];
      return Array.isArray(ids) && ids.every(texto);
    })) &&
    lista(dados.tarefas) && lista(dados.disciplinas) && lista(dados.avaliacoes) && lista(dados.aulas) &&
    dados.disciplinas.every(d => campos(d, ['nome', 'cor', 'professor', 'semestre', 'carga', 'sala', 'descricao']) &&
      METODOS.includes(d.metodo) && Number.isFinite(d.minima) && d.minima >= 0 && d.minima <= 10) &&
    dados.tarefas.every(t => campos(t, ['titulo', 'descricao', 'disciplinaId', 'criadaEm', 'atualizadaEm']) &&
      CATEGORIAS.includes(t.categoria) && PRIORIDADES.includes(t.prioridade) && STATUS.includes(t.status) &&
      (t.concluidaEm === undefined || texto(t.concluidaEm)) &&
      texto(t.data) && texto(t.hora) && dataValida(t.data) && horaValida(t.hora) && Number.isFinite(t.lembrete) &&
      (!t.disciplinaId || dados.disciplinas.some(d => d.id === t.disciplinaId))) &&
    dados.aulas.every(a => Number.isInteger(a.dia) && a.dia >= 0 && a.dia <= 6 && texto(a.sala) &&
      horaValida(a.inicio) && horaValida(a.fim) && a.inicio < a.fim && dados.disciplinas.some(d => d.id === a.disciplinaId)) &&
    dados.avaliacoes.every(a => campos(a, ['nome', 'data', 'observacao']) && dataValida(a.data) &&
      !erroNota(a.nota, a.maxima, a.peso) && dados.disciplinas.some(d => d.id === a.disciplinaId));
}
export async function carregarDados(usuario: PublicUser) {
  const encontrados = await lerJSON<Dados>('dados:' + usuario.id);
  if (encontrados !== null) {
    if (!dadosValidos(encontrados)) throw new Error('Os dados locais estão incompatíveis ou corrompidos. Eles foram preservados.');
    return encontrados;
  }
  const dados = dadosIniciais(usuario);
  await salvarDados(usuario.id, dados);
  return dados;
}
export const salvarDados = (id: string, dados: Dados) => gravarJSON('dados:' + id, dados);
