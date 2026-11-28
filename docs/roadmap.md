# Roadmap · Site NLBB v2

**Data:** 07/11/2026 · Estimativas são relativas (S ≤ 0,5 dia · M 1–2 dias · L 3–5 dias) para uma pessoa dev full-stack. Proposta completa em [`proposta-site-v2.md`](./proposta-site-v2.md); contrato de integração em [`integracao-nlbb-one.md`](./integracao-nlbb-one.md).

**Definição de pronto (vale para todas as tarefas):** `npm run lint` e `tsc --noEmit` limpos · `opennextjs-cloudflare build` ok · sem 404 no percurso header/footer · contraste ≥ 4,5:1 nos pares usados · funciona sem JavaScript onde for formulário · `prefers-reduced-motion` respeitado · sem PII em logs.

---

## Passo 0 — alinhar antes de construir (dias)

| # | Tarefa | Por quê | Tamanho |
|---|--------|---------|---------|
| 0.1 | Descobrir de onde a produção (`nlbb.com.br`) é publicada e trazer esse código para o repositório; Workers Builds a partir de `main` | O git não reflete o site no ar (produção tem `/noticias`, scout, 9 times) | M |
| 0.2 | Substituir os dados fictícios pelos reais: 9 times, rodadas de 12/08 a 12/12/2026, resultados já jogados, ginásio, `@nlbb.oficial`, e-mails oficiais | Faixa e páginas dependem disso | S |
| 0.3 | `next@^16.3.3`, `react`/`react-dom@^19.2.6`, `@opennextjs/cloudflare` e `wrangler` atuais; `npm audit`; `npm run build` | Advisories de 2026 | S |
| 0.4 | `npm install` e ler `node_modules/next/dist/docs/` antes de codar (regra do `AGENTS.md`) | Next 16 difere do conhecimento prévio | S |
| 0.5 | Confirmar com a liga: NLBB One (existe? API? banco?), 8 ou 9 times, direitos das fotos, plano Workers Paid, itens públicos de `cotas.json`/`modalidades.json` | Decisões que mudam o desenho | — |

---

## Sprint 0 — parar de sangrar (1 semana)

