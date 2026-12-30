import type { Curso, Historico, QuestaoSorteada, Tentativa } from "./regras.ts";
import { cursoConcluido, hash, limparCodigo, novoCodigo, temCertificado } from "./regras.ts";

export type Pessoa = {
  id: string; nome: string; telefone: string; papel: "aluno" | "coordenacao"; menor: number;
  responsavel: string | null; responsavel_telefone: string | null; ativa: number; criada: string;
};
export type AulaResumo = { id: string; curso_id: string; modulo_id: string; titulo: string; minutos: number };
export type Aula = AulaResumo & { artigos: string; video: string | null; html: string };
export type CursoCompleto = Curso & { area: string; aulas: AulaResumo[]; minutos: number };
export type Questao = {
  id: string; modulo_id: string; aula_id: string; enunciado: string; alternativas: string[];
  correta: number; explicacao: string; artigo: string;
};
export type TentativaCompleta = Tentativa & {
  id: string; pessoa_id: string; curso_id: string; iniciada: string;
  questoes: QuestaoSorteada[]; respostas: Record<string, number>;
};
export type Pedido = {
  id: string; pessoa_id: string | null; curso_id: string; nome: string; telefone: string;
  menor: number; responsavel: string | null; responsavel_telefone: string | null; criado: string;
};
export type Certificado = {
  codigo: string; pessoa_id: string; curso_id: string; nome: string; curso_titulo: string;
  edicao: string; minutos: number; emitido: string;
};

const DIAS_SESSAO = 60;
const agora = () => new Date().toISOString();

/** Curso em revisão só aparece para a coordenação. */
export async function listarCursos(db: D1Database, pessoa: Pessoa | null): Promise<CursoCompleto[]> {
  const [c, a] = await db.batch([
    db.prepare("SELECT area, dados FROM cursos WHERE publicado=1 OR ? ORDER BY area, ordem, id").bind(pessoa?.papel === "coordenacao" ? 1 : 0),
    db.prepare("SELECT id, curso_id, modulo_id, titulo, minutos FROM aulas WHERE ativa=1 ORDER BY curso_id, ordem"),
  ]);
  const aulas = a.results as AulaResumo[];
  return (c.results as { area: string; dados: string }[]).map((l) => {
    const curso = JSON.parse(l.dados) as Curso;
    const suas = aulas.filter((x) => x.curso_id === curso.id);
    return { ...curso, area: l.area, aulas: suas, minutos: suas.reduce((s, x) => s + x.minutos, 0) };
  });
}

// ── Acesso ──────────────────────────────────────────────────────────────

export async function entrar(db: D1Database, codigo: string): Promise<{ token: string; pessoa: Pessoa } | null> {
  const limpo = limparCodigo(codigo);
  if (limpo.length !== 12) return null;
  const pessoa = await db.prepare("SELECT * FROM pessoas WHERE codigo_hash=? AND ativa=1").bind(await hash(limpo)).first<Pessoa>();
  if (!pessoa) return null;
  const token = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await db.batch([
    db.prepare("DELETE FROM sessoes WHERE expira < ?").bind(Date.now()),
    db.prepare("INSERT INTO sessoes (hash, pessoa_id, expira) VALUES (?,?,?)").bind(await hash(token), pessoa.id, Date.now() + DIAS_SESSAO * 86_400_000),
  ]);
  return { token, pessoa };
}
export const segundosSessao = DIAS_SESSAO * 86_400;

export async function pessoaDaSessao(db: D1Database, token: string): Promise<Pessoa | null> {
  return db.prepare("SELECT p.* FROM sessoes s JOIN pessoas p ON p.id=s.pessoa_id WHERE s.hash=? AND s.expira>? AND p.ativa=1")
    .bind(await hash(token), Date.now()).first<Pessoa>();
}
export async function sair(db: D1Database, token: string) {
  await db.prepare("DELETE FROM sessoes WHERE hash=?").bind(await hash(token)).run();
}
/** Troca o código e derruba os aparelhos que estavam conectados. */
export async function trocarCodigo(db: D1Database, pessoaId: string): Promise<string> {
  const codigo = novoCodigo();
  await db.batch([
    db.prepare("UPDATE pessoas SET codigo_hash=? WHERE id=?").bind(await hash(limparCodigo(codigo)), pessoaId),
    db.prepare("DELETE FROM sessoes WHERE pessoa_id=?").bind(pessoaId),
  ]);
  return codigo;
}

