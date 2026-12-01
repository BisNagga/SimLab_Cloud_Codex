# ADR 0004 — Persistência da fase Core

- Data — 2026-12-01
- Estado — aceito para C01 da v0.2.0

## Decisão

- Concentrar schema, migrações SQL, metadados de geração e fixtures em `@simlab/db`, com PostgreSQL 17, node-postgres e Drizzle. A API será a fronteira de acesso ao banco para a web.
- A primeira migração cria perfis, papéis, aulas, revisões, exercícios e respostas. Um único emissor OIDC será configurado na fase Core. O subject é único e o perfil guarda os dados mínimos. IDs usam UUID e datas usam `timestamptz`.
- O slug e o par aula/versão são únicos. Uma resposta é registrada por titular e questão versionada. As chaves estrangeiras preservam vínculos históricos. A API validará seleção e correção ao implementar o fluxo de exercícios.
- Serializar as migrações concorrentes usando um lock de sessão no PostgreSQL. A mesma conexão lê o histórico e aplica a migração. O seed usa uma transação e identificadores determinísticos para que reaplicações preservem as fixtures sem duplicatas.
- Usar um PostgreSQL 17 isolado para a integração. A suíte abre dois pools de conexão sobre uma base descartável e valida migração, reaplicação, seed e restrições. As ferramentas locais exigem ambiente selecionado, loopback e um banco dedicado. O serviço do GitHub Actions usa uma imagem oficial fixada por digest.
- Manter metadados gerados pelo Drizzle no formato original para comparar a saída de reexecuções. Formatar o código que define o schema e as operações.

## Limites de C01

Autenticação e autorização por objeto pertencem a C02. Experimentos, relatórios e auditoria chegam nas fases correspondentes. Os ambientes gerenciados e as quotas regionais serão tratados na fase Cloud.
