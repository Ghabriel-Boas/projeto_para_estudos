import { useRef, useState, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator, Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView,
  StyleSheet, Text, TextInput, View, type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useIsFocused } from 'expo-router';
import { radius, spacing, tipos, useTema } from './theme';
import { uriFoto } from '../services/photo';

export type Icone = ComponentProps<typeof Ionicons>['name'];
export const iconesCategoria: Record<string, Icone> = {
  Prova: 'clipboard-outline', Trabalho: 'document-text-outline', Estudo: 'book-outline',
  Projeto: 'layers-outline', Exercício: 'pencil-outline', 'Atividade complementar': 'sparkles-outline', Outros: 'flag-outline',
};
export function Icon({ nome, tamanho = 22, cor }: { nome: Icone; tamanho?: number; cor?: string }) {
  const { cores } = useTema();
  return <Ionicons aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" name={nome} size={tamanho} color={cor ?? cores.primario} />;
}
export function Txt({ children, tipo = 'corpo', cor, style, linhas }: {
  children: ReactNode; tipo?: keyof typeof tipos; cor?: string; style?: StyleProp<TextStyle>; linhas?: number;
}) {
  const { cores } = useTema();
  return <Text accessibilityRole={tipo === 'titulo' || tipo === 'secao' ? 'header' : undefined} numberOfLines={linhas} style={[tipos[tipo], { color: cor ?? cores.texto }, style]}>{children}</Text>;
}
export function Carregando({ texto = 'Carregando…' }: { texto?: string }) {
  const { cores } = useTema();
  return <View style={[styles.central, { backgroundColor: cores.fundo }]} accessibilityLiveRegion="polite">
    <ActivityIndicator color={cores.primario} size="large" /><Txt cor={cores.suave}>{texto}</Txt>
  </View>;
}
type TelaProps = { children: ReactNode; rolar?: boolean; topo?: boolean };
export function Tela(props: TelaProps) {
  const focada = useIsFocused();
  return <TelaBase {...props} focada={focada} />;
}
export function TelaBase({ children, rolar = true, topo = false, focada = true }: TelaProps & { focada?: boolean }) {
  const { cores } = useTema();
  return <SafeAreaView aria-hidden={!focada} accessibilityElementsHidden={!focada}
    importantForAccessibility={focada ? 'auto' : 'no-hide-descendants'}
    style={[styles.flex, { backgroundColor: cores.fundo }, Platform.OS === 'web' && !focada && styles.oculto]} edges={topo ? ['top', 'left', 'right'] : ['left', 'right', 'bottom']}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {rolar ? <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.conteudo}>{children}</ScrollView>
        : <View style={styles.flex}>{children}</View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}
