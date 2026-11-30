# Matriz de rastreabilidade

A coluna de status distingue os recursos confirmados por testes automatizados ou pela interface web daqueles que dependem de verificação no celular. Resultados, etapas e pendências estão em [TESTES.md](TESTES.md).

| Peso | Requisito | Status | Arquivos responsáveis | Demonstração e teste |
| --- | --- | --- | --- | --- |
| 25% | Login, cadastro, validação e erros | Implementado, verificação web e unitária | `AuthScreens.tsx`, `AuthContext.tsx`, `auth.ts`, `rules.ts` | Testar campos inválidos, cadastrar uma conta, sair e repetir login |
| 25% | Sessão persistente, proteção de telas e logout | Proteção e logout verificados na web, SecureStore pendente no celular | `app/_layout.tsx`, `AuthContext.tsx`, `auth.ts` | Abrir URL privada estando deslogado, reabrir, sair e tentar voltar |
| 30% | CRUD de tarefas com estados, filtros e lembretes | CRUD verificado na web, entrega nativa pendente | `TaskScreens.tsx`, `rules.ts`, `notifications.ts` | Criar, editar, concluir, reabrir e excluir, aplicar filtros, reagendar |
| 30% | CRUD de disciplinas, aulas e avaliações | Implementado, regras de média e sobreposição testadas | `SubjectScreens.tsx`, `AgendaScreens.tsx`, `rules.ts` | Criar uma disciplina, lançar uma nota de 15/20, detectar conflito e excluir com confirmação |
| 30% | Agenda e painel integrados | Implementado, regra de integração testada | `Home.tsx`, `AgendaScreens.tsx`, `calendar.ts` | Alterar uma tarefa e conferir seus dados na agenda e no painel |
| 30% | Persistência e integridade, falhas e carregamento | Implementado, persistência e isolamento verificáveis no navegador | `storage.ts`, `academic.ts`, `AcademicContext.tsx`, `components.tsx` | Recarregar, alternar contas, tentar salvar dados inválidos, observar carregamento inicial |
| 30% | Notificações, vibração e galeria | Integrações implementadas, aparelhos físicos pendentes | `notifications.ts`, `AcademicContext.tsx`, `AuthScreens.tsx`, `photo.ts` | Receber aviso em primeiro e segundo plano, observar vibração, selecionar e reabrir foto |
| 25% | Expo, React Native, TypeScript, Context API e hooks | Verificado por TypeScript, lint, Doctor e exportação | `package.json`, `app/`, `src/contexts/`, `src/ui/` | Rodar as verificações e explicar o fluxo tela, contexto e serviços |
| 25% | Stack, Bottom Tabs e mais de quatro telas funcionais | Navegação implementada e verificada na web | `app/_layout.tsx`, `app/(private)/_layout.tsx`, `app/(private)/(tabs)/_layout.tsx` | Abrir cinco abas, detalhes, formulários e configurações |
| 20% | Responsividade, acessibilidade, temas e listas | Implementado, layout web móvel verificado, dispositivo físico pendente | `theme.tsx`, `components.tsx`, `TaskScreens.tsx`, `SubjectScreens.tsx` | Testar em telas pequenas, usar teclado e leitor de tela, trocar os três temas |
| 20% | README, credenciais, instruções e histórico | Entregues | `README.md`, `docs/`, bundle incluído no ZIP | Instalar dependências, executar o Expo, abrir `git log --oneline` |
| 20% | Capturas reais e repositório público | Pendentes | `docs/screenshots/README.md`, `README.md` | Capturar no smartphone e publicar na conta GitHub do estudante |
