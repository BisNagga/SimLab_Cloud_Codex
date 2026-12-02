# Status do projeto

Versão alvo: 0.2.0
Status: candidato local validado. CI hospedada pendente.
Última tarefa: C03, configuração, erros, OpenAPI e paginação aprovados localmente.

## Tarefas

- [x] C01 — schema, migrações, PostgreSQL 17 isolado e fixtures sintéticas.
- [x] C02 — identidade OIDC de teste, perfil mínimo, RBAC e autorização por objeto.
- [x] C03 — configuração, erros, request IDs, OpenAPI e paginação.

## Evidências de C01

- Instalação congelada em cópia limpa com Node.js 24.23.0 e pnpm 10.34.9. SHA-256 do lockfile antes e depois — `85f6fb3f75d86d37ee331c2940f6dc1dc580080e12e1eacaffe82c0b190d2d85`.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passaram. A suíte de web e API aprovou 4 testes.
- `pnpm test:integration` aprovou 5 testes em PostgreSQL 17.12 real, em base descartável, incluindo migração e seed concorrentes. `pnpm db:migrate` e `pnpm db:seed` passaram duas vezes em outra base descartável. A contagem final foi de uma entrada de migração, dois perfis e uma resposta.
- `db:generate --name=core_schema` com Drizzle Kit gerou a primeira migração. A reexecução preservou o SQL, o journal e o snapshot byte a byte. `db:check` passou.
- A primeira auditoria sinalizou um alerta moderado em esbuild transitivo. Após o override restrito, `pnpm audit` passou sem achados. O actionlint aprovou o workflow e o Syft gerou SBOM local com 600 componentes. O workflow da v0.2.0 será validado no GitHub quando o candidato Core for enviado para revisão.
- As verificações e o escopo da fase estão nas [evidências da v0.2.0](docs/releases/0.2.0.md) e no [ADR 0004](docs/adr/0004-schema-e-migracoes-core.md).

## Evidências de C02

- `pnpm install --frozen-lockfile` passou em cópia limpa. O SHA-256 do lockfile permaneceu `63b2c543216c251a13f1978ea258570dd0db400c15ece54606f591528c5bb537`.
- `pnpm format:check`, `pnpm lint`, `pnpm build`, `pnpm typecheck` e `pnpm test` passaram em cópia limpa. A suíte regular aprovou 11 testes, com API e web.
- `pnpm test:integration` aprovou 17 testes em PostgreSQL 17.12 isolado. Foram 5 de banco e 12 de identidade e autorização via HTTP real e JWKS sintético. A primeira execução unitária usava um filtro amplo e descobriu a integração sem as variáveis de banco. O filtro explícito corrigiu a separação entre as suítes.
- A API compilada também foi exercitada com JWT sintético, provisionamento concorrente e RBAC. `pnpm audit` e `pnpm audit --audit-level high` passaram sem achados. O Syft gerou a SBOM local CycloneDX 1.7 com 620 componentes.
- As decisões de identidade e privacidade estão no [ADR 0005](docs/adr/0005-identidade-core.md). A execução hospedada de Core permanece pendente.

## Evidências de C03

- `pnpm install --frozen-lockfile` em cópia limpa preservou o lockfile com SHA-256 `9998f35bb4326ba759950ee3a3dfebe0d1c70221329b2f36a6762e9108f0a34f`. Passaram `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm build`, 36 testes regulares e 32 de integração com PostgreSQL 17.12.
- `pnpm contracts:generate` gerou OpenAPI 3.0.4 com cinco caminhos e seis operações. Um teste detectou defaults de paginação ausentes no artefato gerado. A correção deixou os defaults no schema de entrada e a suíte inteira passou após a regeneração.
- `pnpm contracts:check` passou sobre o artefato versionado e rejeitou uma alteração proposital em cópia temporária. Swagger Parser 13.1.0 validou o documento de forma independente.
- `pnpm audit` e `pnpm audit --audit-level high` passaram sem achados. O actionlint aprovou o workflow atualizado, e o Syft gerou SBOM local CycloneDX 1.7 com 628 componentes. [Evidências da v0.2.0](docs/releases/0.2.0.md)

## Foundation v0.1.0 — aprovada e integrada

- [x] F01 — inspeção, preservação dos arquivos e ADR de stack e domínio.
- [x] F02 — workspace pnpm, TypeScript estrito, aplicações mínimas, lint e formatação.
- [x] F03 — CI hospedada aprovada no pull request, incluindo segurança e SBOM. Proteção da `main` confirmada via API e pelo bloqueio do PR sem aprovação.
- [x] F04 — README, changelog, status, convenção de commits e variáveis fictícias.

## Evidências da Foundation

