import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { LinkButton } from "@/components/ui/Button";

/**
 * Home — placeholder Fase 1.6.
 *
 * Mantra autoral oficial #01: "Bora pro choque!" — GH Branding slide 15.
 * Tagline canônica: "Onde Bauru joga." — GH Branding slide 4.
 *
 * O conteúdo completo (hero cinematográfico + manifesto + jogos + times +
 * governança + newsletter) será implementado na Fase 2.1.
 * Esta versão valida o design system GH Branding v1.0 com fundo preto
 * conforme a regra 60/25/15 (60% Preto · 25% Creme · 15% Laranja+Cinza).
 */
export default function Home() {
  return (
    <>
      {/* Hero · fundo preto (60% dominante) */}
      <Section variant="ink" padding="lg">
        <Container className="text-center">
          <p className="t-mono-label text-nlbb-flame">
            Nova Liga de Basquete Brasil
          </p>
          <h1 className="t-display-01 mt-6 text-nlbb-cream">
            Bora pro<br />choque!
          </h1>
          <p className="t-subtitulo mx-auto mt-8 max-w-2xl text-nlbb-cream/70">
            Onde Bauru joga.
          </p>
          <p className="t-corpo mx-auto mt-6 max-w-2xl text-nlbb-cream/55">
            A liga que faltava no basquete brasileiro. Profissional dentro do amador.
            Raiz dentro do moderno. Evento onde tem jogo. Comunidade onde tem cidade.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <LinkButton href="/calendario" variant="track-a" size="lg">
              Bora pro jogo
            </LinkButton>
            <LinkButton href="/invista" variant="ghost" size="lg">
              Conheça a tese
            </LinkButton>
          </div>
        </Container>
      </Section>

      {/* Mantra separador · creme respira (25%) */}
      <Section variant="cream" padding="md">
        <Container>
          <hr className="nlbb-rule" />
          <p className="t-display-02 mt-8 text-nlbb-ink">
            Aqui se prova jogando.
          </p>
          <p className="t-corpo mt-4 text-nlbb-gray-600 max-w-lg">
            Fase 1.6 do design system concluída. Home completa na Fase 2.1.
          </p>
          <hr className="nlbb-rule mt-8" />
        </Container>
      </Section>

      {/* Faixa de mantras · accent laranja pontual (15%) */}
      <Section variant="ink" padding="sm">
        <Container>
          <div className="flex flex-wrap gap-x-12 gap-y-2">
            {[
              "Liga não se promete, se entrega.",
              "Sem firula. Com jogo.",
              "O que não está no DRE não aconteceu.",
            ].map((mantra) => (
              <span key={mantra} className="t-mono-label text-nlbb-gray-500">
                {mantra}
              </span>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
