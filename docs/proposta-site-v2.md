# NLBB · Site v2 — análise profunda e proposta de melhorias

**Data:** 07/11/2026 · **Escopo:** repositório `raphael-esmeraldi/nlbb-site` (Next.js 16 + Tailwind v4 + Cloudflare Workers/OpenNext) e protótipo estático na raiz · **Documentos irmãos:** [`integracao-nlbb-one.md`](./integracao-nlbb-one.md) (contrato de integração) e [`roadmap.md`](./roadmap.md) (sprints, tarefas, critérios de aceite).

---

## 1. Sumário executivo

1. **O repositório está atrás da produção.** Páginas indexadas de `nlbb.com.br` e a imprensa local mostram uma Taça Bauru real em andamento (12/08 a 12/12/2026, 9 times, líderes do scout, notícias). O código versionado tem uma Home placeholder, times fictícios e calendário de junho. Antes de qualquer sprint, o código que publica a produção precisa entrar no git (Passo 0 do roadmap).
2. **Oito links do header levam a 404** (`/a-liga`, `/manifesto`, `/times`, `/calendario`, `/imprensa`, `/contato`, `/invista`, `/patrocine`) e **não existe menu mobile**. Quem chega pelo Instagram no celular vê logo e um botão "Patrocine".
3. **A faixa "próximo jogo" é calculada no build e em UTC.** O estado HOJE / D-x / AO VIVO congela na hora do deploy e, à noite em Bauru, "hoje" já virou "amanhã".
4. **O botão primário reprova contraste** (creme sobre laranja = 3,1:1). Preto sobre laranja (5,6:1) resolve e o protótipo já fazia isso.
5. **Sem SEO social.** Nenhuma imagem OG, sitemap, robots ou dados estruturados. O link compartilhado no WhatsApp, canal nº 1 do público, sai sem preview.
6. **Dependências com avisos de segurança de 2026.** `next@16.2.6` está abaixo de 16.2.11 (bypass de proxy/SSRF) e de 16.3.3 (RCE via AVIF no otimizador de imagens). Sem CI, sem `npm audit`.
7. **Conteúdo interno sensível está versionado como conteúdo de site** (conflito de interesse nomeado, valuation, currículo do fundador) em `content/cotas.json` e `content/modalidades.json`, sem marcação do que é público.
8. **O que vale ouro e deve ficar:** o design system GH Branding v1.0 (tokens, tipografia, logos, botões, cards), a máquina de estados da faixa contextual, o conteúdo de marca (manifesto, mantras, "tells" de profissionalismo) e o deploy em Workers com binding `IMAGES` já pronto para fotos.
9. **Primeiro sprint (1 semana):** rotas reais portando o protótipo, menu mobile acessível, correção de fuso e dinamismo da faixa, contraste, `prefers-reduced-motion`, headers de segurança, OG/sitemap/robots, CI, atualização de dependências, flag de conteúdo público.
10. **Tese da integração com o NLBB One:** o site é somente leitura; o One é a fonte de verdade operacional; o site é dono do contrato (eventos + API de leitura), e um **placar manual em `/admin/placar`** escreve os mesmos eventos que o One vai escrever. O contrato nasce testado antes de o One existir.

---

## 2. Diagnóstico do código

Severidade: **P0** bloqueia o uso real do site · **P1** segurança, acessibilidade ou credibilidade · **P2** higiene.

### 2.1 P0 — bloqueadores

| # | Achado | Onde | Correção |
|---|--------|------|----------|
| 1 | Navegação aponta para 8 rotas inexistentes; não há `not-found.tsx`/`error.tsx`. | `components/layout/Header.tsx:6-13,54,61` · `components/layout/Footer.tsx:7-32` · `app/` só tem `page.tsx` e `dev/showcase` | Criar as rotas portando o protótipo e os JSON; ativar `typedRoutes: true` em `next.config.ts` para que um `href` inexistente quebre o build. |
| 2 | Sem menu mobile: nav `hidden … lg:flex`, sem burger. | `Header.tsx:37-40` | `MobileMenu.tsx` com `<dialog>`, foco preso, Esc, `aria-expanded`; `NavLink` com `aria-current`. |
| 3 | Newsletter faz `POST /api/lead`; a rota não existe. Sem consentimento LGPD nem anti-bot. | `Footer.tsx:86-106` | Route Handler com Zod + Turnstile + honeypot → D1; checkbox de consentimento com link para `/privacidade`. |
| 4 | Dados irreais em plena temporada: 10 jogos de jun–jul/2026, todos `agendado`, sem `rodada`/`fase`/`transmissao_url`; datas caem em **sábados** (13/06/2026 é sábado) enquanto o site diz "quartas, 19h"; times fictícios; Home publica "Fase 1.6 … Fase 2.1". `getBannerState()` devolve `none`, `getProximoJogos()` devolve `[]`. | `content/calendario.json` · `content/times.json` · `app/page.tsx:54` · `lib/calendar.ts:38-87` | Substituir pelos dados reais da Taça Bauru 2026; adicionar `rodada`, `fase`, `competicao`, `inicio` (ISO com offset), `transmissao_url`, `ingressos_url`; criar o estado "entre rodadas / off-season" da Home. |
| 5 | Faixa contextual congelada no build e com fuso errado: `NextGameBanner` renderiza no layout prerenderizado; `toISOString()` dá a data em UTC (o Worker roda em UTC), então após 21h em Bauru o "hoje" vira "amanhã"; `new Date("YYYY-MM-DD")` (UTC) misturado com `new Date("…T00:00:00")` (local) gera off-by-one em `daysUntil`. | `lib/calendar.ts:40,41,55,82` · `app/layout.tsx:72` | `lib/time.ts` com `America/Sao_Paulo` via `Intl.DateTimeFormat`; jogos com `inicio` ISO com offset; `NextGameBanner` dinâmico (`connection()`) ou cacheado com `cacheLife` curto; teste unitário com `now` = 21:30 BRT. |
| 6 | `/dev/showcase` vai para produção (só `noindex`). | `app/dev/showcase/page.tsx:10` | `notFound()` quando `NODE_ENV === "production"`, ou mover para rota só de dev. |

