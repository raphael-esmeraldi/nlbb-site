// Regras da faculdade, sem banco e sem tela. Tudo aqui é testado em test/regras.test.ts.

export type Avaliacao = {
  provaModulo?: { questoes: number; notaMinima: number; intervaloHoras: number };
  provaFinal?: { questoes: number; notaMinima: number; tentativas: number };
  pratica?: { obrigatoria: boolean; arquivo?: string };
};
export type Modulo = { id: string; titulo: string; objetivo: string; aulas: string[] };
export type Curso = {
  id: string;
  titulo: string;
  resumo: string;
  area?: string;
  publico?: string;
  edicaoRegras?: string;
  versao: string;
  prerequisitos: string[];
  certificado?: boolean;
  situacao?: "revisao" | "publicado";
  avaliacao: Avaliacao;
  modulos: Modulo[];
};
export type Tentativa = { alvo: string; enviada: string | null; nota: number | null; aprovada: number | null };
export type QuestaoSorteada = { id: string; ordem: number[] };
export type Historico = {
  feitas: Set<string>;
  tentativas: Tentativa[];
  finaisExtras: number;
  apto: boolean | null;
  prerequisitosOk: boolean;
};
export type Situacao =
  | { estado: "bloqueada"; motivo: string }
  | { estado: "disponivel"; restantes?: number }
  | { estado: "aberta" }
  | { estado: "aguardando"; ate: Date }
  | { estado: "esgotada" }
  | { estado: "aprovada"; nota: number };

export type Aleatorio = (limite: number) => number;

/** Inteiro uniforme em [0, limite), sem viés de módulo. */
export const aleatorioSeguro: Aleatorio = (limite) => {
  const teto = Math.floor(2 ** 32 / limite) * limite;
  const v = new Uint32Array(1);
  do crypto.getRandomValues(v);
  while (v[0] >= teto);
  return v[0] % limite;
};

