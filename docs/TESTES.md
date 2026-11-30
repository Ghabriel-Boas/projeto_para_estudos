# Relatório de testes

## Verificações executadas

| Verificação | Resultado |
| --- | --- |
| Instalação de dependências com npm e seleção de versões pelo Expo CLI | Concluída com Expo SDK 58.1.0 e React Native 0.88.1. O catálogo de versões incluído no SDK serviu de referência local durante a instalação. |
| `npm run typecheck` | Concluído sem erros de TypeScript. |
| `npm run lint` | Concluído sem erros de lint. |
| `npm test` | 9 testes passaram. Cobertura de médias simples e ponderadas, notas pendentes e inválidas, datas, horas, e-mail e senha, atraso, lembretes, filtros, conflitos de aula, integração da agenda e limpeza de exemplos. |
| `npx expo-doctor` | 20 de 20 verificações passaram. |
| `npx expo start --go --localhost` | Metro iniciou e ficou aguardando conexão. Nenhum telefone se conectou neste ambiente. |
| `npx expo prebuild --no-install` | Configurações e diretórios Android e iOS gerados com sucesso em uma cópia temporária. |
| `npx expo export --platform android --platform ios --platform web` | Pacotes JavaScript gerados para as três plataformas. |
| Fluxos de interface no Chromium com viewport de 390 × 844 | Passaram login de demonstração, bloqueio de URL privada, validação de campos e credenciais, recarga da sessão, CRUD de tarefas com busca, conclusão e reabertura, CRUD de disciplinas e avaliações, média normalizada, conflito de aula, navegação do calendário, tema escuro persistido, cadastro, isolamento de contas, logout e novo login. |

A verificação web usa o armazenamento do navegador. O ambiente não dispunha de Android SDK instalado, emulador ou telefone físico para compilar e instalar um APK. A exportação do JavaScript e o prebuild validam etapas anteriores à compilação nativa.

## Roteiro de verificação no smartphone

1. Abra o UniTask no Expo Go ou instale o APK. Tente acessar com campos vazios, com uma senha incorreta e com a conta de demonstração.
2. Crie uma tarefa para uma hora futura e abra o mesmo dia na Agenda. Edite a tarefa, confira as alterações, conclua, reabra e exclua com confirmação.
3. Cadastre uma disciplina com média mínima 6 e uma avaliação com 15 pontos de 20. Confira média 7,5. Adicione uma avaliação sem nota e verifique a situação parcial.
4. Crie dois horários consecutivos e tente criar um horário sobreposto. Confira a grade e os dias de ocorrência no calendário.
5. Troque entre Claro, Escuro e Automático. Abra um formulário com o teclado e confira se ele permite rolar até o botão de salvar.
6. Em **Perfil → Configurações**, agende a notificação de teste. Confira sua aparição com o aplicativo aberto e em segundo plano. Teste também a permissão negada nas configurações do aparelho.
7. Crie um lembrete com antecedência de 10 minutos para uma tarefa com prazo cerca de 12 minutos no futuro. Edite o prazo e, em testes separados, conclua a tarefa, exclua a tarefa ou faça logout antes do disparo. Confira o reagendamento ou o cancelamento.
8. Conclua uma tarefa e confirme o retorno tátil em um telefone com vibração habilitada.
9. Escolha uma foto, feche o aplicativo completamente e abra de novo. Verifique foto, sessão, tema e registros da conta. Faça logout e tente abrir a tela privada pelo botão Voltar.
10. Crie uma segunda conta. Ela deve começar com registros vazios. Entre de novo na conta de demonstração e confirme a separação dos dados.

Pendências para a entrega acadêmica ao professor: validação dos módulos nativos no telefone, capturas reais, geração do APK se for necessário e publicação no GitHub.
