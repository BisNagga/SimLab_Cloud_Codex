# ADR 0003 — Integração durante a manutenção individual

- Data — 2026-12-01
- Estado — aceito

## Contexto

O SimLab Cloud é mantido por uma única pessoa. A aprovação de revisão do autor do PR não conta na proteção de branch do GitHub. A exigência de um segundo revisor impedia a integração da Foundation apesar da CI aprovada.

## Decisão

Durante a manutenção individual, manter a exigência de pull request na `main` com zero aprovações obrigatórias. O check `Verificações do projeto`, vinculado ao GitHub Actions, continua obrigatório e em modo estrito. A regra vale para administradores e bloqueia force push e exclusão da branch. Com colaboradores, exigir novamente revisão elegível.

## Evidência

A configuração foi verificada pela API do GitHub antes do merge. O PR #1 integrou a revisão testada com a proteção ativa, e o workflow do push na `main` foi aprovado. [PR #1](https://github.com/BisNagga/SimLab_Cloud_Codex/pull/1) · [CI da main](https://github.com/BisNagga/SimLab_Cloud_Codex/actions/runs/46753143410)