### 2.2 P1 — segurança, acessibilidade, credibilidade

| # | Achado | Onde | Correção |
|---|--------|------|----------|
| 7 | Dependências com advisories 2026: `next@16.2.6` < 16.2.11 (lote de jul/2026: bypass de proxy, SSRF, cache poisoning) e < 16.3.3 (GHSA-2xp9-vwfh-vxw4, ago/2026, RCE via AVIF no otimizador; só afeta quem liga `formats: ['image/avif']`, e no Workers não há `sharp`, mas a atualização é obrigatória). `react`/`react-dom` 19.2.4 < 19.2.6. Sem CI, sem `npm audit`, sem `tsc --noEmit`. | `package.json:17-21` | `next@^16.3.3`, `react`/`react-dom@^19.2.6`, `@opennextjs/cloudflare` atual; `npm audit` e `typecheck` no CI; Dependabot. |
| 8 | Conteúdo interno sensível versionado como conteúdo público: "Operadoras de saúde não-Unimed-Bauru (conflito de interesse Salutem)"; valuation R$ 200M e cenários 2030; currículo pessoal do fundador. `cotas.json` não tem flag de publicação; importado num client component, vai para o bundle. | `content/cotas.json:95-105` · `content/modalidades.json:6-22,46` | Flag `publico` por item; separar `content/public/` de `content/internal/`; nunca importar JSON interno em componentes cliente. |
| 9 | Contraste: creme `#f4efe6` sobre laranja `#e85a1a` = **3,10:1** (AA exige 4,5:1 em texto de 14–16px). Afeta o botão `track-a`, a faixa "Hoje" (12px), `Section flame` e `Card accent`. Preto sobre laranja = **5,57:1**; o protótipo já usava preto sobre laranja em `::selection` e no `.btn-primary`. `text-nlbb-gray-500` sobre preto = **3,72:1** (reprova para a faixa de mantras em 10–14px); `gray-400` dá 6,44:1. `t-mono-label` desce a 10px no mobile. | `components/ui/Button.tsx:10` · `components/layout/NextGameBanner.tsx:60` · `components/ui/Section.tsx:17` · `components/ui/Card.tsx:15` · `app/page.tsx:69` · `app/globals.css:176` · `styles.css:51,99` | Texto `nlbb-ink` sobre laranja (token `--color-fg-on-flame`); mantras em `gray-400`; mínimo de 11–12px para o mono label; documentar os pares permitidos em `globals.css`. |
| 10 | Acessibilidade: `aria-labelledby="footer-A Liga"` (espaço = lista de ids inválida); `Input` deriva `id` de `name` e duplica quando há dois forms na página (newsletter + contato); `Card interactive` é `div` com `cursor-pointer` sem papel nem teclado; sem skip link; sem `aria-current`; tabelas sem padrão responsivo. | `Footer.tsx:52-54` · `components/ui/Input.tsx:22` · `Card.tsx:35` | Ids com slug; `useId()`; `Card` interativo vira `<a>`/`<button>`; skip link para `#conteudo`; `aria-current="page"`; tabelas com `<caption>`, `scope`, primeira coluna sticky. |
| 11 | Motion sem freio: só `nlbb-pulse` existe; `--ease-nlbb` definido e não usado; **nenhum** `prefers-reduced-motion` no código; `scroll-behavior: smooth` global; o protótipo tem marquee de 38s e reveal infinito. | `app/globals.css:59,76,214-221` · `styles.css:204,361` | Regra global `@media (prefers-reduced-motion: reduce)`; sistema de motion da seção 7. |
| 12 | SEO/social: sem `sitemap.ts`, `robots.ts`, `opengraph-image`, JSON-LD (`SportsOrganization`, `SportsEvent`, `SportsTeam`), canonical, `viewport.themeColor`. | `app/layout.tsx:28-59` | Convenções de arquivo do App Router; OG por jogo e por time; JSON-LD nas páginas de jogo/time. |
| 13 | Cutover sem redirecionamentos: a produção tem `/noticias` e scout/líderes; o repo não tem as rotas nem `redirects()`. Links de bio e Google quebrariam. | `next.config.ts` | Inventariar URLs de produção e mapear em `redirects()`; preservar `/noticias`. |
| 14 | Headers de segurança: nenhum (CSP, HSTS, `frame-ancestors`, Referrer-Policy, Permissions-Policy, nosniff). `public/_headers` só cacheia `/_next/static/*` e **vale só para assets estáticos**, não para respostas do Worker. `workers_dev` default ligado → host `*.workers.dev` duplicado e indexável. | `public/_headers:3-4` · `wrangler.jsonc` | `headers()` em `next.config.ts`; CSP começa em `Report-Only`; `workers_dev: false` + domínio custom. |
| 15 | Cache ISR do OpenNext ausente: `revalidate`, `revalidateTag` e `"use cache"` não persistem entre isolates sem `incrementalCache` + `queue` + `tagCache`. "Atualiza a cada rodada" falharia em silêncio. | `open-next.config.ts:8` | Sprint 1: páginas de jogo dinâmicas lendo D1; Sprint 2: `r2IncrementalCache` + `doQueue` + `doShardedTagCache`. |
| 16 | Identidade e contatos inconsistentes: `@nlbb.bauru` (protótipo) × `@nlbb.oficial` (oficial); e-mails `contato@`, `comercial@`, `imprensa@`, `times@` variando por página; regra 60/25/15 documentada de três jeitos (comentários do `globals.css` dizem laranja 25% / creme 10%; a Home diz creme 25% / laranja+cinza 15%; o showcase mostra 60/25/10/5). | `app/globals.css:12-14,34` · `app/page.tsx:14` · `app/dev/showcase/page.tsx:171-202` · `contato.html:56-61` | Uma fonte de verdade para identidade/contatos em `content/public/liga.json`; um texto único para a regra de cor no `globals.css`. |

