# Auditoria do site NLBB · 28/11/2026

Complementa [`proposta-site-v2.md`](./proposta-site-v2.md), [`roadmap.md`](./roadmap.md) e [`integracao-nlbb-one.md`](./integracao-nlbb-one.md) (07/11/2026). Este documento registra o que foi verificado hoje, o que foi corrigido na branch `claude/busy-lamport-tb8o0o` e o que depende de informação da liga.

## 1. Estado encontrado

| Frente | Situação |
|---|---|
| **Dois sites no mesmo repo** | Next.js (App Router) com só a Home placeholder ("Fase 1.6 concluída…") e `/dev/showcase`; protótipo HTML completo na raiz, **não servido** pelo deploy. |
| **Navegação** | Header/footer do Next apontavam para 8 rotas inexistentes (404). Sem menu mobile. |
| **Dados na `main`** | 8 times fictícios, 10 jogos de jun–jul/2026 todos "agendado". Os dados reais (9 times, escudos, resultados até 27/09) estavam parados numa branch sem merge. |
| **Jogos depois de 27/09** | Nenhum registro no git. 17 e 18/10 constam como "a definir"; a temporada vai até 12/12 (segundo a análise de 07/11). |
| **Fotos** | Nenhuma foto real da liga: todas as imagens são banco gratuito (Pexels), carregadas a 1800px de um domínio externo. |
| **Inscrição** | Formulário enviava para o WhatsApp **fictício** `5514999999999`: toda inscrição se perdia. |
| **Contato** | "Comunidade WhatsApp" e "Instagram" com `href="#"`; Instagram aparecia como `@nlbb.bauru`. |
| **Ferramenta de design em produção** | Botão "TWEAKS" fixo em todas as páginas; painel aceitava `postMessage` de qualquer origem. |
| **Segurança de dependências** | 23 vulnerabilidades (2 críticas, 12 altas); `next@16.2.6`. |
| **Peso** | 5 famílias de fonte / 20 pesos (Anton e Barlow só usados pelo painel de tweaks); fotos externas de 1800px sem `srcset`. |
| **Qualidade** | 2 erros de lint; `/dev/showcase` publicado; sem `prefers-reduced-motion`; sem headers de segurança; sem `og:image`. |
| **NLBB One** | Nenhuma referência no código. Contrato proposto em `integracao-nlbb-one.md`; ainda sem URL/API conhecida. |

## 2. Corrigido nesta branch

1. Merge dos dados reais da Taça Bauru (9 times, escudos `.webp`, resultados, classificação automática) e dos documentos de 07/11.
2. Site único: o protótipo foi para `public/` e o Next o serve em URLs limpas (`/calendario`, `/taca-bauru`…) via `rewrites`; `.html` antigos redirecionam (308); `/invista` → `/patrocine` e `/imprensa` → `/contato` (temporário). Zero 404 no percurso de navegação.
3. Home placeholder removida; `/dev/showcase` devolve 404 em produção.
4. `NLBB_CONTATO` em `public/data.js`: fonte única de WhatsApp, comunidade, Instagram, e-mails e **link do NLBB One**. Sem número oficial, a inscrição abre e-mail preenchido para `times@` (nada se perde); botões de WhatsApp ficam escondidos até configurar.
5. Instagram unificado em `@nlbb.oficial` (**confirmar**).
6. Painel TWEAKS só com `?tweaks` na URL; `postMessage` restrito ao iframe pai.
7. Estados vazios para "próximos jogos" (antes a seção ficava em branco).
8. `prefers-reduced-motion`; `[hidden]` respeitado.
9. Headers: HSTS, nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy.
10. Dependências: `next`/`eslint-config-next` 16.4.6, `react` 19.3.1, OpenNext 1.20, Wrangler 4.169 → `npm audit`: 0 vulnerabilidades.
11. Fontes: 5 → 3 famílias. Lint e `tsc` limpos; build ok.
12. Escudos duplicados na raiz removidos (ficam em `public/escudos/`).

## 3. Pendente — depende da liga

| Preciso de | Para |
|---|---|
| Resultados e confrontos de **outubro a dezembro** (inclui 17–18/10, play-in, playoffs, final) | Calendário, classificação e campeão |
| **Fotos oficiais** (por jogo, com crédito e autorização de imagem) | Galeria, hero das páginas, `og:image` no WhatsApp |
| **O que é o NLBB One** (URL do app/painel; tem API, planilha ou banco?) | Link no site (`NLBB_CONTATO.nlbbOne`) e integração de placar/scout |
| Número oficial de WhatsApp e link da comunidade | Inscrição e contato |
| Confirmação do Instagram oficial | Links sociais |
| De onde sai a produção hoje (`nlbb.com.br`) | O git ainda não é a fonte da produção (não foi possível acessar o domínio deste ambiente) |

## 4. Próximas melhorias (em ordem)

1. **Fotos**: R2 + binding `IMAGES` (já declarado no `wrangler.jsonc`) com `srcset` e WebP/AVIF; galeria por jogo; `og:image` por página.
2. **Página de jogo** (`/jogos/[id]`) com placar, parciais, fotos e preview no WhatsApp.
3. **NLBB One — Fase A**: `lib/one/` com `LeagueDataSource` lendo `data.js`/JSON; depois `/admin/placar` e webhook (contrato em `integracao-nlbb-one.md`).
4. Formulários com backend (lead do footer, inscrição) em Route Handlers + D1 + Turnstile.
5. Portar as páginas para o App Router uma a uma (remover da lista `PAGINAS_ESTATICAS` em `next.config.ts`), unificando `data.js` e `content/*.json`.
6. CI (lint, tsc, build, audit) e Dependabot; `sitemap`/`robots`/JSON-LD.
7. `content/cotas.json` e `content/modalidades.json` contêm informação interna (valuation, conflito de interesse) — mover para fora do repositório público.
