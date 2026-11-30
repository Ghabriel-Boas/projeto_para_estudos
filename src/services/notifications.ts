import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { lembreteEm } from '../domain/rules';
import type { Dados } from '../domain/model';

const CANAL = 'unitask-prazos';
export const notificacoesDisponiveis = Platform.OS === 'android' || Platform.OS === 'ios';

if (notificacoesDisponiveis) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
    }),
  });
}
export async function permissaoNotificacoes(solicitar = false) {
  if (!notificacoesDisponiveis) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Prazos acadêmicos', importance: AndroidImportance.HIGH,
    });
  }
  let permissao = await Notifications.getPermissionsAsync();
  if (!permissao.granted && solicitar && permissao.canAskAgain) permissao = await Notifications.requestPermissionsAsync();
  return permissao.granted || permissao.ios?.status === IosAuthorizationStatus.PROVISIONAL;
}
export async function cancelarDaConta(usuario: string) {
  if (!notificacoesDisponiveis) return;
  const agendadas = await Notifications.getAllScheduledNotificationsAsync();
  for (const item of agendadas) {
    if (item.content.data?.unitask === usuario) await Notifications.cancelScheduledNotificationAsync(item.identifier);
  }
}
function agendar(usuario: string, tarefa: string, titulo: string, instante: number, body: string) {
  return Notifications.scheduleNotificationAsync({
    content: { title: titulo, body, sound: 'default', data: { unitask: usuario, tarefa, instante } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(instante), channelId: CANAL },
  });
}
export async function testarNotificacao(usuario: string) {
  if (!notificacoesDisponiveis) throw new Error('O teste está disponível no aplicativo Android ou iOS.');
  if (!await permissaoNotificacoes(true)) throw new Error('Ative as notificações nas configurações do dispositivo.');
  await agendar(usuario, 'teste', 'UniTask · Lembrete de teste', Date.now() + 5000, 'Se você recebeu este aviso, as notificações locais estão funcionando.');
}
export async function reconciliar(usuario: string, dados: Dados, solicitar: boolean) {
  if (!notificacoesDisponiveis) {
    return { ids: {}, aviso: solicitar ? 'Os lembretes são agendados no aplicativo Android ou iOS.' : undefined };
  }
  const agora = Date.now();
  const desejadas = new Map(dados.tarefas.flatMap(tarefa => {
    const instante = lembreteEm(tarefa);
    return dados.notificacoes && instante !== null && instante > agora ? [[tarefa.id, { tarefa, instante }] as const] : [];
  }));
  const permitido = desejadas.size > 0 && await permissaoNotificacoes(solicitar);
  const ids: Record<string, string> = {};
  const agendadas = await Notifications.getAllScheduledNotificationsAsync();
  // A fila nativa é a referência após uma interrupção entre agendar e persistir o ID.
  for (const item of agendadas) {
    const info = item.content.data;
    if (!info?.unitask) continue;
    if (info.unitask === usuario && info.tarefa === 'teste') continue;
    const tarefaId = typeof info.tarefa === 'string' ? info.tarefa : '';
    const desejo = info.unitask === usuario && permitido ? desejadas.get(tarefaId) : undefined;
    if (desejo && !ids[tarefaId] && info.instante === desejo.instante && item.content.title === desejo.tarefa.titulo &&
        item.content.body === desejo.tarefa.categoria + ' · Confira o prazo no UniTask') {
      ids[tarefaId] = item.identifier;
    } else {
      await Notifications.cancelScheduledNotificationAsync(item.identifier);
    }
  }
  if (permitido) {
    for (const [id, { tarefa, instante }] of desejadas) {
      if (!ids[id] && instante > Date.now()) {
        ids[id] = await agendar(usuario, id, tarefa.titulo, instante, tarefa.categoria + ' · Confira o prazo no UniTask');
      }
    }
  }
  return { ids, aviso: desejadas.size && !permitido ? 'Para receber os lembretes, permita as notificações nas configurações do aparelho.' : undefined };
}