### 2.3 P2 — higiene

| # | Achado | Onde | Correção |
|---|--------|------|----------|
| 17 | Duas fontes de verdade para times e calendário, com nomes divergentes ("Pederneiras Basquete Clube" × "Pederneiras BC"). `escudo: null` em todos os times. | `content/*.json` × `data.js` | Apagar `data.js`; escudos em SVG no R2. |
| 18 | `Section` default `cream` contradiz o "60% preto"; `Card default` e `Input` usam `bg-white` (fora da paleta); `--color-nlbb-gray-50` duplica o creme; tokens semânticos (`--color-bg`, `--color-fg`) definidos e não usados. | `Section.tsx:31` · `Card.tsx:13` · `Input.tsx:11` · `globals.css:17,35-43` | Default `ink`; `bg-nlbb-cream`; usar os tokens semânticos ou removê-los. |
| 19 | Logos em SVG `<text>` com webfont (`fontFamily="var(--font-display)"`): FOUT no logo e quebra em OG image; `app/icon.tsx` pede "Bebas Neue" ao `ImageResponse` sem carregar a fonte, então o favicon sai em fallback. | `components/ui/Logo.tsx:54,88,174` · `app/icon.tsx:32` | Wordmark em paths (outline) → `icon.svg` estático e logos robustos. |
| 20 | Protótipo estático e `nlbb.js`/`styles.css` na raiz; README é o template do create-next-app; sem `cloudflare-env.d.ts` nem `.dev.vars.example`. | raiz do repo | Mover protótipo para `docs/prototipo-estatico/`; README real; `cf-typegen` no CI. |

### 2.4 Pontos fortes a preservar

- Design system fiel ao manual: 4 cores, cantos vivos, sombra dura, barra laranja, 6 níveis tipográficos em classes `t-*`, três variantes de logo.
- `next/font` com Bebas + IBM Plex; utilitário `cn()`; componentes base limpos e tipados.
- Máquina de estados da faixa contextual (`live` → `today` → `d-window` → `post` → `none`): a lógica é boa, só precisa de fuso correto e render dinâmico.
- Conteúdo de marca forte e consistente: manifesto, mantras, "tells" de profissionalismo, cotas com contrapartidas claras, perfis de recusa.
- Deploy moderno: Workers via Wrangler autoconfig, observability ligada, binding `IMAGES` já declarado.

---

## 3. Públicos e o que cada um precisa resolver

| Público | Chega por | Pergunta nº 1 | O que o site precisa entregar |
|---------|-----------|---------------|-------------------------------|
| Torcedor (Bauru e região, celular, 4G) | Instagram, WhatsApp, Google "Taça Bauru" | "Quando e onde é o jogo? É grátis? Quem ganhou? Cadê as fotos?" | Faixa de placares, página do jogo com preview no WhatsApp, calendário com "adicionar à agenda", galeria por jogo, classificação. |
| Atleta e time | Link do técnico, inscrição | "Como inscrevo? Regulamento, taxa, prazo. Minha escalação, meu scout, minha página." | Inscrição com backend e status, regulamento PDF, página do time, perfil do atleta com médias, download das fotos. |
| Patrocinador (PME local → marca regional) | Comercial, indicação | "Quanto custa, o que ganho, quem já está, como provo o retorno?" | Cotas comparáveis, logo wall por tier, "presented by" em propriedades nomeadas, mídia kit, relatório de exposição. |
| Investidor (Track B) | Pitch, rede | "Tese, governança, números, materiais." | `/invista` com tese pública, governança, data room sob NDA. |
| Imprensa | Google, assessoria | "Logos, fotos oficiais, releases, quem fala pela liga." | `/imprensa` com press kit vetorial, releases, fotos com crédito, credenciamento. |
| Comunidade (árbitros, mesa, voluntários, famílias Kids) | Boca a boca | "Como participo? Meu filho pode aparecer nas fotos?" | Canal de voluntariado em `/contato`, política de imagem e consentimento para menores. |

---

## 4. Arquitetura de informação v2

```
/                         Home contextual (pré-jogo · ao vivo · pós-jogo · entre rodadas)
/jogos                    Calendário e resultados (por rodada · lista · mês; filtros na URL; .ics)
/jogos/[id]               Game Center (3 estados na mesma URL)
/classificacao            Tabela com critérios de desempate + chaveamento play-in/playoffs
/scout                    Líderes por rodada (já existe em produção; preservar URL)
/times · /times/[slug]    Hub do time: escudo, cores, elenco, forma, jogos, fotos
/atletas/[slug]           Perfil: número, posição, médias, jogo a jogo, certificado homologado
/taca-bauru · /taca-bauru/2026   Competição e arquivo por temporada
/noticias · /noticias/[slug]     Recaps e notas (MDX em content/; já existe em produção)
/a-liga                   Governança, tells, diretoria, transparência (estatuto, regulamento, súmulas, DRE)
/manifesto · /faq · /contato · /privacidade · /regulamento
/patrocine · /invista · /inscricao · /imprensa · /fotos · /ao-vivo
/admin/placar · /admin/fotos     Operação (Cloudflare Access)
/api/one/events · /api/one/media · /api/live/[id] · /api/lead · /api/inscricao · /api/calendario.ics
```

