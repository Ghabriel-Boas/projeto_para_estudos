import type { Aula, Avaliacao, Dados, Tarefa } from './model';
import { dataLocal, deslocar } from './rules';

export type Evento =
  | { tipo: 'tarefa'; item: Tarefa; data: string; hora: string }
  | { tipo: 'aula'; item: Aula; data: string; hora: string }
  | { tipo: 'avaliacao'; item: Avaliacao; data: string; hora: string };
export function eventosDia(dados: Dados, data: string): Evento[] {
  const dia = new Date(data + 'T12:00:00').getDay();
  const eventos: Evento[] = [
    ...dados.tarefas.filter(item => item.data === data).map(item => ({ tipo: 'tarefa' as const, item, data, hora: item.hora })),
    ...dados.aulas.filter(item => item.dia === dia).map(item => ({ tipo: 'aula' as const, item, data, hora: item.inicio })),
    ...dados.avaliacoes.filter(item => item.data === data).map(item => ({ tipo: 'avaliacao' as const, item, data, hora: '' })),
  ];
  return eventos.sort((a, b) => a.hora.localeCompare(b.hora));
}
export function proximasAulas(dados: Dados, agora: Date, limite = 3) {
  const hoje = dataLocal(agora);
  const eventos: (Evento & { tipo: 'aula' })[] = [];
  for (let i = 0; i <= 7 && eventos.length < limite; i++) {
    eventos.push(...eventosDia(dados, deslocar(hoje, i)).filter((e): e is Evento & { tipo: 'aula' } =>
      e.tipo === 'aula' && new Date(e.data + 'T' + e.hora).getTime() >= agora.getTime()));
  }
  return eventos.slice(0, limite);
}
