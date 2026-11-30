import { DEMO, type Dados, type Disciplina, type PublicUser, type Tarefa } from './model';
import { dataLocal, deslocar } from './rules';

export function dadosIniciais(usuario: PublicUser): Dados {
  const dados: Dados = {
    versao: 1, perfil: { nome: usuario.nome, instituicao: '', curso: '', semestre: '' },
    notificacoes: true, tarefas: [], disciplinas: [], avaliacoes: [], aulas: [], lembretes: {},
  };
  if (usuario.id !== DEMO.id) return dados;
  const hoje = dataLocal();
  const agora = new Date().toISOString();
  dados.perfil = { ...dados.perfil, instituicao: 'Instituto Horizonte', curso: 'Engenharia da Computação', semestre: '3º semestre' };
  const disciplinas = [
    ['Cálculo', 'Lúcia Andrade', 'violeta', 'B-12'],
    ['Programação', 'Daniel Lima', 'menta', 'Lab 2'],
    ['Banco de Dados', 'Bianca Freitas', 'azul', 'Lab 1'],
    ['Estruturas de Dados', 'Rafaela Martins', 'rosa', 'A-08'],
    ['Desenvolvimento Mobile', 'Bruno Costa', 'ambar', 'Lab 3'],
  ];
  dados.disciplinas = disciplinas.map(([nome, professor, cor, sala], i): Disciplina => ({
    id: 'disc-' + i, nome, professor, cor, sala, semestre: '3º semestre', carga: '60', descricao: '', minima: 6,
    metodo: i === 0 ? 'Ponderada' : 'Simples',
  }));
  const tarefas: [string, number, number, Tarefa['categoria'], Tarefa['prioridade'], Tarefa['status']][] = [
    ['Prova de derivadas', 0, 1, 'Prova', 'Alta', 'Pendente'],
    ['Modelo entidade-relacionamento', 2, 2, 'Trabalho', 'Alta', 'Em andamento'],
    ['Protótipo do aplicativo', 4, 4, 'Projeto', 'Média', 'Pendente'],
    ['Lista de vetores', 1, -2, 'Exercício', 'Média', 'Pendente'],
    ['Revisão de funções', 0, 0, 'Estudo', 'Baixa', 'Concluída'],
    ['Implementar pilha', 3, 0, 'Exercício', 'Média', 'Concluída'],
    ['Relatório da prática', 4, 3, 'Trabalho', 'Média', 'Pendente'],
  ];
  dados.tarefas = tarefas.map(([titulo, d, dias, categoria, prioridade, status], i) => ({
    id: 'tarefa-' + i, titulo, disciplinaId: 'disc-' + d, data: deslocar(hoje, dias), hora: '18:00',
    categoria, prioridade, status, descricao: 'Atividade de exemplo para explorar o UniTask.',
    criadaEm: agora, atualizadaEm: agora, concluidaEm: status === 'Concluída' ? agora : undefined, lembrete: 0,
  }));
  dados.aulas = dados.disciplinas.map((disc, i) => ({
    id: 'aula-' + i, disciplinaId: disc.id, dia: i + 1, inicio: '14:40', fim: '16:10', sala: disc.sala,
  }));
  dados.avaliacoes = [
    { id: 'nota-0', disciplinaId: 'disc-0', nome: 'Lista de limites', nota: 8.5, maxima: 10, peso: 1, data: deslocar(hoje, -10), observacao: '' },
    { id: 'nota-1', disciplinaId: 'disc-0', nome: 'Prova de funções', nota: 17, maxima: 20, peso: 2, data: deslocar(hoje, -5), observacao: '' },
    { id: 'nota-2', disciplinaId: 'disc-0', nome: 'Prova de derivadas', nota: null, maxima: 10, peso: 3, data: deslocar(hoje, 1), observacao: '' },
  ];
  dados.exemplos = {
    tarefas: dados.tarefas.map(t => t.id), disciplinas: dados.disciplinas.map(d => d.id),
    aulas: dados.aulas.map(a => a.id), avaliacoes: dados.avaliacoes.map(a => a.id),
  };
  return dados;
}

export function removerExemplos(dados: Dados): Dados {
  const exemplos = dados.exemplos;
  if (!exemplos) return dados;
  const aulas = dados.aulas.filter(a => !exemplos.aulas.includes(a.id));
  const avaliacoes = dados.avaliacoes.filter(a => !exemplos.avaliacoes.includes(a.id));
  const disciplinas = dados.disciplinas.filter(d => !exemplos.disciplinas.includes(d.id) ||
    aulas.some(a => a.disciplinaId === d.id) || avaliacoes.some(a => a.disciplinaId === d.id));
  const tarefas = dados.tarefas.filter(t => !exemplos.tarefas.includes(t.id)).map(t =>
    t.disciplinaId && !disciplinas.some(d => d.id === t.disciplinaId) ? { ...t, disciplinaId: '' } : t);
  return { ...dados, exemplos: undefined, aulas, avaliacoes, disciplinas, tarefas };
}
