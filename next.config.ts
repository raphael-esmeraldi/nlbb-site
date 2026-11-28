import type { NextConfig } from "next";

/**
 * O site público hoje é o protótipo estático em `public/*.html`
 * (dados em `public/data.js`). Estas rewrites servem as páginas em URLs
 * limpas (/calendario, /taca-bauru…) até cada uma ser portada para o App Router.
 * Ao portar uma página para `app/<rota>/page.tsx`, remova-a de PAGINAS_ESTATICAS.
 */
const PAGINAS_ESTATICAS = [
  "a-liga",
  "manifesto",
  "times",
  "calendario",
  "taca-bauru",
  "patrocine",
  "inscricao",
  "contato",
  "faq",
];

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    // Links antigos com .html → URL limpa
    return PAGINAS_ESTATICAS.map((p) => ({
      source: `/${p}.html`,
      destination: `/${p}`,
      permanent: true,
    })).concat([
      { source: "/index.html", destination: "/", permanent: true },
      // Rotas do header/footer do App Router que ainda não existem
      { source: "/invista", destination: "/patrocine", permanent: false },
      { source: "/imprensa", destination: "/contato", permanent: false },
    ]);
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/index.html" },
        ...PAGINAS_ESTATICAS.map((p) => ({ source: `/${p}`, destination: `/${p}.html` })),
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;

import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