export function embaralhar<T>(lista: readonly T[], sorte: Aleatorio = aleatorioSeguro): T[] {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = sorte(i + 1);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Sorteia alternando entre os módulos, para nenhum ficar de fora da prova final. */
export function sortearProva(
  banco: { id: string; modulo: string; alternativas: number }[],
  quantas: number,
  sorte: Aleatorio = aleatorioSeguro,
): QuestaoSorteada[] {
  const porModulo = new Map<string, typeof banco>();
  for (const q of embaralhar(banco, sorte)) porModulo.set(q.modulo, [...(porModulo.get(q.modulo) ?? []), q]);
  const filas = embaralhar([...porModulo.values()], sorte);
  const escolhidas: typeof banco = [];
  while (escolhidas.length < quantas && filas.some((f) => f.length)) {
    for (const f of filas) {
      const q = f.pop();
      if (q && escolhidas.length < quantas) escolhidas.push(q);
    }
  }
  return embaralhar(escolhidas, sorte).map((q) => ({
    id: q.id,
    ordem: embaralhar([...Array(q.alternativas).keys()], sorte),
  }));
}

/** `respostas` guarda a posição marcada na tela; `ordem` traduz para a alternativa original. */
export function corrigir(
  questoes: QuestaoSorteada[],
  respostas: Record<string, number>,
  gabarito: Map<string, number>,
  notaMinima: number,
) {
  const certas = questoes.filter((q) => {
    const marcada = q.ordem[respostas[q.id]];
    return marcada !== undefined && marcada === gabarito.get(q.id);
  }).length;
  const exata = questoes.length ? (certas / questoes.length) * 100 : 0;
  return { certas, nota: Math.floor(exata + 1e-9), aprovada: exata + 1e-9 >= notaMinima };
}

const doAlvo = (h: Historico, alvo: string) => h.tentativas.filter((t) => t.alvo === alvo);
const melhor = (ts: Tentativa[]) => {
  const notas = ts.filter((t) => t.aprovada).map((t) => t.nota ?? 0);
  return notas.length ? Math.max(...notas) : null;
};

export function situacaoModulo(curso: Curso, modulo: Modulo, h: Historico, agora: Date): Situacao {
  const regra = curso.avaliacao.provaModulo;
  if (!regra) return { estado: "bloqueada", motivo: "Este curso não tem prova de módulo." };
  const ts = doAlvo(h, modulo.id);
  const nota = melhor(ts);
  if (nota !== null) return { estado: "aprovada", nota };
  if (ts.some((t) => !t.enviada)) return { estado: "aberta" };
  const faltam = modulo.aulas.filter((a) => !h.feitas.has(a)).length;
  if (faltam) return { estado: "bloqueada", motivo: faltam === 1 ? "Falta 1 aula deste módulo." : `Faltam ${faltam} aulas deste módulo.` };
  const ultima = Math.max(0, ...ts.map((t) => Date.parse(t.enviada!)));
  const ate = new Date(ultima + regra.intervaloHoras * 3_600_000);
  if (ts.length && ate > agora) return { estado: "aguardando", ate };
  return { estado: "disponivel" };
}

export function moduloCompleto(curso: Curso, m: Modulo, h: Historico): boolean {
  if (!m.aulas.every((a) => h.feitas.has(a))) return false;
  return !curso.avaliacao.provaModulo || melhor(doAlvo(h, m.id)) !== null;
}

export function situacaoFinal(curso: Curso, h: Historico): Situacao {
  const regra = curso.avaliacao.provaFinal;
  if (!regra) return { estado: "bloqueada", motivo: "Este curso não tem prova final." };
  const ts = doAlvo(h, "final");
  const nota = melhor(ts);
  if (nota !== null) return { estado: "aprovada", nota };
  if (ts.some((t) => !t.enviada)) return { estado: "aberta" };
  if (!h.prerequisitosOk) return { estado: "bloqueada", motivo: "Conclua antes o curso de abertura." };
  const faltam = curso.modulos.filter((m) => !moduloCompleto(curso, m, h)).length;
  if (faltam) return { estado: "bloqueada", motivo: faltam === 1 ? "Falta concluir 1 módulo." : `Faltam ${faltam} módulos.` };
  const restantes = regra.tentativas + h.finaisExtras - ts.length;
  return restantes > 0 ? { estado: "disponivel", restantes } : { estado: "esgotada" };
}

export function cursoConcluido(curso: Curso, h: Historico): boolean {
  if (!h.prerequisitosOk || !curso.modulos.every((m) => moduloCompleto(curso, m, h))) return false;
  if (curso.avaliacao.provaFinal && situacaoFinal(curso, h).estado !== "aprovada") return false;
  return !curso.avaliacao.pratica?.obrigatoria || h.apto === true;
}

/** Sem o campo `certificado`, só curso com prova final certifica. */
export const temCertificado = (c: Curso) => c.certificado ?? Boolean(c.avaliacao.provaFinal);

const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sem I, L, O, 0 e 1
export function novoCodigo(tamanho = 12, sorte: Aleatorio = aleatorioSeguro): string {
  const s = Array.from({ length: tamanho }, () => ALFABETO[sorte(ALFABETO.length)]).join("");
  return s.match(/.{1,4}/g)!.join("-");
}
export const limparCodigo = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");

export async function hash(texto: string): Promise<string> {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** "38.2" e "B.8" são artigos da regra; o resto é o nome da fonte. */
export const citar = (fonte: string) => (/^([A-Z]\.)?\d/.test(fonte) ? `Artigo ${fonte}.` : `Fonte: ${fonte}.`);

/** Lê o cabeçalho Range (um trecho só). Sem ele, ou em formato que não atendemos, devolve null: vai o arquivo inteiro. */
export function faixa(range: string | undefined, total: number): { inicio: number; fim: number } | "invalida" | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range ?? "");
  if (!m || (!m[1] && !m[2])) return null;
  const inicio = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2]));
  const fim = m[1] && m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
  return inicio > fim ? "invalida" : { inicio, fim };
}