- **Header:** 5 itens (Jogos, Classificação, Times, Taça Bauru, A Liga) + CTA duplo (Patrocine / Inscreva seu time) + drawer mobile; faixa contextual acima.
- **Footer:** colunas Liga / Participe / Marca / Fala com a gente, newsletter com consentimento, identidade cruciforme, créditos.
- **Redirecionamentos:** inventariar as URLs de produção antes do cutover e mapear em `redirects()`.

---

## 5. Home contextual

A Home muda com o estado da competição. Um único componente de servidor decide o estado a partir do calendário em `America/Sao_Paulo`.

| Estado | Hero | Módulos seguintes |
|--------|------|-------------------|
| Pré-jogo (até 7 dias antes) | "Próximo choque": times, data, ginásio, contagem regressiva, botões Transmissão / Como chegar / Adicionar à agenda | Faixa da rodada, classificação compacta, líderes, fotos da última rodada |
| Ao vivo | Placar grande por quarto com relógio, selo AO VIVO pulsante, link para `/jogos/[id]` e player | Faixa da rodada com outros jogos, classificação |
| Pós-jogo (24–48h) | Resultado, MVP/"Herói da Partida", 6 fotos, link para o recap | Próximo jogo, classificação atualizada, líderes |
| Entre rodadas / off-season | Campeão ou "inscrições abertas", próxima data conhecida | Produtos (Taça Bauru, Kids, 3x3, Corporate), manifesto, patrocinadores |

Módulos fixos abaixo do hero, nesta ordem: faixa de placares da rodada (scroll horizontal, mobile-first) → classificação compacta (top 4 + link) → líderes do scout (3 categorias) → fotos da última rodada → notícias (3) → manifesto teaser ("Prova, não promessa") → produtos → patrocinadores por tier → newsletter / comunidade WhatsApp.

---

## 6. UX/UI por página

### 6.1 Game Center (`/jogos/[id]`)

Uma URL, três estados, mesma estrutura de abas.

- **Pré-jogo:** times com escudos e cores, data/hora em horário de Brasília, contagem regressiva, ginásio com mapa, **horário de abertura, entrada (gratuita ou ingresso), estacionamento, acessibilidade PCD**, transmissão, escalações prováveis (quando publicadas pelo One), retrospecto e últimos 5 resultados, "adicionar à agenda" (Google / Apple / `.ics`).
- **Ao vivo:** placar por quarto com relógio, selo AO VIVO, abas **Box score** (por time) · **Lance a lance** · **Estatísticas de equipe**, player da transmissão, barra de placar fixa no mobile, atualização automática (10–15s) com "atualizado há Xs", `aria-live="polite"`.
- **Pós-jogo:** FINAL com parciais, destaques e MVP, box score completo, galeria com crédito, reels (D+2), recap, súmula em PDF, próximo jogo de cada time.
- **Social:** `opengraph-image` por jogo (placar ou confronto + data) e JSON-LD `SportsEvent`.

Referências: EuroLeague Media Game Center (box score, play-by-play, escalações) e shot chart; padrão de URL do NBA.com `/game/<slug>/box-score`; abas de match centre de Sportmonks/Onside.

### 6.2 Calendário (`/jogos`)

Visões **por rodada** (padrão), lista e mês; filtros por time, fase e ginásio guardados na URL; faixa horizontal de dias no mobile com o dia atual centralizado; fuso explícito ("19h · horário de Brasília"); links de transmissão e ingresso por jogo; **assinatura `.ics` por time** (`/api/calendario.ics?time=slug`) que se atualiza sozinha, além do download único. Referências: Angel City FC (botões "add" e "download" por mandante/visitante), FotMob (Apple/Outlook/ICS/Google por time), TeamSnap (feed iCal assinável).

### 6.3 Classificação (`/classificacao`)

Tabela calculada a partir dos jogos finais (vitória = 2, derrota = 1, como no protótipo), com critérios de desempate explícitos (confronto direto, saldo, pontos pró), coluna de forma (últimos 5), chaveamento visual de play-in e playoffs. Tabela semântica com `<caption>`, cabeçalho e primeira coluna sticky, colunas secundárias escondidas no mobile.

### 6.4 Time (`/times/[slug]`) e atleta (`/atletas/[slug]`)

Time: hero com escudo, cores do uniforme como token (`--team-primary`) aplicado só em detalhes (o preto da marca segue como base), cidade e ginásio, elenco com números, forma, próximos jogos e resultados, galeria. Atleta: número grande em Bebas, posição, médias da temporada, jogo a jogo, galeria, selo "certificado homologado NLBB". Dados pessoais mínimos: nunca data de nascimento.

### 6.5 Taça Bauru (`/taca-bauru`)

Formato em 3 passos (classificação → play-in → playoffs), os três troféus com nome e época, convidados da edição, regulamento em PDF, arquivo por temporada (`/taca-bauru/2026`).

### 6.6 Patrocine (`/patrocine`)

Comparador de cotas a partir dos campos públicos de `cotas.json` (Master, Gold, Silver, Apoio, Naming de Evento, Transmissão), logo wall por tier com link e um parágrafo por parceiro, "presented by" em propriedades nomeadas ("Craque da Rodada apresentado por X", "Classificação por Y"), perfis de recusa resumidos (sem nomes de terceiros), mídia kit em PDF, formulário de lead com Turnstile. Referências: WNBA All-Star Voting "presented by Ally"; ativação digital supera logo parado (Sponsorship Collective, Greenfly).

