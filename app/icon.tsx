import { ImageResponse } from "next/og";

/**
 * Favicon dinâmico — Wordmark NLBB simplificado.
 * Next.js convention: este arquivo gera /icon automaticamente.
 *
 * GH Branding v1.0: variante "simplificado" — "NLBB" + barra laranja.
 * SEM círculo · SEM glifo · SEM N estilizado.
 * Fonte: /NLBB/site/brand/10-gh-branding-v1.md
 */
export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0A0A0A",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "6px 4px 4px",
        }}
      >
        {/* NLBB em Bebas Neue — fallback para sans-serif bold compacto */}
        <span
          style={{
            fontFamily: "'Bebas Neue', 'Arial Black', 'Impact', sans-serif",
            fontSize: 40,
            fontWeight: 400,
            color: "#F4EFE6",
            letterSpacing: 2,
            lineHeight: 1,
            marginBottom: 4,
          }}
        >
          NLBB
        </span>
        {/* Barra accent laranja */}
        <div
          style={{
            width: 52,
            height: 5,
            background: "#E85A1A",
          }}
        />
      </div>
    ),
    size,
  );
}
