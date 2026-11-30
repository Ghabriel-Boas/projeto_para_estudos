# Como modificar o UniTask

| Mudança | Onde editar |
| --- | --- |
| Nome, identificadores, esquema de URL, ícone de instalação | `app.json`, `APP_NAME` em `src/domain/model.ts` e `assets/` |
| Cores claras, escuras e cores das disciplinas | `src/ui/theme.tsx` |
| Tipografia, espaçamentos e raios | `tipos`, `spacing`, `radius` em `src/ui/theme.tsx` |
| Ícones das abas e das categorias | `app/(private)/(tabs)/_layout.tsx` e `iconesCategoria` em `src/ui/components.tsx` |
| Categorias, prioridades, status e opções de lembrete | `src/domain/model.ts` |
| Login de demonstração e dados fictícios | `DEMO` em `src/domain/model.ts` e `src/domain/demo.ts` |
| Textos, rótulos e estados vazios | `src/screens/` e componentes comuns em `src/ui/` |
| Campos da tarefa | Tipo `Tarefa`, formulário em `src/screens/TaskScreens.tsx`, validação em `src/services/storage.ts` e exemplos em `demo.ts` |
| Médias, filtros, validação de notas e horários | `src/domain/rules.ts` e `tests/regras.test.mjs` |
| Canais, permissão, antecedência e agendamento | `src/services/notifications.ts`, `src/services/academic.ts` e `LEMBRETES` em `model.ts` |
| Navegação e ordem das abas | Arquivos `_layout.tsx` em `app/` |

## Exemplos de alteração

- **Trocar a cor principal.** Altere `primario`, `botao` e `baixo` nos objetos `claro` e `escuro` de `theme.tsx`. Verifique o contraste da cor de texto do botão.
- **Adicionar um lembrete de duas horas.** Insira `{ valor: 120, texto: '2 horas' }` na constante `LEMBRETES`. O valor representa minutos e aparece no seletor da tarefa.
- **Adicionar um campo opcional a tarefas.** Acrescente `local?: string` ao tipo `Tarefa`. No formulário, inicialize o campo com `tarefa?.local ?? ''`, salve o valor no registro e mostre-o nos detalhes quando estiver preenchido. Valide a existência e o tipo do campo sem exigir seu preenchimento dos registros antigos.
- **Criar uma tela interna.** Implemente-a em `src/screens/`, exporte-a de uma rota em `app/(private)/` e use `router.push('/nome-da-rota')`. Configure o título no Stack privado. Adicione uma entrada ao layout de abas somente se a tela fizer parte da navegação principal.
- **Criar um componente.** Coloque o componente compartilhado em `src/ui/`, receba os dados por propriedades e use `Txt`, `Card` e `useTema` para manter a mesma aparência.
- **Adicionar uma operação.** Valide os campos na tela e chame `salvar(atual => ({ ...atual, ... }))` pelo contexto. Se uma regra também for usada por outra tela, extraia-a para `src/domain/` e cubra o comportamento com um teste pequeno.

Rode `npm test`, `npm run typecheck` e `npm run lint` após mudanças. Repita no telefone os fluxos que dependam de permissões ou navegação.
