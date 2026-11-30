import { useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { useAcademic } from '../contexts/AcademicContext';
import { removerExemplos } from '../domain/demo';
import { APP_NAME, TEMAS } from '../domain/model';
import { notificacoesDisponiveis, permissaoNotificacoes } from '../services/notifications';
import { limparFoto, selecionarFoto } from '../services/photo';
import { voltar } from '../ui/academic';
import { Avatar, Botao, Cabecalho, Campo, Card, Icon, Mensagem, Seletor, Tela, Txt, confirmar, opcoes, styles, useOperacao } from '../ui/components';
import { useTema } from '../ui/theme';

export function Perfil() {
  const { usuario, logout } = useAuth();
  const { dados } = useAcademic();
  const { cores } = useTema();
  const op = useOperacao();
  const perfil = dados.perfil;
  return <Tela topo>
    <Cabecalho titulo="Perfil" descricao="Seus dados e preferências." />
    <Card>
      <View style={styles.linha}>
        <Avatar nome={perfil.nome} foto={perfil.foto} grande />
        <View style={styles.flex}><Txt tipo="secao">{perfil.nome}</Txt><Txt tipo="pequeno" cor={cores.suave}>{usuario?.email}</Txt></View>
      </View>
      {[perfil.instituicao, perfil.curso, perfil.semestre].some(Boolean) && <Txt cor={cores.suave}>
        {[perfil.instituicao, perfil.curso, perfil.semestre].filter(Boolean).join(' · ')}
      </Txt>}
    </Card>
    <Card>
      <Txt tipo="secao">Resumo acadêmico</Txt>
      <Txt>{dados.disciplinas.length} disciplinas · {dados.avaliacoes.filter(a => a.nota !== null).length} notas registradas</Txt>
      <Txt cor={cores.suave}>{dados.tarefas.filter(t => t.status === 'Concluída').length} de {dados.tarefas.length} tarefas concluídas</Txt>
    </Card>
    <Card style={styles.linha} onPress={() => router.push('/editar-perfil')}>
      <Icon nome="person-outline" /><Txt tipo="forte" style={styles.flex}>Editar perfil</Txt><Icon nome="chevron-forward" tamanho={17} />
    </Card>
    <Card style={styles.linha} onPress={() => router.push('/configuracoes')}>
      <Icon nome="settings-outline" /><Txt tipo="forte" style={styles.flex}>Configurações</Txt><Icon nome="chevron-forward" tamanho={17} />
    </Card>
    <Mensagem texto={op.erro} />
    <Botao titulo="Sair da conta" icone="log-out-outline" variante="perigo" ocupado={op.ocupado}
      onPress={() => void op.executar(logout)} />
  </Tela>;
}
export function EditarPerfil() {
  const { dados, salvar } = useAcademic();
  const [nome, setNome] = useState(dados.perfil.nome);
  const [instituicao, setInstituicao] = useState(dados.perfil.instituicao);
  const [curso, setCurso] = useState(dados.perfil.curso);
  const [semestre, setSemestre] = useState(dados.perfil.semestre);
  const op = useOperacao();
  return <Tela>
    <Cabecalho titulo="Seu perfil" />
    <Card><View style={styles.linha}>
      <Avatar nome={nome} foto={dados.perfil.foto} grande />
      <View style={styles.flex}><Botao titulo="Selecionar foto" icone="images-outline" variante="secundario" compacto ocupado={op.ocupado}
        onPress={() => void op.executar(async () => {
          const foto = await selecionarFoto();
          if (!foto) return;
          try { await salvar(atual => ({ ...atual, perfil: { ...atual.perfil, foto } })); }
          catch (erro) { limparFoto(foto); throw erro; }
          limparFoto(dados.perfil.foto);
        })} />
        {dados.perfil.foto && <Botao titulo="Remover foto" variante="perigo" compacto desativado={op.ocupado}
          onPress={() => confirmar('Remover foto?', 'Seu perfil voltará a mostrar suas iniciais.', () =>
            void op.executar(async () => {
              const foto = dados.perfil.foto;
              await salvar(atual => ({ ...atual, perfil: { ...atual.perfil, foto: undefined } }));
              limparFoto(foto);
            }), 'Remover')} />}
      </View>
    </View></Card>
    <Campo rotulo="Nome" value={nome} onChangeText={setNome} maxLength={100} />
    <Campo rotulo="Instituição (opcional)" value={instituicao} onChangeText={setInstituicao} maxLength={100} />
    <Campo rotulo="Curso (opcional)" value={curso} onChangeText={setCurso} maxLength={100} />
    <Campo rotulo="Semestre atual" value={semestre} onChangeText={setSemestre} maxLength={50} />
    <Mensagem texto={op.erro} />
    <Botao titulo="Salvar perfil" icone="checkmark" ocupado={op.ocupado} onPress={() => void op.executar(async () => {
      if (!nome.trim()) throw new Error('Informe seu nome.');
      await salvar(atual => ({ ...atual, perfil: {
        ...atual.perfil, nome: nome.trim(), instituicao: instituicao.trim(), curso: curso.trim(), semestre: semestre.trim(),
      } }));
      voltar('/perfil');
    })} />
  </Tela>;
}
export function Configuracoes() {
  const { dados, aviso, salvar, testar } = useAcademic();
  const { tema, mudar, cores } = useTema();
  const op = useOperacao();
  const [feedback, setFeedback] = useState('');
  function acao(executar: () => Promise<void>) {
    setFeedback('');
    void op.executar(executar);
  }
  return <Tela>
    <Cabecalho titulo="Preferências" />
    <Card>
      <Txt tipo="secao">Aparência</Txt>
      <Seletor rotulo="Tema" valor={tema} itens={opcoes(TEMAS)} escolher={valor => acao(async () => {
        await mudar(valor);
        setFeedback('Tema atualizado.');
      })} />
    </Card>
    <Card>
      <Txt tipo="secao">Notificações</Txt>
      <Txt cor={cores.suave}>{dados.notificacoes ? 'Lembretes acadêmicos ativados no UniTask.' : 'Lembretes acadêmicos pausados.'}</Txt>
      {!!aviso && <Txt tipo="pequeno" cor={cores.amarelo}>{aviso}</Txt>}
      <Botao titulo={dados.notificacoes ? 'Pausar lembretes' : 'Ativar lembretes'} variante="secundario" desativado={op.ocupado}
        onPress={() => acao(async () => {
          const ativar = !dados.notificacoes;
          if (ativar && notificacoesDisponiveis && !await permissaoNotificacoes(true)) {
            throw new Error('Permita notificações nas configurações do aparelho para ativar os lembretes.');
          }
          await salvar(atual => ({ ...atual, notificacoes: ativar }), { solicitar: false });
        })} />
      {dados.notificacoes && <Botao titulo="Sincronizar lembretes" icone="sync" variante="secundario" desativado={op.ocupado}
        onPress={() => acao(async () => { await salvar(atual => atual, { solicitar: true }); })} />}
      <Botao titulo="Testar notificação" icone="notifications-outline" desativado={op.ocupado}
        onPress={() => acao(async () => { await testar(); setFeedback('Notificação agendada para daqui a 5 segundos.'); })} />
      {Platform.OS !== 'web' && <Botao titulo="Abrir configurações do aparelho" variante="secundario" desativado={op.ocupado}
        onPress={() => acao(() => Linking.openSettings())} />}
    </Card>
    <Card>
      <Txt tipo="secao">Sobre o {APP_NAME}</Txt>
      <Txt cor={cores.suave}>Versão 1.0.0 · Organizador universitário com armazenamento local.</Txt>
    </Card>
    {dados.exemplos && <Botao titulo="Limpar dados de demonstração" icone="trash-outline" variante="perigo" desativado={op.ocupado}
      onPress={() => confirmar('Limpar exemplos?', 'Os registros originalmente incluídos na demonstração serão removidos, mesmo se editados. Disciplinas necessárias para horários ou notas criados por você serão mantidas.',
        () => acao(async () => { await salvar(removerExemplos, { solicitar: false }); setFeedback('Dados de demonstração removidos.'); }), 'Limpar')} />}
    <Mensagem texto={op.erro || feedback} sucesso={!op.erro} />
  </Tela>;
}
