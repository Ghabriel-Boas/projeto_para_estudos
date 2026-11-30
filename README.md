# UniTask · Organizador Universitário

<img src="assets/icon.png" alt="Ícone do UniTask" width="100" />

O UniTask reúne prazos, aulas e notas em um aplicativo mobile para estudantes universitários. Depois de instalado, os registros e os lembretes locais funcionam sem servidor de aplicação. O projeto foi desenvolvido para uma apresentação acadêmica de Engenharia da Computação.

| Área | O que permite fazer |
| --- | --- |
| Início | Acompanhar tarefas, progresso semanal, avaliações, trabalhos, próximas aulas e disciplinas |
| Tarefas | Criar, editar, concluir, reabrir, buscar, filtrar, ordenar e excluir |
| Agenda | Navegar pelo calendário mensal, abrir compromissos e consultar a grade semanal |
| Disciplinas | Organizar matérias, horários, avaliações, notas e média simples ou ponderada |
| Perfil | Editar dados, escolher foto, trocar tema, testar notificações e encerrar sessão |

## Como rodar no Android

1. Instale o [Node.js](https://nodejs.org/) 22.13 ou posterior, o VS Code e o [Expo Go](https://expo.dev/go) compatível com o **SDK 58**.
2. Extraia o ZIP, abra a pasta `UniTask` no VS Code e abra o terminal integrado nessa pasta.
3. Execute:

   ```bash
   npm install
   npx expo start
   ```

4. Deixe computador e celular na mesma rede Wi‑Fi. Abra o Expo Go no Android, selecione **Scan QR code** e escaneie o código do terminal. No iPhone, use a câmera e, se solicitado, entre na mesma conta Expo na CLI (`npx expo login`) e no Expo Go. Se o Android solicitar login, siga a mesma orientação. O login do Expo Go é independente da conta do UniTask.
5. Na tela de entrada, toque em **Conta de demonstração** para preencher os campos e depois em **Entrar**.

| Credenciais de demonstração | Valor |
| --- | --- |
| E-mail | `demo@unitask.app` |
| Senha | `UniTask123` |

Se o telefone não conectar, confira se ambos estão na mesma rede, se a rede isola os dispositivos, se alguma VPN está ativa e se o firewall permite o Node.js na rede privada. Se a rede local não permitir a conexão, use `npx expo start --tunnel`. Para reiniciar o cache do Metro, use `npx expo start --clear`. Os testes também podem usar `npx expo start --web`, que oferece a navegação web com recursos nativos limitados.

## APK para instalar e apresentar

O perfil `preview` do [eas.json](eas.json) gera um APK de distribuição interna com o JavaScript incorporado. Em sua conta Expo:

```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --platform android --profile preview
```

Confirme a associação do projeto e a geração da chave Android caso o EAS solicite. Baixe o APK da página da build, transfira para o aparelho e instale. O artefato pronto funciona sem o Metro. A build em nuvem é opcional. Com Android Studio, SDK configurado e um dispositivo ou emulador, `npx expo run:android` permite compilar e testar localmente em desenvolvimento.

## Tecnologias e estrutura

React Native 0.88, Expo SDK 58, TypeScript 6, Expo Router, Context API e hooks. O layout usa StyleSheet, Flexbox, Safe Area Context, KeyboardAvoidingView e FlatList. Ionicons fornece os ícones.

| Pasta | Conteúdo |
| --- | --- |
| `app/` | Rotas Expo Router com Stack, abas e proteção de acesso |
| `src/screens/` | Telas, formulários e fluxos do aplicativo |
| `src/domain/` | Tipos, parâmetros acadêmicos, dados fictícios, cálculos e calendário |
| `src/contexts/` e `src/ui/` | Estado compartilhado, temas e componentes reutilizáveis |
| `src/services/` | Sessão, persistência, foto e agendamento |
| `tests/` | Testes automatizados das regras acadêmicas |
| `docs/` | Arquitetura, modificação, requisitos, testes e roteiro de apresentação |

O AsyncStorage guarda os dados acadêmicos por conta e as preferências. O SecureStore mantém a sessão no Android e iOS. Contas cadastradas usam PBKDF2-SHA-256 com salt aleatório, e o SDK fornece a aleatoriedade. A autenticação local foi feita para demonstração acadêmica. Aplicativos de produção que precisam proteger contas e sincronizar dados exigem autenticação com servidor e uma estratégia de armazenamento apropriada.

- **Expo Notifications** agenda lembretes locais a partir do prazo da tarefa. O SDK oferece notificações locais no Expo Go. A disponibilidade é validada no aparelho pelo botão **Perfil → Configurações → Testar notificação**.
- **Expo Haptics** confirma cadastro e operações acadêmicas relevantes, conforme o suporte e as preferências do aparelho.
- **Expo ImagePicker** abre o seletor de fotos. A imagem selecionada é copiada com Expo FileSystem para o diretório persistente do aplicativo.

## Testes

```bash
npm test
npm run typecheck
npm run lint
npx expo-doctor
```

Veja [TESTES.md](docs/TESTES.md) para os resultados efetivos e o procedimento para validar os recursos nativos. O projeto não sincroniza registros entre aparelhos e não oferece recuperação de conta. O navegador usa sessão por aba e não verifica SecureStore, hardware tátil ou notificações do sistema. O Android pode atrasar lembretes conforme a política de alarmes e economia de bateria do aparelho.

## Capturas de tela

Use a lista de [docs/screenshots](docs/screenshots/README.md) para capturar as telas no smartphone. Inclua as imagens nesta seção depois de testar a versão que será apresentada.

## Publicação no GitHub

O ZIP acompanha o arquivo `UniTask-historico.bundle` com os commits realizados durante o desenvolvimento. Para publicar com o histórico preservado, abra um terminal na pasta que contém o bundle:

```bash
git clone -b main UniTask-historico.bundle UniTask-GitHub
cd UniTask-GitHub
git remote remove origin
git log --oneline
```

Crie um repositório público vazio na sua conta do GitHub. Copie sua URL HTTPS, substitua `SEU-USUARIO` pelo seu usuário e execute:

```bash
git remote add origin https://github.com/SEU-USUARIO/UniTask.git
git push -u origin main
```

## Guias do projeto

- [Arquitetura](docs/ARQUITETURA.md)
- [Como modificar](docs/COMO_MODIFICAR.md)
- [Matriz de requisitos](docs/REQUISITOS.md)
- [Testes e validação](docs/TESTES.md)
- [Roteiro de apresentação](docs/APRESENTACAO.md)

Referências oficiais · [Expo SDK](https://docs.expo.dev/versions/latest/) · [Rotas protegidas](https://docs.expo.dev/router/advanced/protected/) · [Notificações](https://docs.expo.dev/versions/latest/sdk/notifications/) · [APK](https://docs.expo.dev/build-reference/apk/)
