# SimLab Cloud

Laboratório educacional gratuito de probabilidade e estatística, em português brasileiro. A fundação v0.1.0 inclui a página inicial e a API de saúde. O projeto usa dados fictícios em exemplos e testes. O desempenho nos exercícios será expresso em acertos ou percentual de acertos, sem valor econômico.

## Desenvolvimento local

Use a versão do Node.js fixada em [`.node-version`](.node-version). O Corepack seleciona o pnpm exato definido em [`package.json`](package.json).

```sh
corepack enable
node --version
pnpm --version
pnpm install --frozen-lockfile
```

Defina `NEXT_TELEMETRY_DISABLED=1` no shell em que executar comandos do Next.js. Em PowerShell, use `$env:NEXT_TELEMETRY_DISABLED = "1"`. Em Bash, use `export NEXT_TELEMETRY_DISABLED=1`.

```sh
pnpm --filter @simlab/web dev --hostname 127.0.0.1
```

```sh
pnpm --filter @simlab/api dev
```

A página inicial responde em `http://127.0.0.1:3000`. Por padrão, a API escuta em `http://127.0.0.1:3001`. `API_HOST` e `API_PORT` são opcionais e lidas do ambiente do processo. [`.env.example`](.env.example) lista os valores de exemplo. Nesta fase, a API lê as variáveis já exportadas no shell.

```sh
curl http://127.0.0.1:3001/health/live
curl http://127.0.0.1:3001/health/ready
```

Ambos respondem HTTP 200 com `{"status":"ok"}` e `Cache-Control: no-store`. A prontidão nesta versão indica que a aplicação NestJS está aceitando requisições. O comportamento de prontidão de dependências será revisto quando houver dependências de runtime.

## Verificações

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm audit --audit-level high
```

`pnpm format` aplica a formatação. A CI usa instalação congelada, verifica segredos na árvore e no histórico e gera um SBOM CycloneDX do lockfile. A situação da execução no GitHub está registrada em [STATUS.md](STATUS.md).

| Comandos planejados                         | Fase   |
| ------------------------------------------- | ------ |
| `test:integration`, `db:migrate`, `db:seed` | v0.2.0 |
| `test:e2e`                                  | v0.3.0 |
| `test:load`                                 | v0.8.0 |

## Organização

- [`apps/web`](apps/web) contém a interface Next.js App Router.
- [`apps/api`](apps/api) contém a API modular NestJS.
- [`docs/adr`](docs/adr) registra decisões arquiteturais.
- [`docs/releases`](docs/releases) registra evidências e critérios de aceite.

O [roadmap](ROADMAP.md) estabelece a ordem das versões. Para retomar o desenvolvimento, consulte [STATUS.md](STATUS.md) e o estado do Git.

## Commits e revisão

Use Conventional Commits no formato `tipo(escopo): resumo`, como `feat(api): adiciona verificação de prontidão` ou `docs: registra decisões da fundação`. O escopo é opcional. Use `feat`, `fix`, `docs`, `test`, `refactor`, `chore` ou `ci` de acordo com a mudança. Registre a evidência das verificações na descrição do pull request. Na branch principal, a revisão por pull request e a verificação de CI são obrigatórias, conforme a especificação do projeto.
