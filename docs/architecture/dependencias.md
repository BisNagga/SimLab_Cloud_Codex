# Inventário de dependências da v0.1.0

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
