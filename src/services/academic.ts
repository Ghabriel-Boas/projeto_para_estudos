import type { Dados, PublicUser } from '../domain/model';
import { carregarDados, salvarDados } from './storage';
import { cancelarDaConta, reconciliar, testarNotificacao } from './notifications';
import { salvarSessao } from './auth';

let fila: Promise<unknown> = Promise.resolve();
let ativa: string | null = null;
function enfileirar<T>(operacao: () => Promise<T>) {
  const resultado = fila.then(operacao);
  fila = resultado.catch(() => undefined);
  return resultado;
}
export function iniciarConta(usuario: PublicUser) {
  return enfileirar(async () => {
    const dados = await carregarDados(usuario);
    ativa = usuario.id;
    return sincronizar(usuario.id, dados, false);
  });
}
export function encerrarConta(usuario: string) {
  return enfileirar(async () => {
    await cancelarDaConta(usuario);
    await salvarSessao(null);
    ativa = null;
  });
}
export function alterarDados(usuario: PublicUser, alterar: (dados: Dados) => Dados, notificacoes?: { solicitar: boolean }) {
  return enfileirar(async () => {
    if (ativa !== usuario.id) throw new Error('A sessão foi encerrada.');
    const atual = await carregarDados(usuario);
    const dados = alterar(atual);
    await salvarDados(usuario.id, dados);
    return notificacoes ? sincronizar(usuario.id, dados, notificacoes.solicitar) : { dados, aviso: undefined };
  });
}
async function sincronizar(usuario: string, dados: Dados, solicitar: boolean) {
  try {
    const { ids, aviso } = await reconciliar(usuario, dados, solicitar);
    if (JSON.stringify(ids) === JSON.stringify(dados.lembretes)) return { dados, aviso };
    const atualizados = { ...dados, lembretes: ids };
    await salvarDados(usuario, atualizados);
    return { dados: atualizados, aviso };
  } catch {
    return { dados, aviso: 'Não foi possível atualizar os lembretes. Use a opção Sincronizar lembretes no perfil.' };
  }
}
export function testarDaConta(usuario: string) {
  return enfileirar(async () => {
    if (ativa !== usuario) throw new Error('A sessão foi encerrada.');
    await testarNotificacao(usuario);
  });
}
