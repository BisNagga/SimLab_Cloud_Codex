# ADR 0001 — Stack e fronteiras do SimLab Cloud

- Data — 2026-12-01
- Estado — aceito para v0.1.0

## Contexto

O SimLab Cloud começa como laboratório educacional gratuito de probabilidade e estatística. A fundação precisa comprovar uma execução reproduzível de web e API com o mínimo de serviços e código.

## Decisão

- Usar Node.js 24 LTS, pnpm 10 workspaces e TypeScript 5 em modo estrito. Fixar versões diretas, manter o lockfile e usar Corepack com instalação congelada. A matriz de versões e licenças está no [inventário](../architecture/dependencias.md).
- Usar Next.js 16 App Router e React 19 na web. Usar NestJS 11 sobre Express como ponto de entrada HTTP de um backend modular. A web consome contratos da API quando houver funcionalidades dinâmicas. O domínio educacional evolui em módulos backend independentes da apresentação.
- Criar pacotes internos ao surgir o primeiro consumidor, com dependências internas `workspace:*`. A persistência será acessada pelos módulos backend. Contratos, PostgreSQL, autenticação OIDC e documentação OpenAPI entram na v0.2.0.
- Permitir aulas, exercícios, relatórios e experimentos de probabilidade com dados sintéticos. A pontuação é medida de acertos, sem valor, transferência ou resgate. Rejeitar componentes de jogo do bicho, apostas, prêmios econômicos e integrações financeiras em toda a arquitetura, inclusive adaptadores inativos. Limitar futuramente dados pessoais ao mínimo de identidade e aprendizagem requerido, sem CPF ou dados bancários.
- Os dois probes HTTP ficam fora do prefixo de recursos da API. Nesta versão, a API não possui dependências externas de prontidão. A API escuta em loopback por padrão e os testes sobem o servidor em uma porta local efêmera.

## Consequências

O resultado inicial é executável sem banco ou conta de nuvem. Catálogo, identidade, experimentos, infraestrutura e medições de capacidade chegam nos marcos que os definem. Cada mudança posterior deve manter as fronteiras de escopo e incluir suas verificações e evidências.
