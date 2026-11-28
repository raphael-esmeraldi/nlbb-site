# Contrato de integração · Site NLBB ↔ NLBB One

**Versão:** 0.1 (proposta) · **Data:** 07/11/2026 · **Status:** aguardando confirmação do que é o NLBB One hoje (existe? quem desenvolve? tem API ou banco?). Este documento foi escrito para valer nos dois cenários: se o One existir, ele implementa este contrato; se ainda não existir, este documento é a especificação da API dele.

---

## 1. Princípios

1. **O One é a fonte de verdade operacional** (súmula, placar, escalações, scout, fotos). O site nunca escreve no One.
2. **O site é somente leitura e nunca cai com o One.** Ele guarda o último estado conhecido em D1 e mostra "atualizado há X min" sempre que o dado puder estar defasado.
3. **O site é dono do contrato.** Eventos e endpoints abaixo são a interface; o One (ou qualquer outra ferramenta de mesa) os implementa.
4. **O contrato nasce testado.** Enquanto o One não existir, a página `/admin/placar` do site emite exatamente os mesmos eventos. Quando o One chegar, ele só substitui o emissor.
5. **Tolerância à rede do ginásio.** Eventos são idempotentes, ordenados por `seq` e ressincronizáveis por `snapshot`; um cron de reconciliação cobre buracos.
6. **Privacidade por padrão.** Dados mínimos de atletas; consentimento de imagem registrado; fotos passam por moderação antes de publicar.

---

## 2. Camada de integração no site

```
lib/one/
  types.ts          # entidades (abaixo) — a única fonte de tipos para as páginas
  source.ts         # interface LeagueDataSource
  json-adapter.ts   # lê content/public/*.json (hoje)
  d1-adapter.ts     # lê D1 alimentado por eventos (Sprint 1)
  one-api-adapter.ts# pull da API do One (Sprint 2)
  events.ts         # validação (Zod) e aplicação de eventos no D1
  hmac.ts           # assinatura/verificação
```

```ts
export interface LeagueDataSource {
  getSeason(): Promise<Season>;
  listGames(filter?: { round?: number; team?: string; status?: GameStatus }): Promise<Game[]>;
  getGame(id: string): Promise<GameDetail | null>;     // inclui lineups, boxScore, media
  getStandings(): Promise<StandingsRow[]>;
  getLeaders(): Promise<Leaders>;
  listTeams(): Promise<Team[]>;
  getTeam(slug: string): Promise<TeamDetail | null>;
  getPlayer(id: string): Promise<PlayerDetail | null>;
  listMedia(filter: { gameId?: string; teamId?: string }): Promise<MediaAsset[]>;
}
```

As páginas consomem a interface, nunca os JSON. Hoje `components/layout/NextGameBanner.tsx` importa `content/times.json` e `lib/calendar.ts` importa `content/calendario.json`; os dois passam a usar o adapter.

---

## 3. Entidades

Identificadores: `slug` de time é estável e público (`country-side-ballers`); ids de jogo seguem `S1-R03-J02` (season, rodada, jogo) ou o id do One, desde que estável. Datas sempre em ISO 8601 **com offset** (`2026-11-11T19:00:00-03:00`).

| Entidade | Campos principais |
|----------|-------------------|
| `Competition` | `id`, `nome`, `categoria` (principal · kids · 3x3 · corporate · feminino) |
| `Season` | `id`, `competitionId`, `nome` ("Taça Bauru 2026"), `inicio`, `fim`, `fases[]` |
| `Phase` | `id`, `tipo` (classificacao · play-in · playoffs), `formato` (turno-returno · jogo-unico · melhor-de-3) |
| `Round` | `numero`, `phaseId`, `data` |
| `Game` | `id`, `seasonId`, `phaseId`, `round`, `homeTeam`, `awayTeam`, `inicio`, `venue{nome, cidade, endereco, mapaUrl}`, `status` (scheduled · live · final · postponed · cancelled), `periodo`, `relogio`, `placar{home, away}`, `periods[]` (parciais), `transmissaoUrl`, `ingressosUrl`, `sumulaUrl`, `seq`, `atualizadoEm` |
| `Lineup` | `gameId`, `teamSlug`, `titulares[playerId]`, `banco[playerId]`, `tecnico`, `publicadoEm` |
| `BoxScoreRow` | `gameId`, `teamSlug`, `playerId`, `numero`, `min`, `pts`, `reb`, `ast`, `stl`, `blk`, `to`, `fgm/fga`, `3pm/3pa`, `ftm/fta`, `pf`, `eff`, `plusMinus`, `titular` |
| `PlayByPlayEvent` (opcional) | `gameId`, `seq`, `periodo`, `relogio`, `tipo`, `teamSlug`, `playerId`, `pontos`, `placarApos` |
| `Team` | `slug`, `nome`, `nomeCurto`, `cidade`, `ginasio`, `cores[]`, `escudoUrl`, `fundacao`, `redes{instagram}`, `ativo` |
| `Player` | `id`, `teamSlug`, `nome`, `numero`, `posicao`, `altura`, `fotoUrl`, `certificadoEm`, `consentimentoImagem` (boolean), `menorDeIdade` (boolean; nunca a data de nascimento) |
| `StandingsRow` (derivada) | `teamSlug`, `j`, `v`, `d`, `pontosPro`, `pontosContra`, `saldo`, `pts`, `forma[]`, `posicao` |
| `Leaders` (derivada) | por categoria (`pts`, `reb`, `ast`, `eff`…): `[{playerId, teamSlug, media, jogos}]` |
| `MediaAsset` | `id`, `gameId`, `teamSlugs[]`, `playerIds[]`, `r2Key`, `width`, `height`, `credito`, `takenAt`, `publicado`, `tags[]` |
| `Article` | `slug`, `titulo`, `resumo`, `corpo` (MDX), `capaMediaId`, `gameId?`, `publicadoEm` |

