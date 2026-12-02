# SimLab Cloud — especificação técnica

**Revisão:** 1.0 | **Data:** 2026-11-30 | **Status:** planejamento, não implementado

## 1. Objetivo e limites

Construir um laboratório educacional online de probabilidade e estatística, com exercícios gratuitos, experimentos aleatórios sintéticos e visualização de resultados. Validar uma aplicação web de alto volume utilizando infraestrutura totalmente gerenciada em nuvem. Não haverá hardware próprio, nem dependência de um computador pessoal em execução para o serviço publicado.

Limites obrigatórios: nenhum jogo do bicho operacional, aposta, preço de participação, saldo, moeda virtual comprável, conversão de pontos, prêmio de valor econômico, Pix, pagamento, saque, depósito, carteira, cotação ou integração financeira. Pontuação é apenas uma medida de acertos de exercícios, sem valor, transferência ou resgate. Não reproduzir regras de jogos de azar reais, nem oferecer um modo financeiro desativado por configuração. Não coletar CPF ou dados bancários. A alteração desses limites não faz parte deste roadmap.

## 2. Premissas e decisões

- Nome provisório: SimLab Cloud. Idioma inicial: pt-BR. Interface responsiva, acessível, clara sobre o caráter educacional.
- Região primária proposta: AWS sa-east-1 (São Paulo); validar disponibilidade e quotas de cada serviço na conta antes de provisionar.
- Monorepo TypeScript, pnpm workspaces; backend modular, sem microserviços prematuros. Next.js, NestJS, PostgreSQL, Valkey opcional a partir de v0.8.0, SQS para tarefas educacionais assíncronas.
- Dados de exemplos inteiramente fictícios; testes de carga usam contas sintéticas em ambiente autorizado e isolado.
- Três ambientes: dev, staging, production, preferencialmente contas AWS separadas. Desenvolvimento pode usar ambientes efêmeros na nuvem ou emulação local opcional; produção nunca depende de infraestrutura local.
- Capacidade e SLOs são metas propostas, não resultados medidos. Orçamento, domínio, conta AWS e volume real não foram fornecidos.

## 3. Arquitetura lógica

```mermaid
flowchart TD
  U[Browser] --> EDGE[CloudFront + WAF]
  EDGE --> LB[Application Load Balancer]
  LB --> WEB[ECS Fargate: Next.js]
  LB --> API[ECS Fargate: NestJS]
  API --> AUTH[OIDC / Cognito]
  API --> DB[(RDS PostgreSQL)]
  API --> CACHE[(Valkey opcional)]
  API --> Q[SQS: tarefas educacionais]
  Q --> WORKER[ECS Fargate: worker]
  WORKER --> DB
  WORKER --> OBJ[(S3 privado: relatorios)]
  Q -. falhas .-> DLQ[Dead-letter queue]
  WEB --> OBS[OpenTelemetry / CloudWatch]
  API --> OBS
  WORKER --> OBS
```

A topologia representa o alvo do projeto educacional, não uma implantação já validada. CDN deve cachear somente recursos públicos e estáticos. Nunca compartilhar cache de respostas privadas. Aplicações sem estado local; arquivos duráveis no armazenamento de objetos; banco e cache sem exposição pública. OIDC gerenciado evita implementação própria de autenticação. O worker processa relatórios estatísticos e experimentos computacionais, não liquida apostas.

## 4. Funcionalidades

### Público
- Página inicial, catálogo de aulas, exercícios demonstrativos sem conta, explicação de probabilidades e termos de uso.
- Experimentos com dados sintéticos: distribuições simples, moedas e dados virtuais para fins didáticos; exibir histogramas, médias e frequências.
- Estados de carregamento, vazio, erro, suporte e acessibilidade por teclado. Aviso permanente de que não há dinheiro, prêmios ou resgate.

