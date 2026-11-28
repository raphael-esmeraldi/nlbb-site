# NLBB · Nova Liga de Basquete Brasil — site

Site institucional e de competição da NLBB ("Onde Bauru joga"). Next.js 16 (App Router, React 19, Tailwind v4) publicado em Cloudflare Workers via OpenNext.

> Leia `AGENTS.md` antes de codar: esta versão do Next.js tem mudanças que não batem com o conhecimento prévio. A documentação local fica em `node_modules/next/dist/docs/` depois do `npm install`.

## Onde está o quê (nov/2026)

- **Site público:** páginas HTML em `public/*.html`, servidas em URLs limpas (`/calendario`, `/taca-bauru`…) pelas `rewrites` de `next.config.ts`.
- **Dados (times, jogos, resultados, contatos, link do NLBB One):** `public/data.js`. Para lançar um resultado, preencha `placarA`/`placarB` e troque `status` para `"finalizado"`; a classificação se recalcula sozinha.
- **Escudos:** `public/escudos/<slug>.webp`.
- **App Router (`app/`, `components/`):** design system GH Branding; as páginas serão portadas uma a uma.

## Documentação

- [`docs/auditoria-2026-11-28.md`](docs/auditoria-2026-11-28.md) — auditoria de 28/11: o que estava quebrado, o que foi corrigido, o que falta.

- [`docs/proposta-site-v2.md`](docs/proposta-site-v2.md) — análise profunda do estado atual e proposta de melhorias (UX/UI, motion, funções, otimizações, segurança), com referências.
- [`docs/integracao-nlbb-one.md`](docs/integracao-nlbb-one.md) — contrato de integração com o NLBB One (eventos, API, segurança, fotos, modelo de dados).
- [`docs/roadmap.md`](docs/roadmap.md) — Passo 0 e Sprints 0–3, tarefa a tarefa, com critérios de aceite.

## Stack

| Camada | Ferramenta |
|--------|------------|
| Framework | Next.js 16 (App Router, Turbopack), React 19 |
| Estilo | Tailwind CSS v4 (tokens em `app/globals.css` via `@theme`), fontes via `next/font` (Bebas Neue, IBM Plex Sans, IBM Plex Mono) |
| Deploy | Cloudflare Workers com `@opennextjs/cloudflare`; config em `wrangler.jsonc` (bindings `ASSETS`, `IMAGES`, `WORKER_SELF_REFERENCE`) |
| Conteúdo | JSON em `content/` (times, calendário, cotas, modalidades) e Markdown (manifesto) |

## Scripts

```bash
npm install          # dependências
npm run dev          # servidor local em http://localhost:3000
npm run lint         # ESLint
npm run build        # next build
npm run preview      # build OpenNext + preview local no runtime do Workers
npm run deploy       # build OpenNext + deploy
npm run upload       # build OpenNext + upload de versão (sem promover)
npm run cf-typegen   # gera cloudflare-env.d.ts a partir do wrangler.jsonc
```

## Estrutura

```
app/                  rotas (App Router): layout, home, dev/showcase, icon
components/layout/    Header, Footer, NextGameBanner (faixa contextual de próximo jogo)
components/ui/        Button, Card, Container, Input, Logo, Section
content/              dados e textos (times, calendário, cotas, modalidades, manifesto)
lib/                  calendar.ts (estado da faixa), utils.ts (cn)
public/               assets estáticos e _headers (cache de /_next/static)
docs/                 proposta, contrato de integração, roadmap
*.html, styles.css, nlbb.js, data.js   protótipo estático de referência (não é servido pelo Next)
```

## Estado atual

Fase 1.6: design system GH Branding v1.0 validado (`/dev/showcase`) e Home placeholder. As rotas linkadas no header ainda não existem; o plano de implementação está em `docs/roadmap.md`.

## Marca

GH Branding v1.0 — 4 cores (preto `#0a0a0a`, laranja `#e85a1a`, creme `#f4efe6`, cinza `#6b6b6b`), regra 60/25/15 com o preto dominante, cantos vivos, Bebas Neue para display e IBM Plex para texto e dados. Mantras: "Bora pro choque!", "Onde Bauru joga.", "Aqui se prova jogando."