// ── Histórico do aluno ──────────────────────────────────────────────────

export type Ficha = { matriculas: Set<string>; historico: (cursoId: string) => Historico };

export async function lerFicha(db: D1Database, pessoaId: string, cursos: CursoCompleto[]): Promise<Ficha> {
  const [m, f, t, p] = await db.batch([
    db.prepare("SELECT curso_id, finais_extras FROM matriculas WHERE pessoa_id=?").bind(pessoaId),
    db.prepare("SELECT aula_id FROM aulas_feitas WHERE pessoa_id=?").bind(pessoaId),
    db.prepare("SELECT curso_id, alvo, enviada, nota, aprovada FROM tentativas WHERE pessoa_id=?").bind(pessoaId),
    db.prepare("SELECT curso_id, apto FROM praticas WHERE pessoa_id=?").bind(pessoaId),
  ]);
  const matriculas = m.results as { curso_id: string; finais_extras: number }[];
  const feitas = new Set((f.results as { aula_id: string }[]).map((x) => x.aula_id));
  const tentativas = t.results as (Tentativa & { curso_id: string })[];
  const praticas = p.results as { curso_id: string; apto: number }[];
  const historico = (id: string, visitados: string[] = []): Historico => {
    const pratica = praticas.find((x) => x.curso_id === id);
    const curso = cursos.find((c) => c.id === id);
    return {
      feitas,
      tentativas: tentativas.filter((x) => x.curso_id === id),
      finaisExtras: matriculas.find((x) => x.curso_id === id)?.finais_extras ?? 0,
      apto: pratica ? Boolean(pratica.apto) : null,
      prerequisitosOk: (curso?.prerequisitos ?? []).every((pre) => {
        const c = cursos.find((x) => x.id === pre);
        return !c || visitados.includes(pre) || cursoConcluido(c, historico(pre, [...visitados, id]));
      }),
    };
  };
  return { matriculas: new Set(matriculas.map((x) => x.curso_id)), historico: (id) => historico(id) };
}

/** Matricula no curso e nos cursos de abertura que ele exige. */
export function comandosMatricula(db: D1Database, pessoaId: string, cursoId: string, cursos: CursoCompleto[]) {
  const curso = cursos.find((c) => c.id === cursoId);
  const ids = [cursoId, ...(curso?.prerequisitos ?? []).filter((p) => cursos.some((c) => c.id === p))];
  return ids.map((id) => db.prepare("INSERT OR IGNORE INTO matriculas (pessoa_id, curso_id, criada) VALUES (?,?,?)").bind(pessoaId, id, agora()));
}

// ── Aulas e provas ──────────────────────────────────────────────────────

const lerQuestao = (l: Record<string, unknown>): Questao => ({ ...(l as unknown as Questao), alternativas: JSON.parse(l.alternativas as string) });

export const lerAula = (db: D1Database, id: string) => db.prepare("SELECT * FROM aulas WHERE id=? AND ativa=1").bind(id).first<Aula>();