Regras de classificação (como no protótipo): vitória = 2, derrota = 1; desempate: confronto direto, saldo no confronto, saldo geral, pontos pró. Classificação e líderes são **calculados por query** sobre `games` e `box_scores`; nunca existem como tabela editável.

---

## 4. Eventos (push do One para o site)

### 4.1 Envelope

```json
{
  "event_id": "evt_01JCK4Z9Y4M5X7Q8R2T3V6W8",
  "type": "game.score",
  "occurred_at": "2026-11-11T20:12:33-03:00",
  "game_id": "S1-R12-J01",
  "seq": 148,
  "data": { "periodo": "3Q", "relogio": "04:12", "placar": { "home": 61, "away": 58 } }
}
```

| Tipo | Quando | `data` |
|------|--------|--------|
| `game.scheduled` | jogo criado ou remarcado | `Game` completo |
| `game.lineup.published` | escalação liberada (ex.: 1h antes) | `Lineup[]` dos dois times |
| `game.started` | bola ao alto | `{ inicioReal }` |
| `game.score` | mudança de placar | `{ periodo, relogio, placar }` |
| `game.period` | fim de quarto | `{ periodo, periods[] }` |
| `game.finished` | final | `{ placar, periods[], boxScore[], mvpPlayerId }` |
| `game.snapshot` | ressincronização (a cada 60s em jogo ao vivo e sob demanda) | `GameDetail` completo |
| `roster.updated` | elenco alterado | `Team` + `Player[]` |
| `standings.updated` | opcional, só informativo | `StandingsRow[]` (o site recalcula e compara) |
| `media.added` | fotos publicadas | `[{ id, url, credito, takenAt, tags }]` |

### 4.2 Garantias

- **Idempotência:** `event_id` único; o site grava em `webhook_events(event_id PK)` e responde `200` para repetidos sem reprocessar.
- **Ordem:** `seq` monotônico por jogo; evento com `seq` menor que o atual é descartado (resposta `200`, log `out_of_order`).
- **Ressincronização:** `game.snapshot` substitui o estado inteiro do jogo; o One envia um snapshot ao reconectar.
- **Resposta rápida:** o handler valida, enfileira e responde `202` em < 50 ms; o processamento pesado (fotos) vai para uma **Cloudflare Queue**.
- **Retentativa:** o One repete com backoff exponencial até receber 2xx; o site tolera duplicatas.

### 4.3 Assinatura

Cabeçalho `X-NLBB-Signature: t=<unix_ts>,v1=<hex(hmac_sha256(secret, "<unix_ts>." + rawBody))>`.

- Janela de 5 minutos entre `t` e o relógio do servidor (replay).
- Comparação em tempo constante.
- Segredo em `wrangler secret put NLBB_ONE_WEBHOOK_SECRET`; rotação com dois segredos aceitos durante 24h.
- Em produção, `/api/one/*` também fica atrás de um **service token do Cloudflare Access** (barra na borda antes de chegar ao Worker).

