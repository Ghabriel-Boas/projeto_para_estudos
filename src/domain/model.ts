export const APP_NAME = 'UniTask';
export const DEMO = { id: 'demonstracao', email: 'demo@unitask.app', senha: 'UniTask123', nome: 'Alex Martins' };
export const CATEGORIAS = ['Trabalho', 'Prova', 'Exercício', 'Estudo', 'Projeto', 'Atividade complementar', 'Outros'] as const;
export const PRIORIDADES = ['Baixa', 'Média', 'Alta'] as const;
export const STATUS = ['Pendente', 'Em andamento', 'Concluída'] as const;
export const METODOS = ['Simples', 'Ponderada'] as const;
export const TEMAS = ['Automático', 'Claro', 'Escuro'] as const;
export const LEMBRETES = [
  { valor: 0, texto: 'Sem lembrete' }, { valor: 10, texto: '10 minutos' },
  { valor: 30, texto: '30 minutos' }, { valor: 60, texto: '1 hora' },
  { valor: 1440, texto: '1 dia' }, { valor: 10080, texto: '1 semana' },
];
export const DIAS = [
  { valor: 1, texto: 'Segunda' }, { valor: 2, texto: 'Terça' }, { valor: 3, texto: 'Quarta' },
  { valor: 4, texto: 'Quinta' }, { valor: 5, texto: 'Sexta' }, { valor: 6, texto: 'Sábado' }, { valor: 0, texto: 'Domingo' },
];
export type PublicUser = { id: string; nome: string; email: string };
export type Perfil = { nome: string; instituicao: string; curso: string; semestre: string; foto?: string };
export type Tarefa = {
  id: string; titulo: string; descricao: string; disciplinaId: string; categoria: typeof CATEGORIAS[number];
  data: string; hora: string; prioridade: typeof PRIORIDADES[number]; status: typeof STATUS[number];
  criadaEm: string; atualizadaEm: string; concluidaEm?: string; lembrete: number;
};
export type Disciplina = {
  id: string; nome: string; professor: string; cor: string; semestre: string; carga: string;
  sala: string; descricao: string; minima: number; metodo: typeof METODOS[number];
};
export type Aula = { id: string; disciplinaId: string; dia: number; inicio: string; fim: string; sala: string };
export type Avaliacao = {
  id: string; disciplinaId: string; nome: string; nota: number | null; maxima: number; peso: number;
  data: string; observacao: string;
};
export type Dados = {
  versao: 1; perfil: Perfil; notificacoes: boolean; tarefas: Tarefa[]; disciplinas: Disciplina[];
  aulas: Aula[]; avaliacoes: Avaliacao[]; lembretes: Record<string, string>;
  exemplos?: { tarefas: string[]; disciplinas: string[]; aulas: string[]; avaliacoes: string[] };
};
