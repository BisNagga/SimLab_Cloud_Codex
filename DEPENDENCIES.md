# Matriz de dependências e compatibilidade

Estas são linhas tecnológicas de referência, escolhidas para iniciar o projeto; não são afirmações sobre a última versão disponível de cada biblioteca. A resolução exata e compatibilidade completa serão verificadas na fase v0.1.0. Não existe lockfile validado neste pacote de planejamento.

| Dependência | Linha proposta | Uso | Introdução |
|---|---|---|---|
| Node.js | 24 LTS, patch suportado (>=24.15.0) | Runtime e ferramentas | 0.1 |
| pnpm | 10.x, patch suportado | Workspaces e lockfile | 0.1 |
| TypeScript | 5.x compatível, >=5.7 | Tipagem estrita | 0.1 |
| Next.js | 16.x, patch suportado | App Router | 0.1 |
| React / React DOM | 19.x, versões compatíveis idênticas | Interface | 0.1 |
| @nestjs/core / common / platform-express | 11.x, alinhadas | API | 0.1 |
| rxjs / reflect-metadata | 7.x / 0.2.x compatíveis | Peer dependencies NestJS | 0.1 |
| eslint / eslint-config-next / typescript-eslint | Linhas compatíveis com Next e TS | Lint | 0.1 |
| prettier | 3.x | Formatação | 0.1 |
| vitest | Linha estável compatível | Testes unitários | 0.1 |
| supertest | Linha estável compatível | Testes HTTP | 0.2 |
| zod | 4.x, se compatível | Schemas e configuração | 0.2 |
| pg | 8.x | Driver PostgreSQL | 0.2 |
| drizzle-orm / drizzle-kit | Par compatível e fixado | Acesso a dados e migrações | 0.2 |
| PostgreSQL | 17.x com minor suportado no RDS | Banco | 0.2 |
| jose | Linha estável compatível | Validação de tokens OIDC | 0.2 |
| @nestjs/swagger | Linha compatível com Nest 11 | OpenAPI | 0.2 |
| Playwright | Linha 1.x suportada | E2E | 0.3 |
| Tailwind CSS | 4.x, compatível | Estilos | 0.3 |
| AWS SDK JS | v3, clientes SQS e S3 necessários | Relatórios e tarefas | 0.4 |
| @opentelemetry/* | Família compatível e fixada | Telemetria | 0.6 |
| Docker / OCI | Versões suportadas | Containers | 0.6 |
| Terraform | 1.x suportado | IaC | 0.6 |
| hashicorp/aws | Linha suportada, validada com módulos | Provedor Terraform | 0.6 |
| Valkey / cliente compatível | Versão gerenciada disponível | Cache opcional | 0.8 |
| k6 | Linha estável suportada | Carga | 0.8 |

## Política de resolução

1. Consultar documentação oficial, release notes, engines, peerDependencies e alertas de segurança antes de instalar. Se uma linha proposta não estiver suportada ou compatível, escolher uma linha estável suportada e registrar a alteração em ADR.
2. Registrar versão exata do Node e packageManager; usar lockfile pnpm versionado, `pnpm install --frozen-lockfile` na CI. Não usar tags `latest` para builds reproduzíveis.
3. Alinhar pacotes Nest entre si; React e React DOM devem ter a mesma versão; eslint-config-next deve ser compatível com a versão Next. Testar integração entre ORM, driver e versão do banco.
4. Não adicionar dependência sem necessidade. Preferir SDKs oficiais e bibliotecas mantidas. Não instalar dependências financeiras, de apostas ou de conversão de créditos.
5. Registrar pacote, versão exata, licença, justificativa, responsável e revisão de vulnerabilidades no inventário. Gerar SBOM por release.
6. Fixar imagens de containers por digest na publicação e ações externas do GitHub por SHA revisado. Versionar `.terraform.lock.hcl` e fixar versões dos módulos; testar atualizações antes de promover.
7. Renovar dependências por PR separado, rodar regressão e revisar mudanças incompatíveis. Não ignorar alertas críticos para obter CI verde.

## Scripts padronizados desejados

A fase correspondente deve implementá-los de verdade: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:integration`, `pnpm test:e2e`, `pnpm build`, `pnpm db:migrate`, `pnpm db:seed`, `pnpm test:load`. Comandos que ainda não pertencem à fase devem ser documentados como pendentes, não implementados como placeholders que retornam sucesso. Migração exige ambiente explicitamente selecionado; seed somente em dev/teste e com dados sintéticos.

## Referências para resolução

- https://nodejs.org/en/about/previous-releases
- https://pnpm.io/installation
- https://nextjs.org/docs/app/getting-started/installation
- https://docs.nestjs.com/v11/first-steps
- https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-versions.html
- https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate-Regions.html