| # | Tarefa | Arquivos | Reuso | Aceite | Tam. |
|---|--------|----------|-------|--------|------|
| 1 | `typedRoutes: true`, `redirects()` para URLs de produção, `headers()` de segurança (HSTS, nosniff, Referrer-Policy, Permissions-Policy, CSP Report-Only) | `next.config.ts` | — | Build falha com `href` inexistente; headers visíveis em `curl -I` | S |
| 2 | CI: lint, typecheck, build OpenNext, `npm audit`; Dependabot; `cf-typegen` versionado | `.github/workflows/ci.yml`, `.github/dependabot.yml`, `cloudflare-env.d.ts`, `package.json` (script `typecheck`) | — | PR vermelho quando qualquer passo falha | S |
| 3 | Marcar conteúdo público: flag `publico` em `cotas.json`; mover cenários/CV de `modalidades.json` para `content/internal/` (fora do site) | `content/public/*.json`, `content/internal/*.json` | — | `grep Salutem app components` vazio após build | S |
| 4 | Rotas reais portando copy do protótipo e dos JSON: `/a-liga`, `/manifesto`, `/times`, `/calendario`, `/taca-bauru`, `/patrocine`, `/invista`, `/imprensa`, `/contato`, `/faq`, `/inscricao`, `/privacidade` + `not-found.tsx`, `error.tsx` | `app/<rota>/page.tsx`, `app/not-found.tsx`, `app/error.tsx` | `Container`, `Section` (default → `ink`), `Button`/`LinkButton`, `Card`, classes `t-*`, `nlbb-rule`, `Logo` | Playwright percorre todos os links do header e footer sem 404; FAQ com `<details>` nativo | L |
| 5 | Menu mobile acessível e estado ativo | `components/layout/MobileMenu.tsx` (client; `<dialog>`, foco preso, Esc, `aria-expanded`), `components/layout/NavLink.tsx` (`aria-current` via `usePathname`), `Header.tsx` | `Logo`, `LinkButton` | Teclado e leitor de tela; sem scroll do fundo; alvo ≥ 44px | M |
| 6 | Contraste: texto preto sobre laranja no `track-a`, faixa "Hoje", `Section flame`, `Card accent`; mantras em `gray-400`; mono label mínimo 11px; token `--color-fg-on-flame`; pares permitidos documentados | `components/ui/Button.tsx`, `NextGameBanner.tsx`, `Section.tsx`, `Card.tsx`, `app/page.tsx`, `app/globals.css` | — | axe sem violações de contraste | S |
| 7 | Fuso e dinamismo da faixa: `lib/time.ts` (`America/Sao_Paulo` via `Intl`), jogos com `inicio` ISO com offset, `lib/calendar.ts` reescrito mantendo a união `BannerState`, `NextGameBanner` dinâmico (`connection()`); estado "entre rodadas" na Home | `lib/time.ts`, `lib/calendar.ts`, `components/layout/NextGameBanner.tsx`, `app/page.tsx`, `content/public/calendario.json` | `getBannerState` (manter API) | Teste com `now` = 21:30 BRT mostra "Hoje"; build não congela o estado | M |
| 8 | Motion com freio: `@media (prefers-reduced-motion: reduce)` global; `--ease-nlbb` aplicado; marquee de mantras em CSS com pausa | `app/globals.css`, `components/ui/Marquee.tsx` | `.animate-nlbb-pulse` | Com reduced motion: nada se move | S |
| 9 | A11y: ids válidos no footer (slug), `useId()` nos inputs, `Card interactive` vira link/botão, skip link para `#conteudo`, `lang`, landmarks | `Footer.tsx`, `components/ui/Input.tsx`, `Card.tsx`, `app/layout.tsx` | — | axe e VoiceOver sem erros | S |
| 10 | `/dev/showcase` devolve `notFound()` em produção | `app/dev/showcase/page.tsx` | — | 404 em prod, 200 em dev | S |
| 11 | SEO/social: `opengraph-image.tsx` global, `sitemap.ts`, `robots.ts` (noindex fora de prod), `viewport` com `themeColor`, `icon.svg` outlined substituindo `icon.tsx`, canonical | `app/opengraph-image.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/layout.tsx`, `app/icon.svg` | `Logo` (converter wordmark em paths) | Preview correto no WhatsApp e no X; favicon em Bebas | M |
| 12 | Infra: `workers_dev: false` + domínio custom; `.dev.vars.example`; README real; apagar `data.js`; mover protótipo para `docs/prototipo-estatico/` | `wrangler.jsonc`, `.dev.vars.example`, `README.md`, raiz | — | `git ls-files` sem `.html` na raiz | S |

---

## Sprint 1 — liga viva (2 semanas)

