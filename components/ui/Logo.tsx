import { cn } from "@/lib/utils";

/**
 * Sistema de Logos NLBB — GH Branding v1.0 (2026-05-27)
 * Fonte canônica: /NLBB/site/brand/10-gh-branding-v1.md
 *
 * "A força está no peso da letra e na composição editorial." — slide 18
 *
 * SEM pictograma · SEM glifo · SEM círculo · SEM N estilizado · SEM arco de 3 pontos
 *
 * 3 variantes oficiais:
 *
 *   principal    — Wordmark "NLBB" Bebas + barra accent laranja
 *                  Uso: header desktop · banner · OG image
 *                  Tamanho mínimo: 120px largura digital
 *
 *   assinatura   — Layout cruciforme editorial:
 *                  NLBB central + bar + 4 metadados de canto (mono) + 2 dots laranja
 *                  Uso: /a-liga · pitch decks · papel timbrado · footer institucional
 *
 *   simplificado — "NLBB" + barra, sem metadados (< 120px · mobile · favicon HiDPI)
 *                  Uso: header mobile · `app/icon.tsx` · app icon
 */

interface LogoProps {
  className?: string;
  variant?: "principal" | "assinatura" | "simplificado";
}

export function Logo({ className, variant = "principal" }: LogoProps) {
  if (variant === "assinatura") return <LogoAssinatura className={className} />;
  if (variant === "simplificado") return <LogoSimplificado className={className} />;
  return <LogoPrincipal className={className} />;
}

/* ──────────────────────────────────────────────────────────────────────────
 * PRINCIPAL · Wordmark + barra — versão padrão (header desktop · banner)
 * Wordmark "NLBB" em Bebas Neue pesada + barra laranja full-width.
 * currentColor = cream sobre ink (padrão) ou ink sobre cream (invertido).
 * ────────────────────────────────────────────────────────────────────────── */
function LogoPrincipal({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 88"
      className={cn("h-9 w-auto", className)}
      role="img"
      aria-label="NLBB · Nova Liga de Basquete Brasil"
      fill="none"
    >
      <title>NLBB · Nova Liga de Basquete Brasil</title>
      <text
        x="0"
        y="76"
        fontFamily="var(--font-display)"
        fontSize="80"
        fontWeight="400"
        fill="currentColor"
        letterSpacing="3"
      >
        NLBB
      </text>
      {/* Barra accent laranja — ornamento codificado do manual */}
      <rect x="0" y="80" width="280" height="6" fill="#e85a1a" />
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * SIMPLIFICADO · Wordmark compacta (mobile header · favicon HiDPI)
 * Mesma estrutura do principal, proporções ajustadas para larguras < 120px.
 * ────────────────────────────────────────────────────────────────────────── */
function LogoSimplificado({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 62"
      className={cn("h-8 w-auto", className)}
      role="img"
      aria-label="NLBB"
      fill="none"
    >
      <title>NLBB</title>
      <text
        x="0"
        y="52"
        fontFamily="var(--font-display)"
        fontSize="56"
        fontWeight="400"
        fill="currentColor"
        letterSpacing="2"
      >
        NLBB
      </text>
      <rect x="0" y="56" width="200" height="5" fill="#e85a1a" />
    </svg>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * ASSINATURA · Layout cruciforme editorial
 *
 * Estrutura codificada do GH Branding (slide 18):
 *
 *   [NOVA LIGA DE BASQUETE]      [BRASIL · EST 2026]
 *   ─────────────────────────────────────────────────
 *   ●           N L B B           ●
 *               ━━━━━━━
 *   ─────────────────────────────────────────────────
 *   [BAURU · SÃO PAULO]          [ONDE BAURU JOGA ▸]
 *
 * Metadados: IBM Plex Mono · caixa alta · tracking aberto
 * Dots laranja como pontos de articulação (slide 18)
 * ────────────────────────────────────────────────────────────────────────── */
function LogoAssinatura({ className }: { className?: string }) {
  const flame = "#e85a1a";

  return (
    <svg
      viewBox="0 0 480 180"
      className={cn("w-full max-w-sm", className)}
      role="img"
      aria-label="NLBB · Nova Liga de Basquete Brasil · Est. 2026 · Bauru · São Paulo"
      fill="none"
    >
      <title>
        NLBB · Nova Liga de Basquete Brasil · Est. 2026 · Bauru · São Paulo
      </title>

      {/* ── Metadados superiores ──────────────────────────────────────── */}
      <text
        x="0"
        y="20"
        fontFamily="var(--font-mono)"
        fontSize="10.5"
        fill="currentColor"
        opacity="0.45"
        letterSpacing="2.8"
      >
        NOVA LIGA DE BASQUETE
      </text>
      <text
        x="480"
        y="20"
        fontFamily="var(--font-mono)"
        fontSize="10.5"
        fill="currentColor"
        opacity="0.45"
        letterSpacing="2.8"
        textAnchor="end"
      >
        BRASIL · EST 2026
      </text>

      {/* ── Linha separadora fina topo ──────────────────────────────── */}
      <line
        x1="0"
        y1="28"
        x2="480"
        y2="28"
        stroke="currentColor"
        strokeWidth="0.75"
        opacity="0.15"
      />

      {/* ── Dots de articulação (laterais do NLBB) ──────────────────── */}
      <circle cx="18" cy="88" r="4.5" fill={flame} />
      <circle cx="462" cy="88" r="4.5" fill={flame} />

      {/* ── Wordmark central NLBB ────────────────────────────────────── */}
      <text
        x="240"
        y="115"
        fontFamily="var(--font-display)"
        fontSize="96"
        fontWeight="400"
        fill="currentColor"
        letterSpacing="4"
        textAnchor="middle"
      >
        NLBB
      </text>

      {/* ── Barra laranja (âncora visual) ───────────────────────────── */}
      <rect x="80" y="122" width="320" height="6" fill={flame} />

      {/* ── Linha separadora fina base ──────────────────────────────── */}
      <line
        x1="0"
        y1="136"
        x2="480"
        y2="136"
        stroke="currentColor"
        strokeWidth="0.75"
        opacity="0.15"
      />

      {/* ── Metadados inferiores ──────────────────────────────────────── */}
      <text
        x="0"
        y="158"
        fontFamily="var(--font-mono)"
        fontSize="10.5"
        fill="currentColor"
        opacity="0.45"
        letterSpacing="2.8"
      >
        BAURU · SÃO PAULO
      </text>
      <text
        x="480"
        y="158"
        fontFamily="var(--font-mono)"
        fontSize="10.5"
        fill={flame}
        letterSpacing="2.8"
        textAnchor="end"
      >
        ONDE BAURU JOGA
      </text>
    </svg>
  );
}
