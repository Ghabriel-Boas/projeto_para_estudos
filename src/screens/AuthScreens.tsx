import { Image, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../contexts/AuthContext';
import { APP_NAME, DEMO } from '../domain/model';
import { Botao, Campo, Card, Icon, Mensagem, Tela, Txt, styles, useOperacao } from '../ui/components';
import { radius, spacing, useTema } from '../ui/theme';
import { useState } from 'react';

const logo = require('../../assets/icon.png');
function AuthScreen({ cadastrar }: { cadastrar?: boolean }) {
  const { cores } = useTema();
  const { login, cadastro } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const op = useOperacao();
  function enviar() {
    void op.executar(async () => {
      if (cadastrar) {
        await cadastro(nome, email, senha, confirmacao);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      } else {
        await login(email, senha);
      }
    });
  }
  return <Tela topo>
    <View style={[visual.marca, { backgroundColor: cores.hero }]}>
      <View style={styles.linha}>
        <Image source={logo} style={visual.logo} accessibilityIgnoresInvertColors />
        <Txt tipo="secao" cor={cores.branco}>{APP_NAME}</Txt>
      </View>
      <View style={[visual.decoracao, { borderColor: cores.heroPainel }]} pointerEvents="none" />
      <View style={visual.chamada}>
        <Txt tipo="titulo" cor={cores.branco}>{cadastrar ? 'Monte seu espaço de estudos' : 'Seu semestre, em dia.'}</Txt>
        <Txt cor={cores.heroTexto}>Organize tarefas, horários e notas em um só lugar.</Txt>
      </View>
    </View>
    <Card>
      <Txt tipo="secao">{cadastrar ? 'Crie sua conta' : 'Boas-vindas'}</Txt>
      {cadastrar && <Campo rotulo="Nome" autoComplete="name" value={nome} onChangeText={setNome} maxLength={100} />}
      <Campo rotulo="E-mail" autoCapitalize="none" autoComplete="email" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <Campo rotulo="Senha" senha autoCapitalize="none" autoComplete={cadastrar ? 'new-password' : 'current-password'}
        value={senha} onChangeText={setSenha} dica={cadastrar ? 'Use pelo menos 8 caracteres.' : undefined} />
      {cadastrar && <Campo rotulo="Confirme a senha" senha autoCapitalize="none" value={confirmacao} onChangeText={setConfirmacao} />}
      <Mensagem texto={op.erro} />
      <Botao titulo={cadastrar ? 'Criar conta' : 'Entrar'} icone={cadastrar ? 'person-add-outline' : 'arrow-forward'} ocupado={op.ocupado} onPress={enviar} />
      <Botao titulo={cadastrar ? 'Voltar para o login' : 'Criar uma conta'} variante="secundario" desativado={op.ocupado}
        onPress={() => cadastrar ? router.replace('/login') : router.push('/cadastro')} />
    </Card>
    {!cadastrar && <Card style={styles.linha} onPress={() => { if (!op.ocupado) { setEmail(DEMO.email); setSenha(DEMO.senha); } }} label="Preencher credenciais de demonstração">
      <Icon nome="flash-outline" /><View style={styles.flex}><Txt tipo="forte">Conta de demonstração</Txt>
        <Txt tipo="pequeno" cor={cores.suave}>Toque para preencher as credenciais.</Txt></View><Icon nome="chevron-forward" tamanho={17} />
    </Card>}
  </Tela>;
}
export function Login() { return <AuthScreen />; }
export function Cadastro() { return <AuthScreen cadastrar />; }
const visual = StyleSheet.create({
  marca: { minHeight: 230, padding: spacing.xxl, borderRadius: radius.hero, gap: spacing.xl, justifyContent: 'space-between', overflow: 'hidden' },
  logo: { width: 56, height: 56, borderRadius: radius.medium },
  decoracao: { position: 'absolute', width: 178, height: 178, right: -46, top: -80, borderWidth: 22, borderRadius: radius.round },
  chamada: { gap: spacing.sm },
});