| # | Tarefa | Arquivos | Aceite | Tam. |
|---|--------|----------|--------|------|
| 13 | D1: migração inicial, cliente, schemas Zod, seed a partir dos JSON, binding `DB` | `migrations/0001_init.sql`, `lib/db.ts`, `lib/schema.ts`, `scripts/seed.ts`, `wrangler.jsonc` | Migração aplicada local e remoto; páginas lendo D1 | M |
| 14 | Camada `lib/one/` com `LeagueDataSource`, `JsonAdapter` e `D1Adapter`; páginas migradas para a interface | `lib/one/*` | Nenhum `import … .json` em páginas/componentes | M |
| 15 | Classificação e líderes calculados (V=2/D=1; desempate: confronto direto, saldo, pontos pró) | `lib/standings.ts`, `lib/leaders.ts`, `components/game/StandingsTable.tsx`, `components/game/FixtureRow.tsx` (portas de `.classif`/`.fixture`) | Bate com a súmula da última rodada; tabela responsiva com coluna sticky | M |
| 16 | Game Center: 3 estados na mesma URL, OG image por jogo (Bebas carregada via `fetch` no `ImageResponse`; fallback PNG), JSON-LD `SportsEvent`, logística do ginásio | `app/jogos/page.tsx`, `app/jogos/[id]/page.tsx`, `app/jogos/[id]/opengraph-image.tsx`, `components/game/*` | Link no WhatsApp mostra placar; estados pré/ao vivo/pós renderizam com dados de teste | L |
| 17 | Calendário `.ics` por time e geral | `app/api/calendario.ics/route.ts` | Evento abre no Google Agenda e Apple no fuso certo e se atualiza | S |
| 18 | Formulários com backend: lead, inscrição, contato (Zod + Turnstile + honeypot → D1; checkbox LGPD; e-mail de confirmação; WhatsApp secundário) | `app/api/lead/route.ts`, `app/api/inscricao/route.ts`, `app/api/contato/route.ts`, `components/forms/*`, `app/privacidade/page.tsx` | Funciona sem JS; duplicata não quebra; spam bloqueado | M |
| 19 | `/admin/placar` (Server Action → `games` + `game_events`) atrás do Cloudflare Access; `/api/one/events` com HMAC e idempotência; `/api/live/[id]` | `app/admin/placar/page.tsx`, `app/api/one/events/route.ts`, `app/api/live/[id]/route.ts`, `lib/one/hmac.ts`, `lib/one/events.ts` | Placar atualizado do celular aparece na faixa e no Game Center em ≤ 10 s | L |
| 20 | Times e notícias: `/times/[slug]`, `/noticias` em MDX com reels embutidos | `app/times/[slug]/page.tsx`, `app/noticias/page.tsx`, `app/noticias/[slug]/page.tsx`, `content/noticias/*.mdx` | URLs de produção preservadas | M |
| 21 | Galeria: R2 + entrega via `IMAGES`, página `/fotos` e bloco no Game Center; crédito obrigatório | `app/img/[...key]/route.ts`, `app/fotos/page.tsx`, `components/media/Gallery.tsx`, `wrangler.jsonc` (R2) | AVIF/WebP, EXIF removido, LCP ok | M |
| 22 | `/patrocine` e `/invista` completos (comparador de cotas, logo wall por tier, mídia kit, lead) e `/imprensa` com press kit | `app/patrocine/page.tsx`, `app/invista/page.tsx`, `app/imprensa/page.tsx`, `public/press/*` | Só campos públicos aparecem | M |

---

## Sprint 2 — NLBB One (2–3 semanas)

| # | Tarefa | Aceite | Tam. |
|---|--------|--------|------|
| 23 | `OneApiAdapter` (pull `/v1`), cron de reconciliação (5 min em dia de jogo), `/admin/status` | Re-sync fecha buracos simulados | M |
| 24 | Webhooks reais do One + Queue para `media.added` + moderação em `/admin/fotos` (bloqueio Kids sem consentimento) | Foto publicada aparece no Game Center após aprovação | L |
| 25 | Escalações, box score e MVP no Game Center; perfil `/atletas/[slug]` com médias | Dados batem com a súmula | L |
| 26 | Cache: `cacheComponents`, `"use cache"` + `cacheTag`, OpenNext com R2 incremental cache + DO queue + tag cache; revalidação por tag disparada pelos eventos | `revalidateTag` reflete em ≤ 5 s; sem cache dummy | M |
| 27 | PWA (manifest, ícones, offline da página do jogo) + push "jogo começa em 1h" e "final" | Opt-in e opt-out funcionam | M |
| 28 | "Craque da Rodada" com login leve (e-mail/WhatsApp) e "presented by" | Um voto por pessoa por rodada | M |

---

## Sprint 3 — engajamento e receita (contínuo)

Palpite da rodada · newsletter double opt-in (SPF/DKIM/DMARC) · sócio-torcedor e ingressos · loja · transparência (DRE, súmulas) · multi-competição (Kids, 3x3, Corporate, Feminino) · dashboard de exposição/ROI para patrocinador · Durable Object para ao vivo · arquivo por temporada.

---

## Riscos e dependências

| Risco | Mitigação |
|-------|-----------|
| Produção publicada fora do git (Passo 0.1) | Nada entra em produção até o git ser a única fonte |
| NLBB One indefinido | `/admin/placar` emite os mesmos eventos; o contrato não depende do One existir |
| Workers Free limita SSR a 10 ms de CPU | Plano Paid antes do Sprint 1 |
| Cache do OpenNext mal configurado silencia atualizações | Sprint 1 usa páginas dinâmicas; cache só no Sprint 2 com teste de revalidação |
| CSP com nonce torna tudo dinâmico | Começar em Report-Only sem nonce |
| Direito de imagem (menores) | Consentimento na inscrição; moderação antes de publicar |
| Cadência de CVEs do Next em 2026 | Dependabot + `npm audit` no CI |