### 6.7 Invista (`/invista`)

Tese em uma frase, modalidades marcadas como `publico_no_site`, governança (estatuto, conselhos, DRE trimestral), data room sob NDA via formulário. Cenários financeiros e currículos ficam fora do site público.

### 6.8 Inscrição (`/inscricao`)

Wizard de 3 passos (time → responsável → categoria/documentos), backend com validação, Turnstile e consentimento LGPD, confirmação por e-mail, status e prazos, documentos necessários, WhatsApp como canal secundário (não o único).

### 6.9 Imprensa (`/imprensa`)

Press kit com logos vetoriais (paths, não `<text>`), cores e tipografia, releases, fotos oficiais com crédito, contatos e credenciamento.

### 6.10 Fotos (`/fotos`)

Galeria por jogo e rodada, crédito obrigatório por foto (padrão "Foto: Nome/NLBB", como faz a LNB), download do original liberado para o time, moderação antes de publicar, respeito ao consentimento de imagem.

### 6.11 A Liga (`/a-liga`)

Tells de profissionalismo, diretoria, origem, produtos e uma seção de **transparência** com estatuto, regulamento, súmulas em PDF e DRE trimestral — a prova material de "o que não está no DRE não aconteceu".

---

## 7. Sistema de motion

**Princípio:** movimento serve ao placar e à leitura, não ao espetáculo. Sem firula.

- **Tokens:** durações 120 / 200 / 320 / 600 ms; `--ease-nlbb` (já existe em `globals.css:59`) para entradas e `cubic-bezier(0.16, 1, 0.3, 1)` para saídas.
- **Regra global:** `@media (prefers-reduced-motion: reduce)` zera `scroll-behavior`, `animation-duration` e `transition-duration`.
- **Padrões:**
  1. Reveal ao rolar com `animation-timeline: view()` sob `@supports` (porta do `.reveal` do protótipo, sem JavaScript).
  2. Marquee dos mantras em CSS puro, pausa em hover e foco, parado em reduced motion.
  3. Placar com `tabular-nums` (`.font-mono-nums` já existe) e transição de 200 ms só no dígito alterado; nada de count-up em números institucionais.
  4. Pulso AO VIVO (já existe) só com `no-preference`.
  5. Hover de card com sombra dura de 4px (já existe) e deslocamento de 2px.
  6. View Transitions (React 19.2) só entre lista de jogos → Game Center e galeria → foto; cancelar em reduced motion.
  7. Tipografia cinética no hero uma vez por sessão, ≤ 600 ms, letras entrando em sequência.
  8. Skeletons para dados do One (tabela, box score), nunca spinner.
  9. Troca de abas no Game Center com crossfade de 120 ms.
  10. Header que encolhe ao rolar (altura e logo), scroll-hint no hero.

Referências: categoria Sports da Awwwards (sites de F1 e de atletas pela tipografia), guia de kinetic typography (um momento forte por seção, cuidado com o custo no mobile), cancelamento de View Transitions com reduced motion (Shopify).

---

## 8. Novas funções, priorizadas por impacto × esforço

| # | Função | Impacto | Esforço | Por quê |
|---|--------|---------|---------|---------|
| 1 | Game Center + OG image por jogo | Alto | Médio | É o link que circula no WhatsApp. |
| 2 | Classificação e líderes calculados no servidor | Alto | Baixo | "Tells de profissionalismo" só valem com número na tela. |
| 3 | Faixa ao vivo/próximo jogo correta + `.ics` | Alto | Baixo | Reaproveita a máquina de estados existente. |
| 4 | Placar manual em `/admin/placar` | Alto | Baixo | Ponte enquanto o One não existe; voluntário atualiza da mesa pelo celular. |
| 5 | Inscrição, lead e contato com backend | Alto | Baixo–médio | D1 + Turnstile + LGPD; WhatsApp vira secundário. |
| 6 | Página do time com elenco e galeria | Médio–alto | Médio | Atleta compartilha; patrocinador vê o jersey. |
| 7 | Notícias em MDX com reels embutidos | Médio | Baixo | Preserva a rota de produção; D+2 vira hábito. |
| 8 | Press kit em `/imprensa` | Médio | Baixo | Imprensa local já cobre a liga. |
| 9 | Perfil de atleta com scout | Médio | Médio | Depende do One. |
| 10 | PWA + push "jogo começa em 1h" / "final" | Médio | Médio | Retenção do torcedor. |
| 11 | "Craque da Rodada" com login leve (e-mail ou WhatsApp) | Médio | Médio | Modelo WNBA ID: dado primário do fã + propriedade patrocinável. |
| 12 | Palpite da rodada / bolão | Médio | Médio | Modelo TBT; alinhado a "fantasy + produtos digitais" da tese. |
| 13 | Newsletter double opt-in | Médio | Baixo | Exige SPF/DKIM/DMARC. |
| 14 | Sócio-torcedor, ingressos, loja | Alto (receita) | Alto | Fase 3. |
| 15 | Transparência: DRE e súmulas publicados | Médio | Baixo | Credibilidade institucional. |
| 16 | Multi-competição (Kids, 3x3, Corporate, Feminino) | Médio | Médio | Modelo de dados já prevê `competitions`. |
| 17 | Dashboard de exposição/ROI para patrocinador | Médio | Médio | Começa como relatório mensal. |

---

## 9. Integração com o NLBB One (resumo)

Detalhe completo em [`integracao-nlbb-one.md`](./integracao-nlbb-one.md).

