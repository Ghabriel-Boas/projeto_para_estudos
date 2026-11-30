import type { Aula, Avaliacao, Tarefa } from './model';

export function dataLocal(data = new Date()) {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}
export function deslocar(data: string, dias: number) {
  const nova = new Date(data + 'T12:00:00');
  nova.setDate(nova.getDate() + dias);
  return dataLocal(nova);
}
export function dataValida(valor: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(valor) && dataLocal(new Date(valor + 'T12:00:00')) === valor;
}
export const horaValida = (valor: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(valor);
export const dataBr = (valor: string) => valor.split('-').reverse().join('/');
export const dataEntrada = (valor: string) => valor.includes('/') ? valor.split('/').reverse().join('-') : valor;
export const prazo = (tarefa: Pick<Tarefa, 'data' | 'hora'>) => new Date(`${tarefa.data}T${tarefa.hora}:00`).getTime();
export const atrasada = (tarefa: Tarefa, agora = Date.now()) => tarefa.status !== 'Concluída' && prazo(tarefa) < agora;
export const estadoTarefa = (tarefa: Tarefa, agora = Date.now()) => atrasada(tarefa, agora) ? 'Atrasada' : tarefa.status;
export const emailValido = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
export const senhaValida = (senha: string) => senha.length >= 8 && senha.length <= 128;
export function numero(valor: string) {
  return /^\d+([.,]\d+)?$/.test(valor.trim()) ? Number(valor.trim().replace(',', '.')) : NaN;
}
export function erroNota(nota: number | null, maxima: number, peso: number) {
  if (!Number.isFinite(maxima) || maxima <= 0) return 'Informe uma nota máxima maior que zero.';
  if (!Number.isFinite(peso) || peso <= 0) return 'Informe um peso maior que zero.';
  if (nota !== null && (!Number.isFinite(nota) || nota < 0 || nota > maxima)) return 'A nota deve ficar entre zero e a nota máxima.';
}
export function normalizar(avaliacao: Avaliacao) {
  if (avaliacao.nota === null || erroNota(avaliacao.nota, avaliacao.maxima, avaliacao.peso)) return null;
  return (avaliacao.nota / avaliacao.maxima) * 10;
}
export function media(avaliacoes: Avaliacao[], metodo: 'Simples' | 'Ponderada') {
  let pontos = 0;
  let total = 0;
  for (const avaliacao of avaliacoes) {
    const nota = normalizar(avaliacao);
    if (nota === null) continue;
    const peso = metodo === 'Simples' ? 1 : avaliacao.peso;
    pontos += nota * peso;
    total += peso;
  }
  return total && Number.isFinite(pontos) && Number.isFinite(total) ? pontos / total : null;
}
export function conflito(aula: Aula, aulas: Aula[]) {
  return aulas.find(outra => aula.id !== outra.id && aula.dia === outra.dia && aula.inicio < outra.fim && aula.fim > outra.inicio);
}
export const normalizarBusca = (valor: string) => valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function filtrarTarefas(tarefas: Tarefa[], opcoes: {
  busca: string; disciplina: string; prioridade: string; estado: string; ordem: string;
}, agora = Date.now()) {
  const pesos = { Alta: 3, Média: 2, Baixa: 1 };
  const busca = normalizarBusca(opcoes.busca.trim());
  return tarefas.filter(tarefa =>
    normalizarBusca(tarefa.titulo + ' ' + tarefa.descricao).includes(busca) &&
    (!opcoes.disciplina || tarefa.disciplinaId === opcoes.disciplina) &&
    (!opcoes.prioridade || tarefa.prioridade === opcoes.prioridade) &&
    (!opcoes.estado || estadoTarefa(tarefa, agora) === opcoes.estado)
  ).sort((a, b) =>
    (opcoes.ordem === 'Prioridade' ? pesos[b.prioridade] - pesos[a.prioridade] : 0) || prazo(a) - prazo(b));
}
export function lembreteEm(tarefa: Tarefa) {
  return tarefa.status === 'Concluída' || !tarefa.lembrete ? null : prazo(tarefa) - tarefa.lembrete * 60_000;
}
export function atualizarRegistro<T extends { id: string }>(itens: T[], item: T) {
  return itens.some(registro => registro.id === item.id)
    ? itens.map(registro => registro.id === item.id ? item : registro)
    : [...itens, item];
}
