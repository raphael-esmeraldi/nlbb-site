import calendarioData from "@/content/calendario.json";

export type JogoStatus = "agendado" | "ao-vivo" | "finalizado" | "adiado";

export interface Jogo {
  id: string;
  data: string; // ISO date (YYYY-MM-DD)
  hora: string; // HH:MM
  timeA_slug: string; // "" = confronto a definir
  timeB_slug: string;
  ginasio: string;
  cidade: string;
  categoria: string;
  status: JogoStatus;
  placarA?: number;
  placarB?: number;
  quarto?: string; // "1º Q" | "2º Q" | "3º Q" | "4º Q" | "Prorrogação"
  wo?: boolean; // vitória por W.O. (perdedor recebe 0 pt)
}

export type BannerState =
  | { kind: "none" }
  | { kind: "d-window"; jogo: Jogo; daysUntil: number }
  | { kind: "today"; jogo: Jogo }
  | { kind: "live"; jogo: Jogo }
  | { kind: "post"; jogo: Jogo };

/**
 * Retorna o estado contextual da faixa superior baseado na lista
 * de jogos e na data atual.
 *
 * Estados (em ordem de prioridade):
 *  - live      → algum jogo com status "ao-vivo"
 *  - today     → jogo agendado hoje
 *  - d-window  → próximo jogo nos próximos 7 dias
 *  - post      → último jogo finalizado nas últimas 24h
 *  - none      → sem jogos relevantes
 */
export function getBannerState(now: Date = new Date()): BannerState {
  const jogos = (calendarioData as Jogo[]).slice();
  const todayStr = now.toISOString().split("T")[0];
  const startOfDay = new Date(`${todayStr}T00:00:00`);

  // 1. Live wins
  const live = jogos.find((j) => j.status === "ao-vivo");
  if (live) return { kind: "live", jogo: live };

  // 2. Today
  const today = jogos.find(
    (j) => j.data === todayStr && j.status === "agendado"
  );
  if (today) return { kind: "today", jogo: today };

  // 3. D-window (next agendado within 7 days)
  const future = jogos
    .filter((j) => j.status === "agendado" && new Date(j.data) > startOfDay)
    .sort((a, b) => a.data.localeCompare(b.data));
  if (future.length > 0) {
    const next = future[0];
    const diffMs = new Date(next.data).getTime() - startOfDay.getTime();
    const daysUntil = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (daysUntil <= 7) {
      return { kind: "d-window", jogo: next, daysUntil };
    }
  }

  // 4. Post (last finalized within 24h)
  const finalized = jogos
    .filter((j) => j.status === "finalizado")
    .sort((a, b) => b.data.localeCompare(a.data));
  if (finalized.length > 0) {
    const last = finalized[0];
    const diffMs = startOfDay.getTime() - new Date(last.data).getTime();
    if (diffMs <= 1000 * 60 * 60 * 24) {
      return { kind: "post", jogo: last };
    }
  }

  return { kind: "none" };
}

export function getProximoJogos(limite = 3, now: Date = new Date()): Jogo[] {
  const todayStr = now.toISOString().split("T")[0];
  return (calendarioData as Jogo[])
    .filter((j) => j.status !== "finalizado" && j.data >= todayStr)
    .sort((a, b) => a.data.localeCompare(b.data))
    .slice(0, limite);
}

export function formatarData(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const meses = [
    "jan", "fev", "mar", "abr", "mai", "jun",
    "jul", "ago", "set", "out", "nov", "dez",
  ];
  const diasSemana = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  return `${diasSemana[date.getDay()]} · ${date.getDate()}/${meses[date.getMonth()]}`;
}
