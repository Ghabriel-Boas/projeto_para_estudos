# Arquitetura do UniTask

## Do login à primeira aba

O Expo Router encontra as rotas em `app/`. Grupos entre parênteses organizam o código e não fazem parte da URL. O `Stack.Protected` no layout raiz libera apenas o grupo público ou o privado, conforme a sessão. O grupo privado monta outro Stack com os formulários e detalhes. Dentro dele, `(tabs)` registra as cinco abas inferiores. Rotas como `tarefa/[id].tsx` recebem o identificador e localizam o registro da conta ativa.

`AuthContext` recupera a sessão de forma assíncrona. Durante a leitura, exibe um indicador de carregamento. A conta local usa um salt exclusivo e um hash PBKDF2-SHA-256 com 600 mil iterações. A conta fictícia de demonstração é um acesso predefinido. O SecureStore registra o ID da sessão no celular. Após o logout, o grupo privado é removido do navegador de rotas e o Expo Router volta ao login.

## Estado e operações

`AcademicContext` expõe os dados, o horário atual, avisos e as operações de salvamento. A montagem desse contexto acontece dentro do grupo privado e pertence à conta autenticada. Telas constroem registros, validam formulários e enviam transformações. Por exemplo, a criação de tarefa valida a data e o horário, gera um UUID e chama `atualizarRegistro` dentro de `salvar`.

O serviço `academic.ts` enfileira mutações, lê a versão mais recente dentro da fila, aplica a alteração e salva o conjunto de dados de forma conjunta. O contexto só atualiza a interface após a gravação acadêmica. A agenda e o painel calculam as listas diretamente dos registros. A exclusão de disciplina preserva as tarefas e desfaz seu vínculo. Horários e avaliações dessa disciplina são excluídos após confirmação com a contagem de itens afetados.

O armazenamento recebe a chave `unitask:dados:<id>`. Cada conjunto tem uma versão. Dados ausentes são inicializados uma vez, enquanto estruturas incompatíveis ou corrompidas são preservadas e a tela oferece nova tentativa. A versão 1 é o formato desta entrega. A adição de uma futura versão deve preservar o conteúdo original até que a migração seja gravada com sucesso.

## Lembretes e foto

O aplicativo persiste o prazo e a antecedência na tarefa. O serviço compara os lembretes desejados com os agendamentos reais identificados por conta e tarefa. Ele mantém os agendamentos equivalentes e cancela os obsoletos quando uma tarefa muda, é concluída ou é excluída. Os lembretes são cancelados no logout e horários ainda futuros podem ser reagendados no próximo login. Se a sincronização falhar após salvar uma tarefa, o erro aparece como aviso, e a tela de configurações permite tentar novamente.

O seletor de imagens copia a foto para o diretório de documentos do aplicativo. O perfil guarda o nome do arquivo e reconstrói seu caminho ao renderizar. Depois de persistir a substituição ou remoção, o serviço tenta limpar a foto antiga.

## Notas e tema

`rules.ts` normaliza cada nota em 0 a 10. Notas em branco representam avaliações pendentes. A média ponderada usa o peso individual, e a situação é sempre apresentada como parcial. O `ThemeProvider` combina a preferência persistida no aparelho com o tema do sistema. As telas leem essa configuração por meio de `useTema`.

O aplicativo web é uma adaptação para revisão. O navegador conserva a sessão na aba e usa os recursos de armazenamento do navegador. No dispositivo, a sessão vem do SecureStore e os módulos Expo executam as operações nativas.
