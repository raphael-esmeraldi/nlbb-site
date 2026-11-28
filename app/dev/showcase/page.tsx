import { Container } from "@/components/ui/Container";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { Logo } from "@/components/ui/Logo";
import { notFound } from "next/navigation";

export const metadata = {
  title: "Showcase — DEV",
  robots: { index: false, follow: false },
};

/**
 * Página interna de desenvolvimento — valida o design system GH Branding v1.0.
 * Remover antes do deploy de produção.
 *
 * Acesse em: /dev/showcase
 */
export default function Showcase() {
  // Ferramenta interna: não existe em produção
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className="bg-nlbb-ink">
      {/* Header editorial interno */}
      <div className="border-b border-nlbb-gray-800 px-6 py-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <span className="t-mono-label text-nlbb-flame">DEV · Showcase</span>
          <span className="t-mono-label text-nlbb-gray-500">GH Branding v1.0</span>
        </div>
      </div>

      <Container className="space-y-24 py-16">

        {/* ── LOGOS ─────────────────────────────────────────────────────── */}
        <section>
          <p className="t-mono-label text-nlbb-flame">01 · SISTEMA DE LOGOS</p>
          <h2 className="t-titulo mt-2 text-nlbb-cream">
            GH Branding v1.0
          </h2>
          <p className="t-corpo mt-3 max-w-2xl text-nlbb-gray-400">
            &ldquo;A força está no peso da letra e na composição editorial.&rdquo; — slide 18.
            Sem pictograma · Sem glifo · Sem círculo · Sem N estilizado.
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {/* Principal */}
            <div className="border border-nlbb-gray-800 p-6">
              <p className="t-mono-label mb-4 text-nlbb-flame">PRINCIPAL</p>
              <p className="t-corpo mb-6 text-nlbb-gray-500">
                Header desktop · Banner · OG Image · Tamanho mínimo 120px
              </p>
              <div className="flex items-center justify-start">
                <Logo variant="principal" className="h-12 w-auto text-nlbb-cream" />
              </div>
              <div className="mt-6 border-t border-nlbb-gray-800 pt-4">
                <p className="t-mono-label text-nlbb-gray-600">sobre creme</p>
                <div className="mt-2 bg-nlbb-cream p-4">
                  <Logo variant="principal" className="h-10 w-auto text-nlbb-ink" />
                </div>
              </div>
            </div>

            {/* Assinatura */}
            <div className="border border-nlbb-gray-800 p-6">
              <p className="t-mono-label mb-4 text-nlbb-flame">ASSINATURA</p>
              <p className="t-corpo mb-6 text-nlbb-gray-500">
                /a-liga · Pitch decks · Papel timbrado · Footer institucional
              </p>
              <Logo variant="assinatura" className="w-full text-nlbb-cream" />
              <div className="mt-6 border-t border-nlbb-gray-800 pt-4">
                <p className="t-mono-label text-nlbb-gray-600">sobre creme</p>
                <div className="mt-2 bg-nlbb-cream p-4">
                  <Logo variant="assinatura" className="w-full text-nlbb-ink" />
                </div>
              </div>
            </div>

            {/* Simplificado */}
            <div className="border border-nlbb-gray-800 p-6">
              <p className="t-mono-label mb-4 text-nlbb-flame">SIMPLIFICADO</p>
              <p className="t-corpo mb-6 text-nlbb-gray-500">
                Header mobile · Favicon HiDPI · App icon · Abaixo de 120px
              </p>
              <div className="flex gap-6 items-end">
                <Logo variant="simplificado" className="h-10 w-auto text-nlbb-cream" />
                <Logo variant="simplificado" className="h-8 w-auto text-nlbb-cream" />
                <Logo variant="simplificado" className="h-6 w-auto text-nlbb-cream" />
              </div>
              <div className="mt-6 border-t border-nlbb-gray-800 pt-4">
                <p className="t-mono-label text-nlbb-gray-600">sobre creme</p>
                <div className="mt-2 bg-nlbb-cream p-4">
                  <Logo variant="simplificado" className="h-8 w-auto text-nlbb-ink" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <hr className="nlbb-rule" />

        {/* ── HIERARQUIA TIPOGRÁFICA ──────────────────────────────────── */}
        <section>
          <p className="t-mono-label text-nlbb-flame">02 · TIPOGRAFIA</p>
          <h2 className="t-titulo mt-2 text-nlbb-cream">Hierarquia GH Branding</h2>
          <p className="t-corpo mt-3 text-nlbb-gray-400">
            Slide 27 · 6 níveis codificados · Bebas Neue / IBM Plex Sans / IBM Plex Mono
          </p>

          <div className="mt-8 space-y-6">
            <div className="border-l-2 border-nlbb-flame pl-6">
              <p className="t-mono-label text-nlbb-gray-500 mb-2">
                DISPLAY 01 · Bebas Neue 120–200px · tracking +4 · hero/capas
              </p>
              <p className="t-display-01 text-nlbb-cream leading-none">NLBB</p>
            </div>

            <div className="border-l-2 border-nlbb-gray-700 pl-6">
              <p className="t-mono-label text-nlbb-gray-500 mb-2">
                DISPLAY 02 · Bebas Neue 72–120px · tracking +3 · sub-headers de impacto
              </p>
              <p className="t-display-02 text-nlbb-cream">Bora pro choque!</p>
            </div>

            <div className="border-l-2 border-nlbb-gray-700 pl-6">
              <p className="t-mono-label text-nlbb-gray-500 mb-2">
                TÍTULO · Bebas Neue 32–56px · tracking +2 · títulos de seção
              </p>
              <p className="t-titulo text-nlbb-cream">Nova Liga de Basquete Brasil</p>
            </div>

            <div className="border-l-2 border-nlbb-gray-700 pl-6">
              <p className="t-mono-label text-nlbb-gray-500 mb-2">
                SUBTÍTULO · IBM Plex Sans 500 · 20–28px · destaque editorial
              </p>
              <p className="t-subtitulo text-nlbb-cream">Onde Bauru joga.</p>
            </div>

            <div className="border-l-2 border-nlbb-gray-700 pl-6">
              <p className="t-mono-label text-nlbb-gray-500 mb-2">
                CORPO · IBM Plex Sans 400 · 14–17px · lh 1.7 · texto padrão
              </p>
              <p className="t-corpo text-nlbb-cream max-w-2xl">
                A NLBB é a liga que faltava no basquete brasileiro: profissional
                dentro do amador, raiz dentro do moderno, evento onde tem jogo,
                comunidade onde tem cidade.
              </p>
            </div>

            <div className="border-l-2 border-nlbb-gray-700 pl-6">
              <p className="t-mono-label text-nlbb-gray-500 mb-2">
                MONO LABEL · IBM Plex Mono · 10–14px · tracking aberto · caixa alta
              </p>
              <p className="t-mono-label text-nlbb-flame">
                PLACAR · 4º QUARTO · BAURU 88 — 75 ADVERSÁRIO · 02:14
              </p>
            </div>
          </div>
        </section>

        <hr className="nlbb-rule" />

        {/* ── PALETA + 60/25/15 ──────────────────────────────────────── */}
        <section>
          <p className="t-mono-label text-nlbb-flame">03 · PALETA</p>
          <h2 className="t-titulo mt-2 text-nlbb-cream">4 Cores Oficiais</h2>
          <p className="t-corpo mt-3 text-nlbb-gray-400 max-w-2xl">
            Slide 23 · Use exclusivamente estas · Gold #F4A300 e Navy #0B1B2E
            não existem na paleta oficial.
          </p>

          {/* Barra 60/25/15 */}
          <div className="mt-8">
            <p className="t-mono-label mb-3 text-nlbb-gray-500">REGRA 60/25/15 · slide 25</p>
            <div className="flex h-12 overflow-hidden">
              <div
                className="flex items-center justify-center bg-nlbb-ink"
                style={{ width: "60%" }}
              >
                <span className="t-mono-label text-nlbb-cream opacity-60">60% PRETO</span>
              </div>
              <div
                className="flex items-center justify-center bg-nlbb-cream"
                style={{ width: "25%" }}
              >
                <span className="t-mono-label text-nlbb-ink opacity-60">25%</span>
              </div>
              <div
                className="flex items-center justify-center bg-nlbb-flame"
                style={{ width: "10%" }}
              >
                <span className="t-mono-label text-nlbb-cream opacity-70" style={{ fontSize: 8 }}>10%</span>
              </div>
              <div
                className="flex items-center justify-center bg-nlbb-gray"
                style={{ width: "5%" }}
              >
              </div>
            </div>
            <div className="mt-1 flex text-[9px] font-mono uppercase tracking-widest text-nlbb-gray-600">
              <span style={{ width: "60%" }}>Preto · fundos e blocos grandes</span>
              <span style={{ width: "25%" }}>Creme · ar</span>
              <span style={{ width: "10%" }}>Laranja</span>
              <span style={{ width: "5%" }}>Cinza</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { name: "INK", token: "nlbb-ink", hex: "#0A0A0A", pct: "60%", pantone: "Black 6 C", bg: "bg-nlbb-ink", text: "text-nlbb-cream", border: "border border-nlbb-gray-800" },
              { name: "FLAME", token: "nlbb-flame", hex: "#E85A1A", pct: "25% accent", pantone: "1665 C", bg: "bg-nlbb-flame", text: "text-nlbb-cream", border: "" },
              { name: "CREAM", token: "nlbb-cream", hex: "#F4EFE6", pct: "10%", pantone: "Warm Gray 1", bg: "bg-nlbb-cream", text: "text-nlbb-ink", border: "" },
              { name: "GRAY", token: "nlbb-gray", hex: "#6B6B6B", pct: "5% suporte", pantone: "425 C", bg: "bg-nlbb-gray", text: "text-nlbb-cream", border: "" },
            ].map((c) => (
              <div key={c.name} className={`${c.bg} ${c.text} ${c.border} p-5`}>
                <p className="font-mono text-xs font-semibold uppercase tracking-widest opacity-60">{c.pct}</p>
                <p className="t-titulo mt-1">{c.name}</p>
                <p className="font-mono text-xs mt-2 opacity-70">{c.hex}</p>
                <p className="font-mono text-xs opacity-50">{c.pantone}</p>
              </div>
            ))}
          </div>
        </section>

        <hr className="nlbb-rule" />

        {/* ── BOTÕES ─────────────────────────────────────────────────── */}
        <section>
          <p className="t-mono-label text-nlbb-flame">04 · BOTÕES</p>
          <h2 className="t-titulo mt-2 text-nlbb-cream">Variantes</h2>
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="track-a">Patrocine a liga</Button>
              <Button variant="track-b">Conheça a tese</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="inverse" disabled>Disabled</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <LinkButton href="/calendario" variant="track-a">
                Bora pro jogo
              </LinkButton>
              <LinkButton href="https://www.nlbb.com.br" external variant="ghost">
                Link externo
              </LinkButton>
            </div>
          </div>
        </section>

        <hr className="nlbb-rule" />

        {/* ── CARDS ──────────────────────────────────────────────────── */}
        <section>
          <p className="t-mono-label text-nlbb-flame">05 · CARDS</p>
          <h2 className="t-titulo mt-2 text-nlbb-cream">Variantes</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <p className="font-display text-2xl">Default</p>
              <p className="mt-2 text-sm">Fundo creme, borda preta, cantos vivos.</p>
            </Card>
            <Card variant="ink">
              <p className="font-display text-2xl">Ink</p>
              <p className="mt-2 text-sm">Fundo preto, texto creme.</p>
            </Card>
            <Card variant="accent">
              <p className="font-display text-2xl">Accent</p>
              <p className="mt-2 text-sm">Fundo flame para destaque pontual.</p>
            </Card>
            <Card variant="ghost" interactive>
              <p className="font-display text-2xl">Interactive</p>
              <p className="mt-2 text-sm">Hover muda border e adiciona sombra dura.</p>
            </Card>
          </div>
        </section>

        <hr className="nlbb-rule" />

        {/* ── FORMULÁRIO ─────────────────────────────────────────────── */}
        <section>
          <p className="t-mono-label text-nlbb-flame">06 · FORMULÁRIO</p>
          <h2 className="t-titulo mt-2 text-nlbb-cream">Componentes</h2>
          <form className="mt-8 grid max-w-2xl gap-5">
            <Input name="nome" label="Nome" placeholder="Como te chamam" />
            <Input
              name="email"
              type="email"
              label="E-mail"
              placeholder="seu@email.com"
              hint="A gente nunca compartilha seu e-mail."
            />
            <Input
              name="email_err"
              type="email"
              label="E-mail (com erro)"
              defaultValue="email-invalido"
              error="Esse e-mail tá esquisito — confere a digitação"
            />
            <Select name="categoria" label="Categoria">
              <option value="">Selecione…</option>
              <option value="adulto">Adulto</option>
              <option value="kids">Kids Sub-12</option>
              <option value="3x3">3x3</option>
              <option value="corporate">Corporate</option>
            </Select>
            <Textarea
              name="mensagem"
              label="Mensagem"
              placeholder="Conta o que rolou..."
              hint="Máximo 500 caracteres."
            />
            <div className="flex gap-3">
              <Button type="submit" variant="track-a">Mandar mensagem</Button>
              <Button type="reset" variant="outline">Limpar</Button>
            </div>
          </form>
        </section>

        {/* Footer editorial interno */}
        <div className="border-t border-nlbb-gray-800 pt-8 flex items-center justify-between">
          <span className="t-mono-label text-nlbb-gray-600">DEV · Remover antes do deploy</span>
          <span className="t-mono-label text-nlbb-gray-600">GH Branding v1.0 · 2026-05-27</span>
        </div>
      </Container>
    </div>
  );
}