- **Princípios:** o One é a fonte de verdade operacional; o site é somente leitura e não cai se o One cair; o site é dono do contrato e o One o implementa; enquanto o One não existir, `/admin/placar` escreve os mesmos eventos.
- **Camada no site:** `lib/one/` com interface `LeagueDataSource` e adapters `JsonAdapter` (hoje) e `OneApiAdapter` (futuro). Páginas consomem a interface, nunca o JSON direto.
- **Dados:** D1 com `games`, `game_events` (ledger), `lineups`, `box_scores`, `media`, `teams`, `players`; classificação e líderes derivados por query.
- **Push:** webhooks assinados (HMAC, janela de 5 min, idempotência por `event_id`, ordem por `seq`, `snapshot` para ressincronizar) → fila para fotos → revalidação por tag.
- **Pull:** cron a cada 5 min como reconciliação (rede ruim no ginásio).
- **Ao vivo:** polling de 10–15s primeiro; Durable Object com WebSockets depois.
- **Fotos:** R2 + binding `IMAGES`, EXIF removido, crédito obrigatório, moderação, consentimento (Kids).

---

## 10. Otimizações

### 10.1 Rendering e cache
- Sprint 1: páginas com dado de jogo **dinâmicas** (`connection()`), lendo D1 via `getCloudflareContext({ async: true })`. Simples e correto.
- Sprint 2: `cacheComponents: true`, `"use cache"` com `cacheTag('game:<id>')`, `revalidateTag(tag, 'max')` (assinatura nova do Next 16, conferir na doc local), OpenNext com `r2IncrementalCache` + `doQueue` + `doShardedTagCache`.
- **OpenNext × vinext:** a Cloudflare passou a recomendar `vinext` para apps Next novos e mantém o OpenNext para apps existentes. Recomendação: ficar no OpenNext, rodar `npx vinext check` como spike e reavaliar quando o vinext tiver pré-renderização estática.
- **Custo:** SSR em produção pede Workers Paid (o Free limita a 10 ms de CPU por request).

### 10.2 Imagens e fontes
- `next/image` com o binding `IMAGES` (AVIF/WebP, `sizes` corretos, `priority` só na imagem de LCP).
- Galeria entregue por `app/img/[...key]/route.ts` lendo do R2 e transformando com `IMAGES` (EXIF/GPS removidos, cache `immutable`), egress zero.
- Fontes: cortar pesos (Plex Sans 400/600/700, Mono 400), manter `display: swap`.

### 10.3 SEO
- `sitemap.ts`, `robots.ts` (noindex fora de produção), `opengraph-image` global, por jogo e por time, canonical, JSON-LD (`SportsOrganization`, `SportsEvent`, `SportsTeam`), títulos por página.

### 10.4 Performance e orçamento
- Metas Core Web Vitals no p75: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1.
- Orçamento de JS por rota < 120 kB gzip; sem vídeo de hero; Lighthouse mobile com perfil de celular barato.

### 10.5 DX, CI e observabilidade
- GitHub Actions: lint, typecheck, `opennextjs-cloudflare build`, `npm audit`, Lighthouse CI, Playwright percorrendo header e footer (zero 404).
- Dependabot; `cf-typegen` versionado; `.dev.vars.example`; README real.
- Cloudflare Web Analytics (sem cookies), logs do Worker (já ligados), alerta de "webhook parado há mais de X min" em dia de jogo.
- Higiene: apagar `data.js`; mover o protótipo para `docs/prototipo-estatico/`.

---

## 11. Segurança

