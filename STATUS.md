# Status do projeto

Versão alvo: 0.1.0
Status: em validação hospedada
Última tarefa: F03, repositório público criado e `origin` configurado. Validação do pull request em andamento.

## Tarefas

- [x] F01 — inspeção, preservação dos arquivos e ADR de stack e domínio.
- [x] F02 — workspace pnpm, TypeScript estrito, aplicações mínimas, lint e formatação.
- [ ] F03 — workflow, auditoria, scanner de segredos e SBOM validados localmente. Pendente executar a CI no GitHub e confirmar as regras de revisão e CI obrigatórias em `main`.
- [x] F04 — README, changelog, status, convenção de commits e variáveis fictícias.

## Evidências

- Ambiente em 2026-12-01 — Windows x64, PowerShell, Node.js 24.23.0, Corepack 0.36.0 e pnpm 10.34.9. Instalação portátil do Node.js verificada por SHA-256, com seleção das ferramentas pelo `PATH` da sessão.
- `git status --short --branch` confirmou a ausência inicial de repositório. `git init -b main` inicializou o Git localmente. Os cinco documentos de planejamento foram preservados.
- `pnpm install --frozen-lockfile` passou em cópia limpa. SHA-256 do lockfile antes e depois: `28c70a35973c4a71b4521229c5dba6f9ce7c4e8014ad9258585640ddd159973f`.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passaram. Vitest aprovou 4/4 testes, dois HTTP da API e dois de renderização da web. O lint agregado inicialmente falhou por `URL` implícito na configuração. A importação explícita corrigiu a falha, e a suíte foi reexecutada em cópia limpa.
- Smoke dos artefatos compilados em loopback. `/`, o CSS estático, `/health/live` e `/health/ready` responderam HTTP 200. Os probes retornaram JSON `{"status":"ok"}` com `Cache-Control: no-store`.
- `pnpm audit`, `pnpm audit --audit-level high`, `pnpm licenses list --json` e `actionlint .github/workflows/ci.yml` executados. O registro não reportou vulnerabilidades conhecidas, e o lint do workflow passou.
- Gitleaks 8.30.1 passou em cópia das fontes e em histórico descartável local. Um teste sintético separado confirmou a detecção. Syft 1.57.2 gerou CycloneDX 1.7 com 522 componentes do lockfile.
- Verificações locais do gate Foundation concluídas. GitHub Actions hospedado e proteção da `main` pendentes. Carga, staging, serviços de nuvem e testes das fases seguintes ficam nos marcos correspondentes.
- Retomada de F03 em 2026-12-01. `gh api user` confirmou autenticação com a sessão local do Git. A consulta a repositórios acessíveis com SimLab no nome não retornou candidatos. A revisão dos 39 arquivos candidatos ao primeiro commit confirmou as exclusões de credenciais, arquivos de ambiente reais, dependências instaladas e artefatos gerados.

## Bloqueios e decisões

- O repositório público [BisNagga/SimLab_Cloud_Codex](https://github.com/BisNagga/SimLab_Cloud_Codex) foi criado por autorização explícita. `git remote -v` confirmou `origin` por HTTPS. A Foundation será revisada em pull request contra a `main`, inicializada com um commit vazio de base.
- A compatibilidade ESLint 10 e Next.js 16.4.6 foi verificada na execução. Alguns plugins transitivos ainda declaram pares até ESLint 9. O aviso e a decisão estão no [ADR 0002](docs/adr/0002-validacao-da-fundacao.md).
- A verificação de escopo abrangeu as duas rotas de saúde, a página inicial, os manifestos e a configuração de ambiente. A Foundation tem conteúdo educacional estático e probes, sem coleta de dados, persistência ou integrações financeiras. O trabalho usou recursos locais e nenhuma infraestrutura paga foi criada.

## Próxima ação

Ao receber `continuar`, reler este arquivo e `git status --short --branch`. Retomar F03 verificando o pull request, a execução hospedada e as regras efetivas de revisão e CI obrigatórias em `main`. Só após cumprir essas condições, aprovar a v0.1.0.

Veja [as evidências da Foundation](docs/releases/0.1.0.md).
