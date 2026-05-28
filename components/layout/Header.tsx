import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { LinkButton } from "@/components/ui/Button";
import { NextGameBanner } from "@/components/layout/NextGameBanner";

const navLinks = [
  { href: "/a-liga", label: "A Liga" },
  { href: "/manifesto", label: "Manifesto" },
  { href: "/times", label: "Times" },
  { href: "/calendario", label: "Calendário" },
  { href: "/imprensa", label: "Imprensa" },
  { href: "/contato", label: "Contato" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-nlbb-gray-800 bg-nlbb-ink">
      <NextGameBanner />
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4 lg:px-12">
        <Link
          href="/"
          aria-label="NLBB — Página inicial"
          className="flex items-center text-nlbb-cream transition-opacity hover:opacity-80"
        >
          {/* Desktop: wordmark principal completa */}
          <Logo
            variant="principal"
            className="hidden h-9 w-auto md:block"
          />
          {/* Mobile: versão compacta simplificada */}
          <Logo
            variant="simplificado"
            className="block h-8 w-auto md:hidden"
          />
        </Link>

        <nav
          aria-label="Navegação principal"
          className="hidden flex-1 items-center justify-center gap-6 lg:flex"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="t-mono-label text-nlbb-cream opacity-70 transition-opacity hover:opacity-100 hover:text-nlbb-flame"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LinkButton
            href="/invista"
            variant="ghost"
            size="sm"
            className="hidden md:inline-flex"
          >
            Investidores
          </LinkButton>
          <LinkButton href="/patrocine" variant="track-a" size="sm">
            Patrocine
          </LinkButton>
        </div>
      </div>
    </header>
  );
}