```ts
// lib/one/hmac.ts (Workers runtime)
const enc = new TextEncoder();

export async function verifySignature(secret: string, header: string, rawBody: string, now = Date.now()) {
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const ts = Number(parts.t);
  if (!ts || Math.abs(now / 1000 - ts) > 300) return false;            // janela de 5 min
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${ts}.${rawBody}`)));
  const given = hexToBytes(parts.v1 ?? "");
  if (given.length !== mac.length) return false;
  return crypto.subtle.timingSafeEqual(mac, given);                     // extensão do runtime Workers
}
```

### 4.4 Handler

```
app/api/one/events/route.ts
  POST → lê rawBody → verifySignature → Zod(envelope) → D1: INSERT webhook_events (ignora duplicata)
       → se media.added: QUEUE.send(evento) ; senão applyEvent(evento) → revalidateTag('game:<id>'), 'standings', 'team:<slug>'
       → 202
```

Logs sem PII; métrica "último evento recebido" exposta em `/admin/status`.

---

## 5. API de leitura (pull do site para o One)

Usada pelo cron de reconciliação (a cada 5 min em dia de jogo, 1x/h fora) e por um re-sync manual. Versionada em `/v1`, JSON, `ETag`/`If-None-Match`, paginação `limit`/`offset`, autenticação por `Authorization: Bearer <token>` (segredo em `wrangler secret`).

| Método e caminho | Devolve |
|------------------|---------|
| `GET /v1/seasons/{id}` | `Season` com fases e rodadas |
| `GET /v1/games?season=&round=&updated_since=` | `Game[]` |
| `GET /v1/games/{id}` | `GameDetail` (jogo + lineups + boxScore + media ids) |
| `GET /v1/games/{id}/live` | payload leve `{status, periodo, relogio, placar, periods, seq}` com `Cache-Control: max-age=10` |
| `GET /v1/teams` · `GET /v1/teams/{slug}` | `Team[]` · `TeamDetail` com elenco |
| `GET /v1/players/{id}` | `PlayerDetail` com médias |
| `GET /v1/media?game_id=&team=&since=` | `MediaAsset[]` com URLs assinadas ou públicas |

Se o One for um app sem API própria, a alternativa é ele **escrever direto nos eventos do site** (seção 4) e o pull não existe.

---

## 6. Ao vivo

- **v1 (Sprint 1–2):** o Game Center tem uma ilha cliente `LiveScore` que consulta `/api/live/[id]` a cada 10–15 s enquanto `status === "live"`. O handler lê D1 e responde com `Cache-Control: public, max-age=10` (absorve picos). `aria-live="polite"` só anuncia mudança de placar; aviso visível após 60 s sem evento.
- **v2 (Sprint 3):** Durable Object `LiveGame` por jogo com WebSocket Hibernation (broadcast para até 32 mil conexões por objeto, sem custo de duração em repouso), num Worker separado `nlbb-live` que também roda o cron; o site liga via `durable_objects.bindings[script_name]`. Durable Object e não KV, porque KV é eventualmente consistente.

---

## 7. Fotos

```
One (ou fila) → R2 "nlbb-media" (original) → D1 media(publicado=false)
   → /admin/fotos (aprovação; bloqueio automático de atleta Kids sem consentimento; crédito obrigatório)
   → publicado=true → revalidateTag('game:<id>')