export function Cabecalho({ apoio, titulo, descricao, acao }: { apoio?: string; titulo: string; descricao?: string; acao?: ReactNode }) {
  const { cores } = useTema();
  return <View style={styles.cabecalho}>
    <View style={styles.flex}>
      {apoio && <Txt tipo="rotulo" cor={cores.primario}>{apoio}</Txt>}
      <Txt tipo="titulo">{titulo}</Txt>
      {descricao && <Txt tipo="pequeno" cor={cores.suave}>{descricao}</Txt>}
    </View>
    {acao}
  </View>;
}
export function Secao({ titulo, acao, executa }: { titulo: string; acao?: string; executa?: () => void }) {
  const { cores } = useTema();
  return <View style={styles.cabecalho}><Txt tipo="secao" style={styles.flex}>{titulo}</Txt>
    {acao && <Pressable accessibilityRole="button" style={styles.acaoSecao} onPress={executa}>
      <Txt tipo="pequeno" cor={cores.primario} style={styles.negrito}>{acao}</Txt><Icon nome="chevron-forward" tamanho={15} />
    </Pressable>}
  </View>;
}
export function Card({ children, style, onPress, label }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  const { cores } = useTema();
  const visual = [styles.card, { backgroundColor: cores.card, borderColor: cores.borda }, style];
  if (onPress) return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={({ pressed }) => [...visual, pressed && styles.pressionado]}>{children}</Pressable>;
  return <View style={visual}>{children}</View>;
}
export function Botao({ titulo, onPress, icone, variante = 'primario', ocupado, desativado, compacto }: {
  titulo: string; onPress: () => void; icone?: Icone; variante?: 'primario' | 'secundario' | 'perigo';
  ocupado?: boolean; desativado?: boolean; compacto?: boolean;
}) {
  const { cores } = useTema();
  const cor = variante === 'primario' ? cores.branco : variante === 'perigo' ? cores.erro : cores.primario;
  const fundo = variante === 'primario' ? cores.botao : variante === 'perigo' ? cores.erroFundo : cores.baixo;
  return <Pressable accessibilityRole="button" accessibilityLabel={titulo} accessibilityState={{ disabled: !!desativado || !!ocupado, busy: !!ocupado }}
    disabled={desativado || ocupado} onPress={onPress} style={({ pressed }) => [styles.botao, compacto && styles.compacto,
      { backgroundColor: fundo }, (pressed || desativado || ocupado) && styles.pressionado]}>
    {ocupado ? <ActivityIndicator color={cor} /> : icone && <Icon nome={icone} cor={cor} tamanho={19} />}
    <Txt tipo={compacto ? 'pequeno' : 'forte'} cor={cor}>{titulo}</Txt>
  </Pressable>;
}
export function BotaoIcone({ icone, label, onPress }: { icone: Icone; label: string; onPress: () => void }) {
  const { cores } = useTema();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) =>
    [styles.botaoIcone, { backgroundColor: cores.baixo }, pressed && styles.pressionado]}>
    <Icon nome={icone} />
  </Pressable>;
}
export function Campo({ rotulo, dica, senha, ...props }: ComponentProps<typeof TextInput> & { rotulo: string; dica?: string; senha?: boolean }) {
  const { cores } = useTema();
  const [visivel, setVisivel] = useState(false);
  return <View style={styles.campoGrupo}>
    <Txt tipo="forte">{rotulo}</Txt>
    <View style={[styles.campoBorda, { backgroundColor: cores.card, borderColor: cores.borda }]}>
      <TextInput {...props} accessibilityLabel={rotulo} placeholderTextColor={cores.suave}
        secureTextEntry={senha && !visivel} style={[styles.campo, { color: cores.texto }, props.multiline && styles.multi, props.style]} />
      {senha && <Pressable accessibilityRole="button" accessibilityLabel={visivel ? 'Ocultar senha' : 'Mostrar senha'}
        style={styles.olho} onPress={() => setVisivel(v => !v)}><Icon nome={visivel ? 'eye-off-outline' : 'eye-outline'} /></Pressable>}
    </View>
    {dica && <Txt tipo="pequeno" cor={cores.suave}>{dica}</Txt>}
  </View>;
}
export type Opcao<T> = { valor: T; texto: string };
export const opcoes = <T extends string>(itens: readonly T[]): Opcao<T>[] => itens.map(valor => ({ valor, texto: valor }));
export function Seletor<T extends string | number>({ rotulo, valor, itens, escolher }: {
  rotulo: string; valor: T; itens: readonly Opcao<T>[]; escolher: (valor: T) => void;
}) {
  const { cores } = useTema();
  const [aberto, setAberto] = useState(false);
  const selecionado = itens.find(item => item.valor === valor);
  return <View style={styles.campoGrupo}>
    <Txt tipo="forte">{rotulo}</Txt>
    <Pressable accessibilityRole="button" accessibilityLabel={rotulo + ': ' + (selecionado?.texto ?? 'Selecionar')}
      onPress={() => setAberto(true)} style={[styles.seletor, { backgroundColor: cores.card, borderColor: cores.borda }]}>
      <Txt style={styles.flex} linhas={2}>{selecionado?.texto ?? 'Selecionar'}</Txt><Icon nome="chevron-down" tamanho={17} />
    </Pressable>
    <Modal visible={aberto} transparent animationType="fade" onRequestClose={() => setAberto(false)}>
      <View style={[styles.modalFundo, { backgroundColor: cores.overlay }]}>
        <View accessibilityViewIsModal style={[styles.modal, { backgroundColor: cores.card }]}>
          <Secao titulo={rotulo} acao="Fechar" executa={() => setAberto(false)} />
          <ScrollView keyboardShouldPersistTaps="handled">
            {itens.map(item => <Pressable key={item.valor} accessibilityRole="button" accessibilityState={{ selected: item.valor === valor }}
              onPress={() => { escolher(item.valor); setAberto(false); }}
              style={[styles.opcao, { borderBottomColor: cores.borda }]}>
              <Txt style={styles.flex}>{item.texto}</Txt>{item.valor === valor && <Icon nome="checkmark-circle" />}
            </Pressable>)}
          </ScrollView>
        </View>
      </View>
    </Modal>
  </View>;
}
export function EstadoVazio({ icone, titulo, texto }: { icone: Icone; titulo: string; texto: string }) {
  const { cores } = useTema();
  return <Card style={styles.vazio}>
    <View style={[styles.botaoIcone, { backgroundColor: cores.baixo }]}><Icon nome={icone} /></View>
    <Txt tipo="forte" style={styles.centroTexto}>{titulo}</Txt><Txt tipo="pequeno" cor={cores.suave} style={styles.centroTexto}>{texto}</Txt>
  </Card>;
}
export function Mensagem({ texto, sucesso = false }: { texto: string; sucesso?: boolean }) {
  const { cores } = useTema();
  if (!texto) return null;
  const cor = sucesso ? cores.verde : cores.erro;
  return <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.mensagem, {
    backgroundColor: sucesso ? cores.verdeFundo : cores.erroFundo,
  }]}>
    <Icon nome={sucesso ? 'checkmark-circle-outline' : 'alert-circle-outline'} cor={cor} tamanho={19} />
    <Txt tipo="pequeno" cor={cor} style={styles.flex}>{texto}</Txt>
  </View>;
}
export function Progresso({ valor, hero = false }: { valor: number; hero?: boolean }) {
  const { cores } = useTema();
  const limite = Math.min(100, Math.max(0, valor));
  return <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(limite) }}
    style={[styles.trilho, { backgroundColor: hero ? cores.heroPainel : cores.baixo }]}>
    <View style={[styles.barra, { width: `${limite}%`, backgroundColor: hero ? cores.heroAcento : cores.primario }]} />
  </View>;
}
export function Avatar({ nome, foto, grande = false }: { nome: string; foto?: string; grande?: boolean }) {
  const { cores } = useTema();
  const [falha, setFalha] = useState<string>();
  const tamanho = grande ? 76 : 48;
  const sigla = nome.trim().split(/\s+/).slice(0, 2).map(parte => parte[0]?.toUpperCase()).join('') || 'U';
  return <View style={[styles.avatar, { width: tamanho, height: tamanho, backgroundColor: cores.baixo }]}>
    {foto && foto !== falha ? <Image source={{ uri: uriFoto(foto) }} accessibilityLabel="Foto de perfil"
      onError={() => setFalha(foto)} style={{ width: tamanho, height: tamanho }} /> : <Txt tipo={grande ? 'numero' : 'forte'} cor={cores.primario}>{sigla}</Txt>}
  </View>;
}
export function confirmar(titulo: string, mensagem: string, acao: () => void, texto = 'Excluir') {
  if (Platform.OS === 'web') {
    if (globalThis.confirm(titulo + '\n\n' + mensagem)) acao();
    return;
  }
  Alert.alert(titulo, mensagem, [{ text: 'Cancelar', style: 'cancel' }, { text: texto, style: 'destructive', onPress: acao }]);
}
export function useOperacao() {
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const ativo = useRef(false);
  async function executar(acao: () => Promise<void>) {
    if (ativo.current) return;
    ativo.current = true;
    setOcupado(true);
    setErro('');
    try { await acao(); }
    catch (falha) { setErro(falha instanceof Error ? falha.message : 'Ocorreu um erro. Tente novamente.'); }
    finally { ativo.current = false; setOcupado(false); }
  }
  return { ocupado, erro, executar };
}
export const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  oculto: { display: 'none' },
  conteudo: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.lg, width: '100%', maxWidth: 700, alignSelf: 'center' },
  linha: { flexDirection: 'row', gap: spacing.md, alignItems: 'center' },
  quebrar: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', alignItems: 'center' },
  grupo: { gap: spacing.md },
  negrito: { fontWeight: '800' },
  central: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  centroTexto: { textAlign: 'center' },
  cabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  acaoSecao: { minHeight: 44, flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  card: { borderWidth: 1, borderRadius: radius.card, padding: spacing.lg, gap: spacing.md },
  botao: { minHeight: 52, paddingVertical: spacing.md, paddingHorizontal: spacing.lg, borderRadius: radius.medium,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  compacto: { minHeight: 44, paddingVertical: spacing.sm, paddingHorizontal: spacing.md },
  botaoIcone: { width: 48, height: 48, borderRadius: radius.medium, alignItems: 'center', justifyContent: 'center' },
  pressionado: { opacity: 0.7, transform: [{ scale: 0.99 }] },
  campoGrupo: { gap: spacing.xs, minWidth: 0 },
  campoBorda: { borderWidth: 1, borderRadius: radius.medium, flexDirection: 'row', alignItems: 'center' },
  campo: { flex: 1, minWidth: 0, minHeight: 51, padding: spacing.md, fontSize: tipos.corpo.fontSize },
  multi: { minHeight: 92, textAlignVertical: 'top' },
  olho: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  seletor: { minHeight: 51, borderRadius: radius.medium, borderWidth: 1, padding: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  modalFundo: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  modal: { padding: spacing.lg, borderRadius: radius.hero, width: '100%', maxWidth: 480, maxHeight: '75%' },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 49, borderBottomWidth: StyleSheet.hairlineWidth },
  vazio: { alignItems: 'center', paddingVertical: spacing.xxl },
  mensagem: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.medium, padding: spacing.md },
  trilho: { height: 8, borderRadius: radius.round, overflow: 'hidden' },
  barra: { height: '100%', borderRadius: radius.round },
  avatar: { overflow: 'hidden', borderRadius: radius.round, alignItems: 'center', justifyContent: 'center' },
});