### Usuário autenticado
- Perfil mínimo, preferências, acompanhamento de aulas, respostas de exercícios, histórico de aprendizagem, exportação dos próprios dados e exclusão de conta.
- Pontuação de desempenho calculada como quantidade de respostas corretas ou percentual de acertos. Não acumular uma carteira de créditos.
- Execução limitada de experimentos estatísticos; visualizar progresso e relatório privado. Validar tamanho dos experimentos e cotas de uso.

### Administração
- Papéis viewer, content_editor e admin; permissões específicas para leitura, publicação de conteúdo e administração de acesso.
- Gerenciar aulas e questões, revisar conteúdos, administrar incidentes, acompanhar métricas agregadas de uso e auditoria de alterações administrativas.
- Não permitir alterar respostas históricas silenciosamente. Revisões de conteúdo identificadas por versão. Não haverá administração financeira.

## 5. Organização do repositório

```text
simlab-cloud/
  AGENTS.md
  README.md
  PROJECT_SPEC.md
  ROADMAP.md
  DEPENDENCIES.md
  STATUS.md
  CHANGELOG.md
  package.json
  pnpm-workspace.yaml
  pnpm-lock.yaml
  apps/
    web/                 # Next.js App Router
    api/                 # NestJS, API REST
    worker/              # tarefas de relatorios estatisticos
  packages/
    contracts/           # schemas e tipos compartilhados
    config/              # configuracao e validacao de ambiente
    ui/                  # componentes acessiveis
    db/                  # schema e migracoes
    observability/       # logs, metricas e tracing
    test-fixtures/       # dados sinteticos
  infra/
    modules/
    environments/
      dev/
      staging/
      production/
  tests/
    e2e/
    load/
    security/
  docs/
    adr/
    architecture/
    runbooks/
    releases/
  .github/workflows/
```

Não criar pacotes vazios apenas para reproduzir a árvore. Cada pacote nasce na versão que o utiliza. As dependências internas devem apontar para `workspace:*`. Domínio não importa código da interface, e interface não acessa o banco diretamente. Gerar OpenAPI a partir dos contratos e validar divergências na CI.

## 6. Modelo de dados conceitual

| Entidade | Campos essenciais | Restrições |
|---|---|---|
| UserProfile | id, subject_oidc, display_name, locale, created_at, deleted_at | subject único; mínimo de PII |
| RoleAssignment | user_id, role, assigned_at | relação única user/role |
| Lesson | id, slug, title, status, created_at | slug único |
| LessonRevision | id, lesson_id, version, content, published_at | lesson/version único |
| Exercise | id, lesson_revision_id, prompt, options, correct_option | conteúdo versionado; resposta correta não exposta antes da resposta |
| ExerciseResponse | id, user_id, exercise_id, selected_option, is_correct, created_at | regra clara de tentativas; acesso restrito ao titular |
| Experiment | id, user_id, kind, parameters, status, created_at | parâmetros validados e limitados |
| ExperimentReport | id, experiment_id, summary, object_key, completed_at | relatório privado; vínculo único por execução |
| AuditEvent | id, actor_id, action, resource_type, resource_id, timestamp, request_id | acesso restrito, sem segredos ou conteúdo pessoal desnecessário |

IDs UUID; timestamps UTC; timezone de exibição America/Sao_Paulo, com possibilidade de preferência individual. Chaves estrangeiras e índices conforme consultas reais. Migrações versionadas e testadas em cópia sintética. Não armazenar saldos, valores financeiros, chaves Pix ou referências de pagamentos. Definir política de retenção com responsável pela privacidade antes de produção; exemplos de trabalho: logs técnicos 30 dias, relatórios temporários 30 dias, backups 35 dias, sujeitos à revisão. Documentar exclusão e expiração de cópias de backup.

## 7. Contratos de API

Prefixo `/api/v1`, JSON, OpenAPI e erros padronizados com request_id. Exemplos de recursos educacionais:

