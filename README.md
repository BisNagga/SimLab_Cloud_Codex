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

## PostgreSQL local

A v0.2.0 introduz PostgreSQL 17 e migrações versionadas no pacote [`@simlab/db`](packages/db). Exporte no shell `SIMLAB_DB_ENV` e `SIMLAB_DATABASE_URL` com os valores da sua base descartável. Use [`.env.example`](.env.example) para ver o formato com credenciais fictícias.

As ferramentas locais exigem `SIMLAB_DB_ENV=dev` ou `test`, uma URL PostgreSQL em loopback e uma base com o prefixo do ambiente, como `simlab_dev` ou `simlab_test`. Informe o banco no caminho da URL. O seed transacional cria conteúdo fictício determinístico e pode ser reaplicado.

```sh
pnpm db:migrate
pnpm db:seed
```

Para `pnpm test:integration`, exporte `SIMLAB_DB_ENV=test` e a URL da base de manutenção `simlab_test` de um cluster de teste isolado. A role do teste precisa de `CREATEDB`. A suíte cria uma base descartável com nome único, valida banco vazio e reaplicação, e remove apenas o banco que criou ao encerrar. A CI fornece um PostgreSQL 17.12 descartável para esse teste.

## Identidade e perfil

Para habilitar `/api/v1/me`, exporte `SIMLAB_OIDC_ISSUER`, `SIMLAB_OIDC_AUDIENCE`, `SIMLAB_OIDC_JWKS_URL` e `SIMLAB_DATABASE_URL` no mesmo shell. Aplique `pnpm db:migrate` ao PostgreSQL de desenvolvimento antes de iniciar a API. Emissor e URL do JWKS usam HTTPS. Os testes de integração usam um emissor sintético em loopback com chaves geradas em memória. [`.env.example`](.env.example)

Envie um access token JWT RS256 do tipo `at+jwt` para a audiência da API no cabeçalho `Authorization: Bearer <token>`. `GET /api/v1/me` devolve o perfil do titular autenticado. `PATCH /api/v1/me` aceita `displayName` ou `locale`. O identificador e os papéis do perfil são definidos pelo servidor. O subject do token vincula o perfil ao titular. As rotas de saúde continuam disponíveis no modo local básico.

## Contrato e catálogo

A API registra um UUID de correlação por requisição no cabeçalho `X-Request-ID`. As falhas retornam `code`, `message` e `request_id`. A configuração da API é validada no início do processo. Os exemplos de configuração estão no [`.env.example`](.env.example).

Com o PostgreSQL configurado, `GET /api/v1/lessons` lista aulas com revisão publicada. O catálogo é ordenado por slug e usa `page` e `limit`, com padrões de 1 e 20. O limite máximo é 50. `GET /api/v1/lessons/:slug` devolve o conteúdo publicado mais recente.

```sh
curl 'http://127.0.0.1:3001/api/v1/lessons?page=1&limit=20'
pnpm contracts:generate
pnpm build
pnpm contracts:check
```

O [OpenAPI gerado](docs/api/openapi.json) descreve o contrato do Core. A geração compara as rotas reais do NestJS com as operações documentadas. A CI verifica divergência do arquivo versionado após o build.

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

| Comandos planejados | Fase   |
| ------------------- | ------ |
| `test:e2e`          | v0.3.0 |
| `test:load`         | v0.8.0 |

## Organização

- [`apps/web`](apps/web) contém a interface Next.js App Router.
- [`apps/api`](apps/api) contém a API modular NestJS.
- [`packages/db`](packages/db) contém o schema, migrações e fixtures sintéticas.
- [`packages/config`](packages/config) valida o ambiente da API.
- [`packages/contracts`](packages/contracts) disponibiliza os contratos da API.
- [`docs/adr`](docs/adr) registra decisões arquiteturais.
- [`docs/releases`](docs/releases) registra evidências e critérios de aceite.

O [roadmap](ROADMAP.md) estabelece a ordem das versões. Para retomar o desenvolvimento, consulte [STATUS.md](STATUS.md) e o estado do Git.

## Commits e revisão

Use Conventional Commits no formato `tipo(escopo): resumo`, como `feat(api): adiciona verificação de prontidão` ou `docs: registra decisões da fundação`. O escopo é opcional. Use `feat`, `fix`, `docs`, `test`, `refactor`, `chore` ou `ci` de acordo com a mudança. Registre a evidência das verificações na descrição do pull request. A `main` exige pull request e CI aprovada. Durante a manutenção individual, a contagem de aprovações exigidas é zero. [ADR 0003](docs/adr/0003-integracao-projeto-individual.md)
