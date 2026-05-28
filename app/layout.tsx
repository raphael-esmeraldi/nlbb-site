import type { Metadata } from "next";
import { Bebas_Neue, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "./globals.css";

const bebas = Bebas_Neue({
  variable: "--font-bebas",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-ibm-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nlbb.com.br"),
  title: {
    default: "NLBB · Nova Liga de Basquete Brasil",
    template: "%s · NLBB",
  },
  description:
    "Nova Liga de Basquete Brasil — a liga que faltava no basquete brasileiro. Profissional dentro do amador, raiz dentro do moderno. Sediada em Bauru.",
  keywords: [
    "NLBB",
    "Nova Liga de Basquete Brasil",
    "basquete",
    "Bauru",
    "liga de basquete",
    "campeonato",
    "esporte regional",
  ],
  authors: [{ name: "Nova Liga de Basquete Brasil" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "NLBB",
    title: "NLBB · Nova Liga de Basquete Brasil",
    description: "Onde Bauru joga. A liga que faltava no basquete brasileiro.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NLBB · Nova Liga de Basquete Brasil",
    description: "Onde Bauru joga. A liga que faltava no basquete brasileiro.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${bebas.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-nlbb-ink text-nlbb-cream">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