| Método e rota | Autorização | Função |
|---|---|---|
| GET /health/live | Interna | Vitalidade |
| GET /health/ready | Interna | Prontidão |
| GET /api/v1/lessons | Pública | Catálogo de aulas |
| GET /api/v1/lessons/:slug | Pública | Aula publicada |
| GET /api/v1/me | Usuário | Perfil do titular |
| PATCH /api/v1/me | Usuário | Preferências permitidas |
| POST /api/v1/exercises/:id/responses | Usuário | Responder questão didática |
| GET /api/v1/me/progress | Usuário | Progresso de aprendizagem |
| POST /api/v1/experiments | Usuário | Solicitar experimento estatístico limitado |
| GET /api/v1/experiments/:id | Titular | Status e resultado |
| POST /api/v1/me/data-export | Usuário | Solicitar exportação de dados |
| DELETE /api/v1/me | Usuário | Solicitar exclusão |
| GET /api/v1/admin/audit-events | Admin autorizado | Auditoria |

As rotas administrativas de autoria são especificadas junto ao módulo de conteúdo. Paginação limitada, ordenação definida, validação de corpo e autorização por objeto. Não retornar stack traces ou dados de outros usuários. Operações de escrita com proteção contra reenvio quando aplicável; tarefas assíncronas podem ser entregues mais de uma vez e precisam ser idempotentes. Usar respostas 202 para processos assíncronos, com estado consultável.

## 8. Serviços e armazenamento em nuvem

| Serviço | Responsabilidade | Fase |
|---|---|---|
| GitHub | Código e revisão | 0.1 |
| GitHub Actions | CI, artefatos e deploy autorizado | 0.1/0.6 |
| ECR | Imagens OCI imutáveis | 0.6 |
| ECS Fargate | Web, API, worker | 0.6 |
| VPC, ALB | Isolamento e roteamento HTTPS | 0.6 |
| RDS PostgreSQL | Persistência relacional | 0.6 |
| Cognito ou OIDC gerenciado | Identidade | 0.2/0.6 |
| SQS e DLQ | Tarefas educacionais | 0.4/0.6 |
| S3 | Relatórios privados e artefatos | 0.4/0.6 |
| ACM, Route 53, CloudFront, WAF | TLS, DNS, distribuição e proteção | 0.6/0.7 |
| Secrets Manager, KMS, IAM | Segredos, chaves e permissões | 0.6/0.7 |
| CloudWatch, CloudTrail | Métricas, logs e auditoria | 0.6/0.7 |
| AWS Backup / RDS PITR | Backups e recuperação | 0.7 |
| ElastiCache Valkey | Cache de catálogo e agregados, se necessário | 0.8 |
| Budgets e Cost Explorer | Controle e análise de custos | 0.6 |

Infraestrutura declarativa Terraform. Estado remoto cifrado, com controle de acesso, versionamento e locking compatível com a versão escolhida. Nunca commitar arquivos de estado, tokens ou credenciais. O pipeline usa OIDC e papéis de acesso mínimos, não chaves permanentes. Infra com proteção contra destruição acidental em produção. Staging deve receber o mesmo artefato aprovado para produção.

## 9. Metas de qualidade e carga

Metas iniciais para a plataforma educacional: disponibilidade mensal de 99,9% na v1.0 (objetivo, não garantia); p95 de leitura de API até 300 ms e escrita de resposta didática até 500 ms, medidos do cliente de teste no Brasil; erro HTTP 5xx inferior a 0,5% durante carga sustentada; relatório assíncrono com prazo especificado por tamanho do experimento. Excluir latência de autenticação de terceiros e explicitar outras exclusões nos relatórios.

| Cenário de teste | Usuários ativos simultâneos | Requisições/s assumidas (1 por usuário a cada 10 s) |
|---|---:|---:|
| A | 1.000 | 100 |
| B | 10.000 | 1.000 |
| C | 100.000 | 10.000 |

Cenários são hipóteses para planejamento, não previsão de tráfego. A v1.0 exige validar A; B e C são metas posteriores condicionadas a orçamento, quotas, testes e revisão. A carga inclui catálogo, progresso e experimentos com mix documentado, não operações financeiras. Executar testes smoke, ramp-up, pico e longa duração em ambiente isolado, com limites e teto de custo definidos. Medir erros, latência, CPU, memória, conexões de banco, filas e custo. Ajustar recursos com base em medições, não prometer capacidade pelo número de instâncias. Limitar experimentos computacionais para impedir abuso de recursos. Proibir tráfego de teste contra serviços de terceiros sem autorização.