- Ambiente em 2026-12-01 — Windows x64, PowerShell, Node.js 24.23.0, Corepack 0.36.0 e pnpm 10.34.9. Instalação portátil do Node.js verificada por SHA-256, com seleção das ferramentas pelo `PATH` da sessão.
- `git status --short --branch` confirmou a ausência inicial de repositório. `git init -b main` inicializou o Git localmente. Os cinco documentos de planejamento foram preservados.
- `pnpm install --frozen-lockfile` passou em cópia limpa. SHA-256 do lockfile antes e depois: `28c70a35973c4a71b4521229c5dba6f9ce7c4e8014ad9258585640ddd159973f`.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` e `pnpm build` passaram. Vitest aprovou 4/4 testes, dois HTTP da API e dois de renderização da web. O lint agregado inicialmente falhou por `URL` implícito na configuração. A importação explícita corrigiu a falha, e a suíte foi reexecutada em cópia limpa.
- Smoke dos artefatos compilados em loopback. `/`, o CSS estático, `/health/live` e `/health/ready` responderam HTTP 200. Os probes retornaram JSON `{"status":"ok"}` com `Cache-Control: no-store`.
- `pnpm audit`, `pnpm audit --audit-level high`, `pnpm licenses list --json` e `actionlint .github/workflows/ci.yml` executados. O registro não reportou vulnerabilidades conhecidas, e o lint do workflow passou.
- Gitleaks 8.30.1 passou em cópia das fontes e em histórico descartável local. Um teste sintético separado confirmou a detecção. Syft 1.57.2 gerou CycloneDX 1.7 com 522 componentes do lockfile.
- Retomada de F03 em 2026-12-01. `gh api user` confirmou autenticação com a sessão local do Git. A consulta a repositórios acessíveis com SimLab no nome não retornou candidatos. A revisão dos 39 arquivos candidatos ao primeiro commit confirmou as exclusões de credenciais, arquivos de ambiente reais, dependências instaladas e artefatos gerados.
- GitHub Actions no Ubuntu 24.04 concluiu com sucesso a execução de referência do evento `pull_request` para `80a2493f16e3f054d077fe2a6270563ad660ec01`, incluindo a publicação do artefato CycloneDX. [Execução 46749428852](https://github.com/BisNagga/SimLab_Cloud_Codex/actions/runs/46749428852)
- `gh pr checks 1 --required` mostrou `Verificações do projeto` como obrigatório e aprovado. `gh pr view 1` confirmou o PR aberto e pronto, com `REVIEW_REQUIRED` e `BLOCKED` mesmo com CI verde. [PR #1](https://github.com/BisNagga/SimLab_Cloud_Codex/pull/1) · [Verificações da revisão atual](https://github.com/BisNagga/SimLab_Cloud_Codex/pull/1/checks)
- A Foundation foi integrada em `2e499a6118047eef3bea4db4bb29d1885f050221`. O workflow do push na `main` passou após o merge. [PR #1](https://github.com/BisNagga/SimLab_Cloud_Codex/pull/1) · [CI da main](https://github.com/BisNagga/SimLab_Cloud_Codex/actions/runs/46753143410)

## Bloqueios e decisões

- O repositório público [BisNagga/SimLab_Cloud_Codex](https://github.com/BisNagga/SimLab_Cloud_Codex) foi criado por autorização explícita. `git remote -v` confirmou `origin` por HTTPS. A `main` foi inicializada com um commit vazio de base e a Foundation foi enviada pelo PR. Para o projeto individual, o responsável autorizou zero aprovações exigidas no GitHub. A `main` continua protegida com pull request obrigatório e check do GitHub Actions em modo estrito, inclusive para administradores. [ADR 0003](docs/adr/0003-integracao-projeto-individual.md)
- A compatibilidade ESLint 10 e Next.js 16.4.6 foi verificada na execução. Alguns plugins transitivos ainda declaram pares até ESLint 9. O aviso e a decisão estão no [ADR 0002](docs/adr/0002-validacao-da-fundacao.md).
- A verificação de escopo abrangeu as duas rotas de saúde, a página inicial, os manifestos e a configuração de ambiente. A Foundation tem conteúdo educacional estático e probes, sem coleta de dados, persistência ou integrações financeiras. A validação usou recursos locais e a CI hospedada. Nenhuma infraestrutura paga foi criada.

## Próxima ação

Meta registrada no Codex — evoluir até a v1.0.0 na ordem do [roadmap](ROADMAP.md), com os critérios de aceite e as evidências de cada versão.

Ao receber `continuar`, reler este arquivo e `git status --short --branch`. O candidato Core está na branch local `core/c01`. Falta autorização para enviar o código ao repositório público, abrir o PR da v0.2.0 e validar a CI hospedada. Iniciar A01 da v0.3.0 depois do gate do Core.

Veja [as evidências da Foundation](docs/releases/0.1.0.md).
