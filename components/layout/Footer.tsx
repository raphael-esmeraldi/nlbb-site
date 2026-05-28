import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { Container } from "@/components/ui/Container";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

const navColumns = [
  {
    title: "A Liga",
    links: [
      { href: "/a-liga", label: "Quem somos" },
      { href: "/manifesto", label: "Manifesto" },
      { href: "/times", label: "Times" },
      { href: "/calendario", label: "Calendário" },
    ],
  },
  {
    title: "Marca",
    links: [
      { href: "/patrocine", label: "Patrocine a liga" },
      { href: "/invista", label: "Investidores" },
      { href: "/imprensa", label: "Imprensa" },
    ],
  },
  {
    title: "Fala com a gente",
    links: [
      { href: "/contato", label: "Contato" },
      { href: "mailto:contato@nlbb.com.br", label: "contato@nlbb.com.br" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-nlbb-ink text-nlbb-cream">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr_1fr_1fr]">
          {/* Coluna identidade */}
          <div className="space-y-5">
            {/* Assinatura cruciforme — identidade editorial no footer */}
            <Logo variant="assinatura" className="w-48 text-nlbb-cream" />
            <p className="font-display text-2xl leading-none">Onde Bauru joga.</p>
            <p className="font-sans text-sm leading-relaxed text-nlbb-gray-200 max-w-xs">
              Nova Liga de Basquete Brasil — a liga que faltava no basquete brasileiro.
              Profissional dentro do amador. Raiz dentro do moderno.
            </p>
          </div>

          {/* Colunas de navegação */}
          {navColumns.map((col) => (
            <nav key={col.title} aria-labelledby={`footer-${col.title}`}>
              <h3
                id={`footer-${col.title}`}
                className="font-sans text-sm font-semibold uppercase tracking-widest text-nlbb-flame"
              >
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="font-sans text-base text-nlbb-cream transition-colors hover:text-nlbb-flame"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Newsletter inline */}
        <div className="mt-16 border-t-2 border-nlbb-gray-700 pt-12">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:items-end">
            <div>
              <h3 className="font-display text-3xl leading-tight text-nlbb-cream">
                Entrar pra Nova Liga
              </h3>
              <p className="mt-2 font-sans text-sm text-nlbb-gray-200 max-w-md">
                Calendário, resultados, ingressos — direto no seu e-mail. Sem spam.
              </p>
            </div>
            <form
              action="/api/lead"
              method="POST"
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
              aria-label="Cadastrar e-mail para receber jogos"
            >
              <input type="hidden" name="perfil" value="torcedor" />
              <div className="flex-1">
                <Input
                  name="email"
                  type="email"
                  placeholder="seu@email.com"
                  aria-label="Seu e-mail"
                  required
                  className="bg-nlbb-cream"
                />
              </div>
              <Button type="submit" variant="track-a" size="md" className="whitespace-nowrap">
                Bora pra próxima
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-16 flex flex-col gap-3 border-t border-nlbb-gray-700 pt-8 text-sm text-nlbb-gray-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Nova Liga de Basquete Brasil · NLBB · Bauru, SP</p>
          <p className="font-display text-base tracking-wider text-nlbb-flame">
            Aqui se prova jogando.
          </p>
        </div>
      </Container>
    </footer>
  );
}
