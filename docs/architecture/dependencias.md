# Inventário de dependências

Revisão técnica em 2026-12-01. A manutenção é do projeto SimLab Cloud. O responsável individual pela manutenção ainda não foi designado. O [`pnpm-lock.yaml`](../../pnpm-lock.yaml) mantém a resolução de pares e transitivas. A CI gera o SBOM CycloneDX completo do lockfile.

| Componente                                                      | Versão                               | Licença    | Justificativa                                   |
| --------------------------------------------------------------- | ------------------------------------ | ---------- | ----------------------------------------------- |
| Node.js                                                         | 24.23.0                              | MIT        | Runtime LTS alinhado entre desenvolvimento e CI |
| Corepack                                                        | 0.36.0, incluído no Node selecionado | MIT        | Seleção do pnpm fixado no projeto               |
| pnpm                                                            | 10.34.9                              | MIT        | Workspace e instalação congelada                |
| TypeScript                                                      | 5.9.3                                | Apache-2.0 | Verificação estática e emissão da API           |
| Next.js                                                         | 16.4.6                               | MIT        | Web com App Router                              |
| React, React DOM                                                | 19.3.1, ambos                        | MIT        | Componentes e renderização da web               |
| `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`    | 11.2.12, os três                     | MIT        | Módulos, servidor e adaptador HTTP              |
| RxJS                                                            | 7.8.2                                | Apache-2.0 | Par do NestJS                                   |
| `reflect-metadata`                                              | 0.2.2                                | Apache-2.0 | Metadados de decorators do NestJS               |
| ESLint, `@eslint/js`, `eslint-config-next`, `typescript-eslint` | 10.16.0, 10.0.1, 16.4.6, 8.74.0      | MIT        | Regras de lint e análise de TS, React e Next.js |
| Prettier                                                        | 3.10.1                               | MIT        | Formatação                                      |
| Vitest                                                          | 4.1.12                               | MIT        | Testes automatizados                            |
| `@types/node`, `@types/react`, `@types/react-dom`               | 24.19.4, 19.3.3, 19.3.0              | MIT        | Declarações de tipo para runtime e UI           |
| Gitleaks                                                        | 8.30.1                               | MIT        | Varredura de segredos em fontes e histórico     |
| Syft                                                            | 1.57.2                               | Apache-2.0 | Geração de SBOM CycloneDX                       |

## Compatibilidade e segurança

