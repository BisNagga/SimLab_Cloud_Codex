# Changelog

## 0.2.0 — Core em desenvolvimento

- C01 introduz PostgreSQL 17, o pacote `@simlab/db`, a primeira migração versionada, fixtures sintéticas e testes de integração em base descartável.
- C02 introduz validação OIDC de access tokens, leitura e edição do próprio perfil, RBAC persistido e testes HTTP de isolamento entre titulares.
- C03 adiciona configuração validada, erros com identificador de requisição, catálogo paginado e OpenAPI gerado a partir dos contratos.
- A manutenção individual mantém a `main` protegida, com pull request e CI obrigatórios. [ADR 0003](docs/adr/0003-integracao-projeto-individual.md)

## 0.1.0 — Foundation

- Monorepo pnpm com lockfile e TypeScript estrito, formatação padronizada e lint para Next.js e NestJS.
- Página inicial em pt-BR com aviso permanente sobre o caráter educacional e gratuito.
- API NestJS com endpoints HTTP de vitalidade e prontidão, com testes sobre servidor local real.
- Workflow de verificação com auditoria de dependências, scanner de segredos e geração de SBOM CycloneDX.
- Documentação local, inventário de dependências, convenção de commits, ADRs e variáveis de exemplo.
- CI validada no pull request e no merge na `main`, protegida com pull request e check obrigatórios. [PR #1](https://github.com/BisNagga/SimLab_Cloud_Codex/pull/1)