export async function verificacaoDaAula(db: D1Database, aulaId: string): Promise<Questao[]> {
  const r = await db.prepare("SELECT * FROM questoes WHERE aula_id=? AND uso='verificacao' AND ativa=1 ORDER BY id").bind(aulaId).all();
  return r.results.map(lerQuestao);
}
export async function bancoDeProva(db: D1Database, cursoId: string, moduloId: string | null) {
  const r = await db.prepare(
    "SELECT id, modulo_id AS modulo, json_array_length(alternativas) AS alternativas FROM questoes WHERE curso_id=?1 AND uso='prova' AND ativa=1 AND (?2 IS NULL OR modulo_id=?2)",
  ).bind(cursoId, moduloId).all<{ id: string; modulo: string; alternativas: number }>();
  return r.results;
}
export async function questoesPorId(db: D1Database, ids: string[]): Promise<Map<string, Questao>> {
  const r = await db.prepare("SELECT * FROM questoes WHERE id IN (SELECT value FROM json_each(?))").bind(JSON.stringify(ids)).all();
  return new Map(r.results.map((l) => [l.id as string, lerQuestao(l)]));
}
export async function concluirAula(db: D1Database, pessoaId: string, aulaId: string, acertos: number | null) {
  await db.prepare(
    "INSERT INTO aulas_feitas (pessoa_id, aula_id, quando, acertos) VALUES (?,?,?,?) ON CONFLICT DO UPDATE SET acertos=max(coalesce(acertos,0), coalesce(excluded.acertos,0))",
  ).bind(pessoaId, aulaId, agora(), acertos).run();
}

const lerTentativa = (l: Record<string, unknown> | null): TentativaCompleta | null =>
  l && ({ ...(l as unknown as TentativaCompleta), questoes: JSON.parse(l.questoes as string), respostas: JSON.parse((l.respostas as string) ?? "{}") });

export const tentativaAberta = async (db: D1Database, pessoaId: string, cursoId: string, alvo: string) =>
  lerTentativa(await db.prepare("SELECT * FROM tentativas WHERE pessoa_id=? AND curso_id=? AND alvo=? AND enviada IS NULL").bind(pessoaId, cursoId, alvo).first());
export const tentativaPorId = async (db: D1Database, id: string, pessoaId: string) =>
  lerTentativa(await db.prepare("SELECT * FROM tentativas WHERE id=? AND pessoa_id=?").bind(id, pessoaId).first());

export async function abrirTentativa(db: D1Database, pessoaId: string, cursoId: string, alvo: string, questoes: QuestaoSorteada[]) {
  // O índice único "tentativa_aberta" descarta o segundo clique.
  await db.prepare("INSERT OR IGNORE INTO tentativas (id, pessoa_id, curso_id, alvo, questoes, iniciada) VALUES (?,?,?,?,?,?)")
    .bind(crypto.randomUUID(), pessoaId, cursoId, alvo, JSON.stringify(questoes), agora()).run();
}
export async function fecharTentativa(db: D1Database, id: string, respostas: Record<string, number>, nota: number, aprovada: boolean) {
  await db.prepare("UPDATE tentativas SET respostas=?, nota=?, aprovada=?, enviada=? WHERE id=? AND enviada IS NULL")
    .bind(JSON.stringify(respostas), nota, aprovada ? 1 : 0, agora(), id).run();
}

// ── Certificados ────────────────────────────────────────────────────────

export async function emitirCertificados(db: D1Database, pessoa: Pessoa, cursos: CursoCompleto[], ficha: Ficha): Promise<Certificado[]> {
  const lidos = await db.prepare("SELECT * FROM certificados WHERE pessoa_id=?").bind(pessoa.id).all<Certificado>();
  const novos = cursos.filter((c) =>
    ficha.matriculas.has(c.id) && temCertificado(c) && !lidos.results.some((x) => x.curso_id === c.id) && cursoConcluido(c, ficha.historico(c.id)));
  if (!novos.length) return lidos.results;
  await db.batch(novos.map((c) =>
    db.prepare("INSERT OR IGNORE INTO certificados (codigo, pessoa_id, curso_id, nome, curso_titulo, edicao, minutos, emitido) VALUES (?,?,?,?,?,?,?,?)")
      .bind(novoCodigo(8), pessoa.id, c.id, pessoa.nome, c.titulo, c.edicaoRegras ?? "", c.minutos, agora())));
  return (await db.prepare("SELECT * FROM certificados WHERE pessoa_id=?").bind(pessoa.id).all<Certificado>()).results;
}
