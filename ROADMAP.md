# Roadmap de desenvolvimento — SimLab Cloud

Status inicial de todas as versões: **PLANEJADA**. Não confundir planejamento com software executado. As fases podem ser refinadas por ADR, respeitando escopo e gates.

| Release | Dependência | Objetivo |
|---|---|---|
| 0.1.0 | Nenhuma | Foundation |
| 0.2.0 | 0.1.0 | Core |
| 0.3.0 | 0.2.0 | Application |
| 0.4.0 | 0.3.0 | Data Engine |
| 0.5.0 | 0.4.0 | Administration |
| 0.6.0 | 0.5.0 | Cloud |
| 0.7.0 | 0.6.0 | Security |
| 0.8.0 | 0.7.0 | Performance |
| 0.9.0 | 0.8.0 | Release Candidate |
| 1.0.0 | 0.9.0 | Production |
| 1.1.0 | 1.0.0 | Optimization |
| 2.0.0 | 1.1.0 | Enterprise, condicional |

## v0.1.0 — Foundation

- F01: inspecionar repo; preservar trabalho existente. Registrar ADR de stack e fronteiras do domínio educacional.
- F02: monorepo pnpm, TypeScript estrito, web e API mínimos, ESLint, Prettier e scripts padronizados.
- F03: CI de lint, typecheck, test e build; baseline de segurança e verificação de segredos.
- F04: README, STATUS.md, CHANGELOG.md, convenção de commits e variáveis de ambiente fictícias.
- Gate: instalação reproduzível com lockfile, build e testes verdes, health endpoint funcional. Nenhum serviço pago criado.

## v0.2.0 — Core

- C01: schema, migrações, ambiente de banco isolado para testes e fixtures sintéticas.
- C02: autenticação OIDC com ambiente de teste; perfil mínimo; RBAC e autorização por objeto.
- C03: validação de configuração, erros, request IDs, OpenAPI e paginação padrão.
- Gate: testes de acesso autorizado e negado, criação/migração do banco, contrato validado. Sem credenciais reais em testes.

## v0.3.0 — Application

- A01: identidade visual provisória, navegação, páginas de aulas e exercícios de probabilidade.
- A02: fluxo de respostas, explicação didática, acompanhamento de aprendizagem e perfil.
- A03: acessibilidade, estados de erro, aviso de ausência de dinheiro e testes E2E.
- Gate: jornada de aprendizagem completa, interface mobile e desktop; ninguém pode acessar respostas privadas alheias. Sem compras, carteira ou prêmios.

## v0.4.0 — Data Engine

- D01: experimentos estatísticos sintéticos limitados e relatórios de distribuição.
- D02: fila de tarefas educacionais, worker, estados de execução, idempotência, retentativas controladas e DLQ.
- D03: armazenamento de relatórios, acesso exclusivo do titular e expiração.
- Gate: simular entrega duplicada, falha de worker, timeout, limite de recursos e negação de acesso a relatórios. Resultado reprodutível em testes com seed fixa.

## v0.5.0 — Administration

- M01: editor de aulas e revisão versionada de conteúdo.
- M02: papéis administrativos e trilha de auditoria.
- M03: painel de métricas agregadas, suporte e gerenciamento de solicitações de dados.
- Gate: testes de permissões, revisão de conteúdo, logs sem dados desnecessários. Nenhum painel financeiro.

## v0.6.0 — Cloud

- I01: módulos Terraform e ambientes independentes; revisar disponibilidade regional e estimativa de custo.
- I02: Docker, ECR, rede, Fargate, RDS, identidade, SQS e S3; permissões mínimas e segredos gerenciados.
- I03: pipeline com OIDC, health checks, observabilidade, plano de migração e rollback de aplicação.
- I04: DNS/TLS e controle de custos; staging somente mediante aprovação de conta e orçamento.
- Gate: Terraform fmt/validate, plano revisado, ambiente staging validado após autorização, documentação de recursos. Sem autorização, registrar bloqueio e não provisionar.

## v0.7.0 — Security

- S01: threat model, revisão de autorização, validação de entradas, proteção contra abuso e MFA administrativo.
- S02: fluxos de privacidade, retenção, exportação e exclusão; política revisada por responsável.
- S03: backups, teste de restauração, incident response e varredura de dependências/imagens.
- Gate: testes de segurança e recuperação com evidências, falhas críticas resolvidas, riscos residuais registrados.

## v0.8.0 — Performance

- P01: perfis de carga e limites; baseline de métricas. Cenário A primeiro.
- P02: otimizar consultas e cache apenas quando necessário; validar isolamento de dados em cache.
- P03: testes k6 de pico, sustentação e recuperação; ajustar capacidade com base nas métricas.
- Gate: relatório de A (1.000 usuários ativos, hipótese de 100 req/s) frente às metas. B/C podem ser planejados, mas não declarados aprovados sem testes autorizados. Registrar teto de custo e quotas.

## v0.9.0 — Release Candidate

- R01: regressão completa, revisão de segurança, acessibilidade, experiência de usuário e documentação operacional.
- R02: ensaio de deploy/rollback, migrações, restauração e revisão da telemetria.
- R03: release candidate e lista de problemas pendentes, bloqueando erros críticos.
- Gate: aceite em staging com evidências e aprovação humana de privacidade, orçamento e prontidão.

## v1.0.0 — Production

- L01: aprovar release e provisionamento, configuração de domínio e certificados.
- L02: publicar artefato homologado, monitorar saúde, executar smoke test e plano de retorno se necessário.
- L03: entregar runbooks, responsabilidades, inventário, relatório de testes e documentação de operação.
- Gate: aprovação explícita, SLOs medidos conforme janela disponível, nenhuma alegação de disponibilidade não comprovada. Sem pagamentos ou apostas.

## v1.1.0 — Optimization

- O01: analisar métricas de uso e custos reais.
- O02: revisar consultas, retenção, custo de telemetria, filas e recursos ociosos.
- O03: avaliar cenário B mediante orçamento; atualizar ADR e estimativa de capacidade.
- Gate: ganhos medidos e ausência de regressões de privacidade, segurança e qualidade.

## v2.0.0 — Enterprise (condicional)

- E01: revisão arquitetural baseada em dados; considerar isolamento de processamento, continuidade regional e capacidade adicional apenas se justificadas.
- E02: planejar cenário C, validar quotas, orçamento e estratégia de recuperação; realizar testes autorizados.
- E03: preparar migrações e compatibilidade dos contratos públicos.
- Gate: decisão humana fundamentada; não criar complexidade apenas para alcançar número de versão. Se não houver necessidade de mudança incompatível, continuar na linha 1.x.

## Regras de release

SemVer: patch para correções, minor para funcionalidades compatíveis, major para mudanças incompatíveis. Antes de cada release, atualizar STATUS.md, CHANGELOG.md, ADRs, contratos, migrações, documentação e evidências de teste. Tag apenas se gates cumpridos; versão bloqueada não deve ser publicada como concluída.
