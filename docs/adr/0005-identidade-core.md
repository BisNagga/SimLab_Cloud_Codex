# ADR 0005 — Identidade e perfil da fase Core

- Data — 2026-12-01
- Estado — aceito para C02

## Decisão

- Validar access tokens JWT com JOSE e as chaves publicadas em um JWKS de configuração confiável. Usar um emissor e a audiência desta API, RS256, tipo `at+jwt`, prazo de validade e subject. O identificador do cliente OAuth não substitui a audiência da API. O teste usa uma origem de loopback com chaves geradas em memória. [RFC 9068](https://www.rfc-editor.org/rfc/rfc9068.html)
- Mapear o subject verificado a um perfil local. Criar o perfil e o papel inicial `viewer` juntos na primeira operação de perfil. Consultar papéis em PostgreSQL e impedir reativação automática de perfis marcados para exclusão.
- Usar o titular autenticado nas operações de `/api/v1/me`. A resposta expõe id, nome de exibição, localidade e papéis. A edição recebe apenas nome de exibição e localidade. Respostas de perfil usam `Cache-Control: no-store`.
- Testar as rotas reais do NestJS contra PostgreSQL 17 isolado e o JWKS sintético. Exercitar RBAC com um controlador usado apenas pelos testes. As rotas administrativas chegam na fase Administration.

## Consequências

O perfil não depende de atributos de identidade adicionais vindos do provedor. O provedor gerenciado selecionado na fase Cloud deverá emitir um token compatível para a API. O ambiente Core valida a integração do backend sem credenciais reais.
