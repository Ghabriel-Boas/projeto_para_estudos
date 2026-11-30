import test from 'node:test';
import assert from 'node:assert/strict';
import {
  atrasada, conflito, dataEntrada, dataValida, deslocar, emailValido, erroNota, filtrarTarefas,
  horaValida, lembreteEm, media, numero, senhaValida,
} from '../src/domain/rules.ts';
import { dadosIniciais, removerExemplos } from '../src/domain/demo.ts';
import { eventosDia } from '../src/domain/calendar.ts';

const tarefa = {
  id: 't1', titulo: 'Revisão de cálculo', descricao: 'Limites', disciplinaId: 'a',
  categoria: 'Estudo', data: '2026-11-30', hora: '10:00', prioridade: 'Baixa',
  status: 'Pendente', criadaEm: '', atualizadaEm: '', lembrete: 10,
};
const nota = {
  id: 'n1', disciplinaId: 'a', nome: 'Prova', nota: 15, maxima: 20, peso: 2,
  data: '2026-11-30', observacao: '',
};
const aula = { id: 'a1', disciplinaId: 'a', dia: 1, inicio: '10:00', fim: '11:00', sala: '' };

test('normaliza notas e calcula médias simples e ponderadas', () => {
  const notas = [nota, { ...nota, nota: 10, maxima: 10, peso: 3 }];
  assert.equal(media(notas, 'Simples'), 8.75);
  assert.equal(media(notas, 'Ponderada'), 9);
});
test('mantém zero, ignora avaliações pendentes e trata pesos inválidos', () => {
  assert.equal(media([{ ...nota, nota: 0 }], 'Simples'), 0);
  assert.equal(media([{ ...nota, nota: null }, { ...nota, peso: 0 }], 'Ponderada'), null);
  assert.equal(media([], 'Simples'), null);
  assert.ok(erroNota(5, 0, 1));
  assert.ok(erroNota(21, 20, 1));
  assert.ok(erroNota(10, 20, Infinity));
  assert.equal(erroNota(5, 20, 1), undefined);
});
test('valida datas reais, formato brasileiro, números decimais e horário', () => {
  assert.equal(dataEntrada('29/02/2024'), '2024-02-29');
  assert.ok(dataValida('2024-02-29'));
  assert.equal(dataValida('2026-02-29'), false);
  assert.equal(dataValida('2026-04-31'), false);
  assert.equal(deslocar('2026-12-31', 1), '2027-01-01');
  assert.equal(horaValida('24:00'), false);
  assert.equal(horaValida('07:05'), true);
  assert.equal(numero(' 7,5 '), 7.5);
  assert.ok(Number.isNaN(numero('')));
});
test('valida formato de e-mail e limites da senha', () => {
  assert.ok(emailValido(' nome@exemplo.com '));
  assert.equal(emailValido('nome@exemplo'), false);
  assert.equal(senhaValida('1234567'), false);
  assert.equal(senhaValida('12345678'), true);
  assert.equal(senhaValida('a'.repeat(129)), false);
});
test('limite de atraso, conclusão e antecedência de lembrete', () => {
  const instante = new Date('2026-11-30T10:00:00').getTime();
  assert.equal(atrasada(tarefa, instante), false);
  assert.equal(atrasada(tarefa, instante + 1), true);
  assert.equal(atrasada({ ...tarefa, status: 'Concluída' }, instante + 1), false);
  assert.equal(lembreteEm(tarefa), instante - 600_000);
  assert.equal(lembreteEm({ ...tarefa, status: 'Concluída' }), null);
});
test('combina filtros, remove acentos da busca e ordena por prioridade', () => {
  const alta = { ...tarefa, id: 't2', prioridade: 'Alta', hora: '11:00' };
  const concluida = { ...tarefa, id: 't3', status: 'Concluída' };
  const outra = { ...tarefa, id: 't4', disciplinaId: 'b' };
  const itens = filtrarTarefas([outra, concluida, tarefa, alta], {
    busca: 'calculo', disciplina: 'a', prioridade: '', estado: 'Atrasada', ordem: 'Prioridade',
  }, new Date('2026-11-30T12:00:00').getTime());
  assert.deepEqual(itens.map(item => item.id), ['t2', 't1']);
});
test('detecta sobreposição de aulas, mas permite horários consecutivos e edição', () => {
  assert.equal(conflito(aula, [{ ...aula, id: 'a2', inicio: '10:59' }])?.id, 'a2');
  assert.equal(conflito(aula, [{ ...aula, id: 'a2', inicio: '11:00', fim: '12:00' }]), undefined);
  assert.equal(conflito(aula, [aula, { ...aula, id: 'a3', dia: 2 }]), undefined);
});
test('integra avaliações, tarefas e horários recorrentes no mesmo dia', () => {
  const dados = dadosIniciais({ id: 'pessoa', nome: 'Pessoa', email: 'teste@exemplo.app' });
  dados.tarefas = [tarefa]; dados.avaliacoes = [nota]; dados.aulas = [aula];
  assert.deepEqual(eventosDia(dados, '2026-11-30').map(e => e.tipo), ['avaliacao', 'tarefa', 'aula']);
  assert.deepEqual(eventosDia(dados, '2026-12-07').map(e => e.tipo), ['aula']);
});
test('limpeza da demonstração preserva horários e notas criados pelo estudante', () => {
  const dados = dadosIniciais({ id: 'demonstracao', nome: 'Alex', email: 'demo@unitask.app' });
  dados.aulas.push({ ...aula, id: 'aula-nova', disciplinaId: 'disc-0' });
  dados.avaliacoes.push({ ...nota, id: 'nota-nova', disciplinaId: 'disc-1' });
  dados.tarefas.push({ ...tarefa, id: 'tarefa-nova', disciplinaId: 'disc-2' });
  const limpos = removerExemplos(dados);
  assert.deepEqual(limpos.disciplinas.map(d => d.id), ['disc-0', 'disc-1']);
  assert.deepEqual(limpos.tarefas.map(t => t.disciplinaId), ['']);
  assert.equal(limpos.aulas.length, 1);
  assert.equal(limpos.avaliacoes.length, 1);
  assert.equal(limpos.exemplos, undefined);
});