## 10. Segurança, privacidade e operação

- TLS obrigatório, criptografia em repouso, banco privado, menor privilégio, MFA administrativo, segredo fora de código. Separar permissões do runtime e da CI.
- Validar autorização no backend por recurso. Proteção contra XSS, CSRF, injeção SQL, SSRF e abuso de API. Cookies seguros quando adotados, CORS restritivo, CSP e cabeçalhos de segurança.
- Usar dados mínimos, aviso de privacidade, fluxos de exportação/exclusão, política de retenção e revisão de conformidade LGPD. Não confundir residência de dados com conformidade legal automática.
- Logs estruturados com request_id, sem tokens ou respostas privadas. Telemetria de latência, erros, disponibilidade e recursos. Alarmes com responsáveis e runbooks.
- Backups automáticos e PITR; meta inicial de RPO 15 min e RTO 4 h, sujeita a testes de recuperação. Não declarar objetivo atingido sem evidência de restauração.
- Atualizações de segurança, inventário de dependências e SBOM. Verificar imagens e licenças, segredos, dependências e configuração de infraestrutura. Não liberar com vulnerabilidades críticas não tratadas.
- Procedimento de incidentes: identificar, conter, preservar evidências, recuperar, revisar e comunicar conforme obrigações aplicáveis.

## 11. Engenharia, CI/CD e custos

CI em pull requests: instalação frozen lockfile, lint, typecheck, testes unitários, integração com banco isolado, build, validação de contratos, varredura de segurança e Terraform validate quando aplicável. E2E em staging e teste de migrações antes de release. Branch principal protegida, pull request e CI obrigatórios, tags SemVer, artefatos imutáveis e changelog. Na fase de manutenção individual, a contagem de aprovações exigidas é zero. Com colaboradores, volta a ser obrigatória a revisão. Veja o [ADR 0003](docs/adr/0003-integracao-projeto-individual.md). Deploy para ambientes que geram custos e produção exige aprovação explícita do responsável. Não aplicar Terraform destrutivo automaticamente.

Migrações compatíveis com a versão anterior quando necessário (expand/contract). Rollback de aplicação usa artefato anterior; alterações de banco devem ter plano próprio e restauração testada. Usar backups e ensaio de recuperação; não afirmar que toda migração é reversível.

Custos: calcular separadamente computação, RDS, ALB, NAT/transferência, armazenamento, backups, WAF, logs, identidade e serviços auxiliares. Criar planilha de previsão e alertas em 50%, 80% e 100% do orçamento que o responsável informar. Alertas não são limites rígidos de cobrança. Não provisionar antes da aprovação de conta, região, quotas e teto de custos. Referência: https://calculator.aws/ .

## 12. Critérios globais de aceite

Uma versão só é concluída quando todos os requisitos aplicáveis estão implementados e testados, documentação atualizada, nenhuma violação de escopo identificada, build reproduzível e riscos abertos registrados. Não mascarar falhas com testes ignorados, mocks indevidos ou comentários TODO para requisito obrigatório. Relatar o que não pôde ser executado. O release de produção exige evidências de carga, segurança, recuperação, aprovação de orçamento e análise de privacidade. O projeto não inclui operação de apostas ou integração de pagamentos.

## 13. Referências oficiais consultadas

- Node.js LTS: https://nodejs.org/en/about/previous-releases
- Next.js requisitos: https://nextjs.org/docs/app/getting-started/installation
- NestJS requisitos v11: https://docs.nestjs.com/v11/first-steps
- pnpm compatibilidade: https://pnpm.io/installation
- AWS Fargate regiões: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate-Regions.html
- RDS PostgreSQL versões: https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-versions.html

Roadmap e regras de dependência estão nos arquivos ROADMAP.md e DEPENDENCIES.md. As versões de pacotes são linhas de referência, não um lockfile testado.