- Os metadados de `engines`, `peerDependencies` e licenças foram conferidos no registro npm pela versão exata. Os três pacotes NestJS estão alinhados e React e React DOM usam a mesma versão. [Node.js](https://nodejs.org/en/about/previous-releases) · [pnpm](https://github.com/pnpm/pnpm/releases/tag/v10.34.9) · [Next.js](https://github.com/vercel/next.js/releases/tag/v16.4.6) · [NestJS](https://github.com/nestjs/nest/releases/tag/v11.2.12) · [Vitest](https://v4.vitest.dev/guide/migration.html)
- As declarações de pares de `eslint-plugin-import`, `eslint-plugin-react` e `eslint-plugin-jsx-a11y` ainda não incluem ESLint 10. O preset Next.js 16.4 documenta a compatibilidade com ESLint 10 e o aviso de metadados. Reavaliar os pares na próxima atualização de dependências. [Next.js e ESLint](https://nextjs.org/docs/app/api-reference/config/eslint)
- `pnpm audit` consultou os avisos do registro, incluindo dependências de desenvolvimento. Veja evidências e data em [STATUS.md](../../STATUS.md). A revisão de releases e avisos inclui [segurança do Next.js](https://nextjs.org/blog/security) e [política de suporte e avisos do pnpm](https://github.com/pnpm/pnpm/security).
- `pnpm licenses list --json` inventariou os pacotes instalados no Windows, incluindo o binário opcional do Sharp sob Apache-2.0 e LGPL-3.0-or-later, Lightning CSS e axe-core sob MPL-2.0 e caniuse-lite sob CC-BY-4.0. A v0.1.0 não inclui imagens de contêiner. Ao prepará-las, revisar licenças e avisos para a plataforma de distribuição efetiva.

Para atualizar uma dependência, revise o suporte, mudanças incompatíveis e avisos do fornecedor, atualize lockfile e inventário e execute a regressão antes de promover a mudança.

## Adições da v0.2.0 — C01

A revisão técnica de C01 usou os metadados das versões exatas, o lockfile e a auditoria do registro. O responsável pela manutenção é o projeto SimLab Cloud.

| Componente           | Versão  | Licença    | Justificativa                                                            |
| -------------------- | ------- | ---------- | ------------------------------------------------------------------------ |
| PostgreSQL           | 17.12   | PostgreSQL | Banco real para validar migração, seed e integridade em ambiente isolado |
| node-postgres (`pg`) | 8.23.1  | MIT        | Driver PostgreSQL                                                        |
| `@types/pg`          | 8.23.1  | MIT        | Tipagem do driver no workspace estrito                                   |
| Drizzle ORM          | 0.45.4  | Apache-2.0 | Schema tipado e execução das migrações                                   |
| Drizzle Kit          | 0.31.11 | MIT        | Geração e verificação das migrações versionadas                          |

- A linha PostgreSQL 17 e o par estável Drizzle foram conferidos antes da instalação. A oferta regional da AWS será verificada na fase Cloud. [PostgreSQL 17.12](https://www.postgresql.org/docs/17/release-17-12.html) · [RDS PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-versions.html) · [Releases do Drizzle](https://github.com/drizzle-team/drizzle-orm/releases)
- O lockfile inicial de C01 sinalizou severidade moderada no esbuild 0.18.20, transitivo do carregador do Drizzle Kit. Aplicamos um override restrito ao esbuild do `@esbuild-kit/core-utils@3.3.2` para 0.25.12, a versão já usada pelo Drizzle Kit. A auditoria do lockfile corrigido retornou sem vulnerabilidades conhecidas. Os avisos de depreciação do carregador permanecem e devem ser reavaliados em uma atualização estável do Drizzle. [Aviso de segurança](https://github.com/advisories/GHSA-67mh-4wv8-2f99)

## Adições da v0.2.0 — C02

| Componente         | Versão | Licença | Justificativa                                           |
| ------------------ | ------ | ------- | ------------------------------------------------------- |
| jose               | 6.2.19 | MIT     | Verificação criptográfica de access tokens JWT com JWKS |
| Supertest          | 7.3.2  | MIT     | Teste do limite HTTP com NestJS e serviços locais reais |
| `@types/supertest` | 7.2.1  | MIT     | Tipagem dos testes HTTP                                 |

A API usa o pacote interno `@simlab/db` via `workspace:*` e Drizzle ORM 0.45.4 para consultar perfis. As versões exatas e as licenças foram conferidas no registro. [Releases do jose](https://github.com/panva/jose/releases) · [Supertest](https://github.com/forwardemail/supertest)

## Adições da v0.2.0 — C03

| Componente        | Versão | Licença | Justificativa                                                    |
| ----------------- | ------ | ------- | ---------------------------------------------------------------- |
| Zod               | 4.6.7  | MIT     | Validação da configuração e contratos tipados de entrada e saída |
| `@nestjs/swagger` | 11.4.8 | MIT     | Introspecção de rotas do NestJS na geração de OpenAPI            |

A versão de Swagger declara compatibilidade com NestJS 11. O gerador usa os schemas compartilhados via `workspace:*`. A instalação não habilita scripts de build de transitivas, como a coleta do pacote `@scarf/scarf`. [Zod e JSON Schema](https://zod.dev/json-schema) · [NestJS OpenAPI](https://docs.nestjs.com/openapi/introduction)