Entrega: app/img/[...key]/route.ts → R2.get → IMAGES.input().transform({width}).output({format}) → Cache-Control: immutable
```

- Formatos entregues: AVIF/WebP com fallback JPEG; larguras 480/960/1600; EXIF/GPS removidos.
- Download do original liberado para o time (link assinado com validade).
- Crédito no formato "Foto: Nome/NLBB" em toda publicação, inclusive no `opengraph-image`.
- Consentimento: `players.consentimentoImagem` vem da inscrição; para menores, consentimento do responsável. Fluxo "remover minha foto" em `/privacidade`.

---

## 8. Modelo D1 (esboço)

```sql
CREATE TABLE teams (slug TEXT PRIMARY KEY, nome TEXT NOT NULL, nome_curto TEXT, cidade TEXT, ginasio TEXT, cores TEXT, escudo_key TEXT, ativo INTEGER DEFAULT 1);
CREATE TABLE players (id TEXT PRIMARY KEY, team_slug TEXT REFERENCES teams(slug), nome TEXT NOT NULL, numero INTEGER, posicao TEXT, foto_key TEXT, consentimento_imagem INTEGER DEFAULT 0, menor_de_idade INTEGER DEFAULT 0, certificado_em TEXT);
CREATE TABLE games (id TEXT PRIMARY KEY, season_id TEXT, phase TEXT, round INTEGER, home_slug TEXT, away_slug TEXT, inicio TEXT NOT NULL, venue_json TEXT, status TEXT NOT NULL DEFAULT 'scheduled', periodo TEXT, relogio TEXT, placar_home INTEGER, placar_away INTEGER, periods_json TEXT, transmissao_url TEXT, ingressos_url TEXT, sumula_key TEXT, seq INTEGER DEFAULT 0, atualizado_em TEXT);
CREATE TABLE game_events (event_id TEXT PRIMARY KEY, game_id TEXT, seq INTEGER, type TEXT, occurred_at TEXT, payload TEXT, received_at TEXT);
CREATE TABLE lineups (game_id TEXT, team_slug TEXT, titulares TEXT, banco TEXT, tecnico TEXT, publicado_em TEXT, PRIMARY KEY (game_id, team_slug));
CREATE TABLE box_scores (game_id TEXT, player_id TEXT, team_slug TEXT, min INTEGER, pts INTEGER, reb INTEGER, ast INTEGER, stl INTEGER, blk INTEGER, tov INTEGER, fgm INTEGER, fga INTEGER, tpm INTEGER, tpa INTEGER, ftm INTEGER, fta INTEGER, pf INTEGER, eff INTEGER, plus_minus INTEGER, titular INTEGER, PRIMARY KEY (game_id, player_id));
CREATE TABLE media (id TEXT PRIMARY KEY, game_id TEXT, r2_key TEXT NOT NULL, width INTEGER, height INTEGER, credito TEXT NOT NULL, taken_at TEXT, publicado INTEGER DEFAULT 0, tags TEXT);
CREATE TABLE leads (id TEXT PRIMARY KEY, perfil TEXT, email TEXT, nome TEXT, consent_at TEXT, origem TEXT, ip_hash TEXT, created_at TEXT);
CREATE TABLE inscricoes (id TEXT PRIMARY KEY, time TEXT, cidade TEXT, categoria TEXT, responsavel TEXT, telefone TEXT, email TEXT, atletas INTEGER, obs TEXT, status TEXT DEFAULT 'recebida', consent_at TEXT, created_at TEXT);
CREATE INDEX idx_games_inicio ON games(inicio); CREATE INDEX idx_media_game ON media(game_id, publicado);
```

Backup: export noturno do D1 para R2 (`wrangler d1 export` via cron/CI). Retenção de leads: 24 meses.

---

## 9. Segurança e operação

- `/api/one/*`: service token do Access + HMAC + rate limit (binding `ratelimits`) + allowlist de IP opcional.
- Segredos: `NLBB_ONE_WEBHOOK_SECRET`, `NLBB_ONE_API_TOKEN`, `TURNSTILE_SECRET` em `wrangler secret`; `secrets.required` no `wrangler.jsonc`; `.dev.vars` local.
- `/admin/*`: Cloudflare Access (login Google) + checagem do cabeçalho `Cf-Access-Jwt-Assertion` no Worker.
- Observabilidade: logs do Worker (ligados), alerta se nenhum evento chegar por 10 min com jogo `live`; página `/admin/status` com último evento, lag e fila.
- Runbook: (1) One fora do ar → site segue com último estado; (2) placar errado → `game.snapshot` manual pelo `/admin/placar`; (3) foto indevida → despublicar em `/admin/fotos` (purge do cache pela tag); (4) rotação de segredo → dois segredos por 24h.

---

## 10. Fases

| Fase | Entrega | Pré-requisito |
|------|---------|---------------|
| A — agora | `lib/one/` com `JsonAdapter`; todas as páginas lendo a interface | Dados reais em `content/public/` |
| B — Sprint 1 | D1 + `D1Adapter`; `/admin/placar` emitindo eventos; `/api/one/events`; `/api/live/[id]` | Workers Paid; Access |
| C — Sprint 2 | `OneApiAdapter`; webhooks reais; Queue de fotos; cron de reconciliação; moderação | Contrato aceito pelo One |
| D — Sprint 3 | Durable Object para ao vivo; play-by-play; push notifications | Volume justificar |

---

## 11. Perguntas em aberto

1. O One existe? Em que stack? Tem banco próprio (se Postgres, Hyperdrive permite leitura direta; se SQLite/local, só eventos)?
2. Quem anota a súmula em jogo (mesa oficial, voluntário, app)? Com que confiabilidade de rede no ginásio?
3. O scout "Líderes da Taça" que já aparece em produção vem de onde hoje (planilha, app, Genius/FIBA LiveStats, NBN23)?
4. Fotos: quem fotografa, em que resolução, quanto tempo após o jogo, e quem aprova?
5. Há termo de uso de imagem na inscrição? Existe categoria Kids ativa?
