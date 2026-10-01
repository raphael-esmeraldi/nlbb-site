import Link from "next/link";
import timesData from "@/content/times.json";
import { getBannerState, type BannerState, formatarData } from "@/lib/calendar";
import { cn } from "@/lib/utils";

interface Time {
  slug: string;
  nome: string;
  cidade: string;
}

const times = timesData as Time[];

function nomeTime(slug: string): string {
  if (!slug) return "A definir";
  return times.find((t) => t.slug === slug)?.nome ?? slug;
}

/**
 * Faixa fina superior contextual exibida acima do Header.
 *
 * Estados:
 *  - none      → não renderiza nada
 *  - d-window  → faixa laranja: "PRÓXIMO JOGO · A vs B · DATA · D-X"
 *  - today     → faixa laranja intensa: "HOJE · A vs B · HH:MM · GINÁSIO"
 *  - live      → faixa vermelha pulsante: "AO VIVO · A 00 — 00 B · Quarto"
 *  - post      → faixa cinza: "Final: A 00 — 00 B · Próximo: data"
 */
export function NextGameBanner({ now }: { now?: Date }) {
  const state: BannerState = getBannerState(now);

  if (state.kind === "none") return null;

  const baseClasses = "w-full text-xs font-sans font-bold uppercase tracking-widest";
  const containerClasses = "mx-auto max-w-7xl px-6 lg:px-12 py-2.5 flex items-center justify-between gap-4";

  if (state.kind === "live") {
    const { jogo } = state;
    return (
      <div className={cn(baseClasses, "bg-nlbb-danger text-nlbb-cream")} role="status">
        <div className={containerClasses}>
          <span className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-nlbb-cream animate-nlbb-pulse" aria-hidden />
            Ao vivo
          </span>
          <Link href="/calendario" className="flex-1 text-center truncate hover:underline">
            {nomeTime(jogo.timeA_slug)} {jogo.placarA ?? 0} — {jogo.placarB ?? 0} {nomeTime(jogo.timeB_slug)}
            {jogo.quarto && <span className="ml-2 opacity-80">· {jogo.quarto}</span>}
          </Link>
          <Link href="/calendario" className="hover:underline whitespace-nowrap">
            Acompanhar →
          </Link>
        </div>
      </div>
    );
  }

  if (state.kind === "today") {
    const { jogo } = state;
    return (
      <div className={cn(baseClasses, "bg-nlbb-flame text-nlbb-cream")} role="status">
        <div className={containerClasses}>
          <span>Hoje</span>
          <Link href="/calendario" className="flex-1 text-center truncate hover:underline">
            {nomeTime(jogo.timeA_slug)} vs {nomeTime(jogo.timeB_slug)} · {jogo.hora} · {jogo.ginasio}
          </Link>
          <Link href="/calendario" className="hover:underline whitespace-nowrap">
            Bora pro jogo →
          </Link>
        </div>
      </div>
    );
  }

  if (state.kind === "d-window") {
    const { jogo, daysUntil } = state;
    const dLabel = daysUntil === 1 ? "Jogo amanhã" : `D-${daysUntil}`;
    return (
      <div className={cn(baseClasses, "bg-nlbb-ink text-nlbb-cream")} role="status">
        <div className={containerClasses}>
          <span className="text-nlbb-flame">{dLabel}</span>
          <Link href="/calendario" className="flex-1 text-center truncate hover:underline">
            {nomeTime(jogo.timeA_slug)} vs {nomeTime(jogo.timeB_slug)} · {formatarData(jogo.data)} · {jogo.hora}
          </Link>
          <Link href="/calendario" className="hover:underline whitespace-nowrap">
            Calendário →
          </Link>
        </div>
      </div>
    );
  }

  // post
  const { jogo } = state;
  return (
    <div className={cn(baseClasses, "bg-nlbb-gray-700 text-nlbb-cream")} role="status">
      <div className={containerClasses}>
        <span>Final</span>
        <Link href="/calendario" className="flex-1 text-center truncate hover:underline">
          {nomeTime(jogo.timeA_slug)} {jogo.placarA ?? "—"} × {jogo.placarB ?? "—"} {nomeTime(jogo.timeB_slug)}
        </Link>
        <Link href="/calendario" className="hover:underline whitespace-nowrap">
          Próximos jogos →
        </Link>
      </div>
    </div>
  );
}