1. **Dependências:** `next` ≥ 16.3.3, `react`/`react-dom` ≥ 19.2.6, `@opennextjs/cloudflare` atual; `npm audit` no CI; Dependabot; acompanhar o changelog de WAF da Cloudflare (a cadência de CVEs do Next em 2026 foi alta).
2. **Headers:** `headers()` em `next.config.ts` com HSTS (`max-age=63072000; includeSubDomains; preload`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restritiva, CSP com `frame-ancestors 'none'`. CSP começa em `Report-Only` sem nonce; nonce via `proxy.ts` só se necessário (torna todas as páginas dinâmicas).
3. **Rotas de dev:** `/dev/showcase` devolve `notFound()` em produção.
4. **Formulários:** Turnstile com `siteverify` no servidor, binding `ratelimits` + regra de rate limiting do WAF em `/api/*`, Zod, honeypot, resposta mínima; Server Actions tratadas como endpoints públicos (nunca `'null'` em `allowedOrigins`).
5. **E-mail:** provedor transacional com SPF/DKIM/DMARC configurados para `nlbb.com.br`; double opt-in na newsletter.
6. **Webhooks:** service token do Cloudflare Access em `/api/one/*` + HMAC-SHA256 sobre `timestamp.body`, janela de 5 min, comparação em tempo constante, idempotência por `event_id`.
7. **Segredos:** `wrangler secret put` em produção, `.dev.vars` local, `secrets.required` no `wrangler.jsonc`; nada em `vars`.
8. **Operação:** `/admin/*` atrás do Cloudflare Access; `workers_dev: false`; `noindex` em previews; backup noturno do D1 para R2; 2FA e branch protection no GitHub.
9. **LGPD:** política de privacidade, opt-in específico para marketing, finalidade e retenção (24 meses para leads), encarregado identificado, direitos do titular (acesso e exclusão), minimização (sem data de nascimento pública), IP hasheado, sem PII em logs. **Direito de imagem por atleta e consentimento de responsável para menores (Kids)**, fluxo "remover minha foto". Cloudflare Web Analytics não usa cookies, o que dispensa banner.
10. **Apostas:** se houver naming `.bet.br` (previsto na tese), seguir as regras da SPA/MF para publicidade de apostas; nunca em páginas Kids; placements por competição.

---

## 12. Roadmap (resumo)

Detalhe em [`roadmap.md`](./roadmap.md).

| Etapa | Duração | Entrega |
|-------|---------|---------|
| Passo 0 — alinhar | dias | Código de produção no git, dados reais, dependências atualizadas, dúvidas respondidas pelo dono. |
| Sprint 0 — parar de sangrar | 1 semana | Rotas reais, menu mobile, fuso/dinamismo da faixa, contraste, reduced motion, headers, OG/sitemap/robots, CI, conteúdo público marcado. |
| Sprint 1 — liga viva | 2 semanas | D1, classificação e líderes, Game Center, `.ics`, formulários com backend, `/admin/placar`, eventos do One, páginas de time, notícias, galeria, press kit. |
| Sprint 2 — NLBB One | 2–3 semanas | Adapter real, webhooks + fila, cron de reconciliação, escalações, box score, moderação de fotos, perfil de atleta, cache ISR, PWA/push, Craque da Rodada. |
| Sprint 3 — engajamento e receita | contínuo | Palpite, newsletter, sócio/ingressos, loja, transparência, multi-competição, dashboard de patrocínio, ao vivo via Durable Object. |

---

## 13. O que costuma passar batido

1. **Logística do ginásio** na página do jogo: mapa, horário de abertura, entrada, estacionamento, acessibilidade PCD. É a pergunta nº 1 de quem vem do Instagram.
2. **Direito de imagem e menores (Kids):** consentimento por atleta, responsável legal, fluxo "remover minha foto", nunca publicar data de nascimento.
3. **Súmula e regulamento públicos** em PDF: a prova dos "tells" e o fim das brigas de tabela.
4. **Arquivo de temporada:** URLs com ano e export noturno do D1 para R2. A Season 1 precisa existir em 2030.
5. **Rede do ginásio:** integração tolerante a lacunas (idempotência, snapshot, "atualizado há X min" sempre visível).
6. **E-mail no spam:** SPF/DKIM/DMARC de `nlbb.com.br` e double opt-in.
7. **Celular barato + 4G:** orçamento de JS por rota, sem vídeo de hero, Lighthouse mobile em perfil modesto.
8. **Cutover:** redirecionar as URLs de produção para não quebrar links de bio e Google.

---

## 14. Pontos a confirmar com a liga

1. O que é o **NLBB One** hoje: existe, quem desenvolve, tem API ou banco? (O contrato em `integracao-nlbb-one.md` foi escrito para valer nos dois casos.)
2. De onde a **produção** é publicada e como trazer esse código para o git.
3. **8 ou 9 times** na Taça Bauru (fontes divergem) e o calendário oficial com resultados já jogados.
4. Quem **fotografa** e quem detém os direitos das fotos; existe termo de imagem na inscrição?
5. Quais itens de `cotas.json` e `modalidades.json` são **públicos**.
6. Orçamento: plano **Workers Paid** para SSR e Cloudflare Access para `/admin`.

---

## 15. Referências

Só URLs devolvidas pela pesquisa desta sessão. Itens marcados *(via busca)* não puderam ser abertos pela rede desta sessão e foram lidos pelo resumo do buscador.

**Contexto NLBB**
- Site oficial *(via busca)*: https://www.nlbb.com.br/ · https://www.nlbb.com.br/noticias
- JCNET/Sampi — criação da liga: https://sampi.net.br/bauru/noticias/2996967/esporte/2026/08/liga-e-criada-e-bauru-e-regiao-terao-torneio-amador-de-basquete
- JCNET/Sampi — abertura (Country Side Ballers 79–74 Unesp): https://sampi.net.br/bauru/noticias/3001027/esporte/2026/08/country-side-ballers-vence-unesp-na-abertura-da-taca-bauru
- JCNET/Sampi — festa de abertura: https://sampi.net.br/bauru/noticias/3001026/esporte/2026/08/taca-bauru-comeca-com-exibicoes-e-festa-no-panela-de-pressao
- 94 FM: https://www.94fm.com.br/noticias/taca-bauru-um-novo-campeonato-vai-movimentar-o-basquete-na-cidade/
- 96 FM Bauru: https://96fmbauru.com.br/nlbb-lanca-oficialmente-a-taca-bauru-competicao-que-vai-fortalecer-o-basquete-em-bauru-e-regiao

**Ligas e UX**
- EuroLeague Media Game Center: https://mediagamecenter.euroleague.net/ · shot chart: https://live.euroleague.net/shootingchart?gamecode=44&seasoncode=E2025 · editorial "Game Center": https://www.euroleaguebasketball.net/euroleague/news/game-center-round-10-el2627/
- F1 (relançamento 2025): https://www.formula1.com/en/latest/article/formula-1-launches-new-website-and-personalised-mobile-app.1knZbPSCZ2tS2z6ADRn2Gs · https://www.gpblog.com/en/news/big-changes-hit-f1s-app-and-website-fans-now-in-the-drivers-seat
- Unrivaled: https://en.wikipedia.org/wiki/Unrivaled_(basketball) · https://frontofficesports.com/unrivaled-basketball-debuts-bold-business-plan-in-miami
- BIG3 (times por cidade): https://big3.com/news/big3-debuts-eight-all-new-location-based-teams-in-transition-to-home-market-model-for-season-8
- TBT (bracket e bolão): https://www.foxsports.com/stories/other/how-watch-2026-tbt-schedule-bracket-tv-channels-streaming-dates
- WNBA All-Star Voting "presented by Ally" e WNBA ID: https://www.wnba.com/news/wnba-all-star-voting-2026 · https://pr.nba.com/wnba-all-star-voting-2025
- NBB/LNB: Basquetpass https://maquinadoesporte.com.br/nbb/com-nbb-basquetpass-liga-nacional-de-basquete-quer-construir-relacao-mais-direta-com-fas/ · Genius Sports https://maquinadoesporte.com.br/basquete/liga-nacional-de-basquete-e-genius-sports-estendem-parceria-para-2023-2024/ · https://insidersport.com/2023/09/05/genius-sports-extends-collaboration-with-brazilian-basketball/ · galerias com crédito https://lnb.com.br/galerias/retrospectiva-2014
- NBA.com, padrão de URL de jogo: `https://www.nba.com/game/<slug>/box-score`
- Match centre (abas): https://docs.sportmonks.com/football-widgets/our-widgets/livescore-widgets/match-centre · https://onsidearena.com/methodology/match-data
- Calendário: Angel City FC https://angelcity.com/2026-schedule-calendar-download · FotMob https://www.fotmob.com/teams/1874/synccalendar/1e · TeamSnap https://helpme.teamsnap.com/article/128-subscribe-to-a-team-schedule
- Patrocínio: https://sponsorshipcollective.com/sponsorship-activation-fulfillment-renewal/ · https://www.greenfly.com/blog/digital-media-exchange/deliver-digital-activation-drive-sponsor-value/ · https://websites.verlete.com/features/sponsor-engagement/

**Dados e integração**
- FIBA LiveStats: https://about.fiba.basketball/en/services/data-and-video-solutions/fiba-live-stats · widgets: https://z3n-acgetir.zendesk.com/hc/en-us/articles/13386904437527
- Genius Sports Warehouse API: https://developer.geniussports.com/ · https://sportingpulse.freshdesk.com/support/solutions/articles/9000008009-api-feed-overview-and-documentation · streaming: https://helpdesk.geniussports.com/hc/en-gb/articles/12987828381084-LiveStats-Data-Streaming
- Sportradar push feeds: https://developer.sportradar.com/basketball/docs/nba-ig-push
- NBN23 (súmula eletrônica; uso pela FPB é inferência): https://nbn23.com/?p=6008 · https://ireland.basketball/-basketball-ireland-agrees-long-term-digital-scoresheet-deal-with-nbn23
- GameChanger widget: https://help.gc.com/hc/en-us/articles/35264725635725
- Segurança de webhooks: https://www.svix.com/resources/webhook-university/security/webhook-security-101/ · https://docs.adyen.com/development-resources/webhooks/secure-webhooks/verify-hmac-signatures.md

**Cloudflare**
- OpenNext: https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/ · vinext: https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/index.md · autoconfig: https://developers.cloudflare.com/workers/framework-guides/automatic-configuration/
- Caching OpenNext *(via busca)*: https://opennext.js.org/cloudflare/caching · imagens *(via busca)*: https://opennext.js.org/cloudflare/howtos/image · wrangler: https://developers.cloudflare.com/workers/wrangler/configuration/
- Limites: https://developers.cloudflare.com/workers/platform/limits/ · https://developers.cloudflare.com/changelog/post/2026-09-04-increased-worker-size-limit/
- Headers de assets: https://developers.cloudflare.com/workers/static-assets/headers/ · previews: https://developers.cloudflare.com/workers/previews/custom-domains/
- Turnstile: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ · rate limiting: https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ · formulários: https://developers.cloudflare.com/use-cases/solutions/protect-sensitive-forms-fraud-abuse/
- Segredos: https://developers.cloudflare.com/workers/configuration/secrets/ · https://developers.cloudflare.com/changelog/post/2026-03-24-secrets-config-property/
- Durable Objects WebSockets: https://developers.cloudflare.com/durable-objects/best-practices/websockets/ · R2 público: https://developers.cloudflare.com/r2/buckets/public-buckets/ · Queues: https://developers.cloudflare.com/queues/tutorials/handle-rate-limits/
- Storage: https://developers.cloudflare.com/workers/platform/storage-options/ · Hyperdrive: https://developers.cloudflare.com/hyperdrive/ · Payload CMS: https://blog.cloudflare.com/payload-cms-workers/
- CVEs: https://developers.cloudflare.com/changelog/post/2026-05-06-react-nextjs-vulnerabilities/ · https://developers.cloudflare.com/changelog/post/2026-08-26-emergency-waf-release/ · https://developers.cloudflare.com/waf/change-log/changelog/2/

**Next.js e React**
- Next.js 16 *(via busca)*: https://nextjs.org/blog/next-16 · upgrade: https://nextjs.org/docs/app/guides/upgrading/version-16 · CSP: https://nextjs.org/docs/app/guides/content-security-policy · https://next.centralcsp.com/en/blog/csp-nonce-nextjs
- Advisories: https://thehackernews.com/2026/08/nextjs-patches-critical-avif-and.html · https://advisories.gitlab.com/npm/next/GHSA-2xp9-vwfh-vxw4/ · https://www.cvelogic.com/cve/CVE-2026-27978

**Acessibilidade, motion e performance**
- WCAG 2.2 target size: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html · contraste: https://framer.com/help/articles/understanding-contrast-ratio
- Tabelas responsivas: https://developer.chrome.com/docs/modern-web-guidance/guides/ui-atoms/responsive-table · https://dev.to/logrocket/improving-responsive-data-table-ux-with-css-2ngi
- Core Web Vitals: https://web.dev/articles/vitals · Tailwind v4 theme: https://tailwindcss.com/docs/theme
- Motion: https://www.awwwards.com/websites/sports/ · https://www.digitalsilk.com/web-design/web-trends/kinetic-typography/ · https://shopify.dev/docs/storefronts/themes/best-practices/performance/cancel-view-transitions-on-interaction
