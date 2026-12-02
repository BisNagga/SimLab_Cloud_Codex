# ADR 0006 — Configuração e contratos da fase Core

- Data — 2026-12-01
- Estado — aceito para C03

## Decisão

- Validar a configuração do processo em `@simlab/config`. Preservar operação local de saúde e aceitar o catálogo quando houver PostgreSQL configurado. A configuração parcial de identidade é inválida. A API não inclui valores sensíveis em erros de configuração.
- Gerar `X-Request-ID` no servidor e devolver a mesma referência em `request_id` ao responder erros. Usar códigos e mensagens públicas sem informações internas ou dados pessoais.
- Compartilhar schemas de entrada e saída em `@simlab/contracts`. Gerar o OpenAPI em arquivo a partir desses schemas e das rotas registradas, com verificação reproduzível na CI.
- Usar paginação por página e limite para o catálogo inicial, com ordenação explícita por slug. Limitar a leitura a aulas publicadas com revisão publicada e expor apenas o conteúdo didático autorizado.

## Consequências

A web e a API podem compartilhar tipos sem acessar o banco pela interface. Os parâmetros e o envelope de paginação tornam explícito o comportamento inicial. A necessidade de paginação por cursor será avaliada a partir de medições.
