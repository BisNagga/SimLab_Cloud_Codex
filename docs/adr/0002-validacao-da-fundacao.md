# ADR 0002 — Validação da fundação e segurança da cadeia de dependências

- Data — 2026-12-01
- Estado — aceito para v0.1.0

## Decisão

- Usar ESLint 10 e `eslint-config-next` da mesma versão do Next.js. A configuração da web usa Core Web Vitals e regras TypeScript. A API usa os conjuntos recomendados do ESLint e do typescript-eslint. O Next.js declara compatibilidade com ESLint 10 e documenta os avisos das declarações de pares transitivos. A política de auditoria e o lint continuam ativos. [Documentação do Next.js](https://nextjs.org/docs/app/api-reference/config/eslint)
- Usar Vitest para testes de renderização da fundação web e dos probes HTTP com NestJS real. Usar o `fetch` nativo para evitar uma dependência HTTP antecipada, mantendo o Supertest na fase Core.
- Executar a CI em pull requests, em `main` e em tags de versão. Usar ações oficiais fixadas por SHA completo, permissões de leitura para o repositório e checkout sem credenciais persistidas. A CI não realiza deploy.
- Auditar o lockfile com `pnpm audit --audit-level high`. O gate inclui dependências de desenvolvimento e exige resolução dos achados de severidade alta ou crítica. Usar Gitleaks para verificar fontes e histórico. Usar Syft com o lockfile para gerar um SBOM CycloneDX por revisão verificada na CI e nas tags de versão. Os binários dos scanners são conferidos por SHA-256.
- A configuração inicial exigiu uma aprovação e o job `Verificações do projeto` do GitHub Actions na `main`, com branch atualizada, aplicação a administradores e descarte de aprovações obsoletas. O [ADR 0003](0003-integracao-projeto-individual.md) atualiza a contagem de aprovações para o projeto individual.
- Desativar a telemetria do Next.js nos jobs da CI e durante a validação local. A página inicial usa fonte do sistema, sem dependência de serviços de tipografia.

## Consequências

A validação de Foundation é independente de banco, credenciais da aplicação ou AWS. A execução hospedada e as regras de proteção da branch principal dependem de um repositório GitHub autorizado. As verificações e o SBOM cobrem a árvore de dependências disponível na data de execução. A revisão de imagens e licenças de distribuição é aplicável quando houver artefatos de implantação.
