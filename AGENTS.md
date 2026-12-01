# AGENTS.md — instruções para Codex

## Missão

Implementar SimLab Cloud como laboratório educacional de probabilidades e estatística, gratuito, com dados sintéticos e infraestrutura gerenciada. Leia PROJECT_SPEC.md, ROADMAP.md e DEPENDENCIES.md antes de trabalhar. Estes arquivos são planejamento, não código pronto. Não alterar o escopo para apostas com dinheiro real, Pix, carteiras, depósitos, saques, prêmio financeiro ou regras de jogo do bicho. Pontuação apenas como métrica de aprendizagem, sem valor econômico.

## Fluxo obrigatório

1. Inspecione repositório, git status e arquivos existentes; preserve alterações do usuário e não sobrescreva trabalho não relacionado.
2. Crie STATUS.md se ausente. Registre a fase atual, tarefas, pendências e último resultado de testes. Comece na menor versão ainda não aprovada.
3. Leia os critérios de aceite da fase. Produza plano curto de alterações, implemente em incrementos pequenos e revise diff.
4. Execute verificações reais compatíveis com a fase. Nunca simule saída de teste, esconda falha ou marque requisito como entregue sem evidência.
5. Atualize STATUS.md, CHANGELOG.md, docs e ADRs. Registre comandos, resultados, riscos e próximos passos. Se faltar acesso ou rede, informe exatamente o bloqueio.
6. Somente avance para próxima fase quando todos os gates aplicáveis forem cumpridos. Preparar uma versão não autoriza provisionar serviços pagos, editar infraestrutura ativa ou publicar produção.
7. Em caso de comando do usuário 'continuar', releia STATUS.md e git status, retome o primeiro item pendente, sem refazer fases verificadas. Não dependa de memória da conversa para recuperar estado.

## Regras de implementação

- TypeScript estrito; sem `any` injustificado; fronteiras de módulos explícitas. Não adicionar complexidade ou pacote sem necessidade.
- Preferir contratos tipados, migrações versionadas e testes de comportamento. Erros padronizados; nunca vazar detalhes internos ou dados pessoais.
- Não commitar segredos, tokens, credenciais, dumps pessoais, estado Terraform ou `.env` real. Use `.env.example` somente com valores fictícios.
- Isolar ambientes. Operações irreversíveis, envio de dados externos, provisionamento cobrado e produção precisam de autorização específica. Não apagar dados ou alterar recursos existentes sem revisão.
- A plataforma não deve incluir componentes financeiros, nem mesmo como módulos inativos ou adaptadores reservados para ativação futura. Revisar rotas, schemas, dependências e interface frente a essa restrição.
- Não afirmar que toda a capacidade está garantida. Documentar medições e distinguir testes realizados de metas futuras.

## Definition of Done de uma tarefa

Código implementado, testes aplicáveis executados, resultado registrado, nenhuma falha crítica ocultada, revisão de privacidade/segurança proporcional, documentação e contratos atualizados. Se alguma condição não puder ser cumprida, registrar pendência e não marcar a tarefa como concluída.

## Modelo de STATUS.md

```markdown
# Status do projeto
Versão alvo: 0.1.0
Status: em desenvolvimento / bloqueado / aprovado
Última tarefa: <id e descrição>

## Tarefas
- [ ] F01
- [ ] F02
- [ ] F03
- [ ] F04

## Evidências
- Comando:
- Resultado real:
- Ambiente:

## Bloqueios e decisões
- ...

## Próxima ação
- ...
```

## Relato ao fim de cada sessão

Informar versão e tarefas concluídas, arquivos modificados, comandos executados, testes passados/falhos/não executados, bloqueios, decisões e próximo item. Manter continuidade pelo repositório. Não inventar commits, tags, implantação ou resultados.
