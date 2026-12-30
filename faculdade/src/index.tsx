import { Hono } from "hono";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { csrf } from "hono/csrf";
import { HTTPException } from "hono/http-exception";
import { createMiddleware } from "hono/factory";
import { secureHeaders } from "hono/secure-headers";
import * as d from "./dados.ts";
import * as t from "./paginas.tsx";
import { corrigir, faixa, situacaoFinal, situacaoModulo, sortearProva } from "./regras.ts";

type Amb = { Bindings: Env; Variables: { pessoa: d.Pessoa | null } };
type Ctx = Context<Amb>;
const app = new Hono<Amb>();
const COOKIE = "sessao";

app.use(secureHeaders({
  contentSecurityPolicy: {
    defaultSrc: ["'none'"], scriptSrc: ["'self'"], styleSrc: ["'self'"], fontSrc: ["'self'"], imgSrc: ["'self'"], mediaSrc: ["'self'"],
    formAction: ["'self'"], frameAncestors: ["'none'"], baseUri: ["'none'"],
  },
  referrerPolicy: "same-origin",
  xFrameOptions: "DENY",
}));
app.use(csrf());
app.use(async (c, next) => {
  const token = getCookie(c, COOKIE);
  c.set("pessoa", token ? await d.pessoaDaSessao(c.env.DB, token) : null);
  await next();
  c.header("Cache-Control", "private, no-store");
});

const exigeEntrada = createMiddleware<Amb>(async (c, next) => (c.var.pessoa ? next() : c.redirect("/entrar", 303)));
const exigeCoordenacao = createMiddleware<Amb>(async (c, next) => (c.var.pessoa?.papel === "coordenacao" ? next() : naoAchei(c)));
for (const r of ["/estudar", "/videos/*", "/aula/*", "/prova/*", "/tentativa/*", "/resultado/*", "/curso/:id/pedir"]) app.use(r, exigeEntrada);
app.use("/coordenacao/*", exigeCoordenacao);

const naoAchei = (c: Ctx) => c.html(<t.Mensagem pessoa={c.var.pessoa} titulo="Página não encontrada"><p>O endereço pode ter mudado. <a href="/">Voltar ao início</a>.</p></t.Mensagem>, 404);
const muitasVezes = (c: Ctx) => c.html(<t.Mensagem pessoa={null} titulo="Espere um minuto"><p>Foram muitas tentativas seguidas. Aguarde um minuto e tente de novo.</p></t.Mensagem>, 429);
const dentroDoLimite = async (c: Ctx, acao: string) =>
  (await c.env.LIMITE.limit({ key: `${acao}:${c.req.header("cf-connecting-ip") ?? "local"}` })).success;
const campos = async (c: Ctx) => {
  const f = await c.req.parseBody();
  return (k: string, max = 200) => (typeof f[k] === "string" ? (f[k] as string).trim().slice(0, max) : "");
};
const lerRespostas = async (c: Ctx, ids: string[]) => {
  const v = await campos(c);
  return Object.fromEntries(ids.map((id) => [id, v(`q_${id}`)]).filter(([, x]) => /^\d$/.test(x)).map(([id, x]) => [id, Number(x)])) as Record<string, number>;
};

app.notFound(naoAchei);
app.onError((e, c) => {
  const status = e instanceof HTTPException ? e.status : 500;
  if (status >= 500) console.error(JSON.stringify({ erro: e.message, pilha: e.stack, caminho: c.req.path }));
  return c.html(<t.Mensagem pessoa={null} titulo="Não deu certo"><p>Algo falhou do nosso lado e nada foi perdido do que você já entregou. <a href="/">Volte ao início</a> e tente de novo.</p></t.Mensagem>, status);
});

// ── Páginas abertas ─────────────────────────────────────────────────────

app.get("/", async (c) => c.html(<t.Inicio pessoa={c.var.pessoa} cursos={await d.listarCursos(c.env.DB, c.var.pessoa)} />));
app.get("/privacidade", (c) => c.html(<t.Privacidade pessoa={c.var.pessoa} />));

app.get("/curso/:id", async (c) => {
  const cursos = await d.listarCursos(c.env.DB, c.var.pessoa);
  const curso = cursos.find((x) => x.id === c.req.param("id"));
  if (!curso) return naoAchei(c);
  const { pessoa } = c.var;
  if (!pessoa) return c.html(<t.PaginaCurso pessoa={null} curso={curso} cursos={cursos} ficha={null} />);
  const ficha = await d.lerFicha(c.env.DB, pessoa.id, cursos);
  const certificados = await d.emitirCertificados(c.env.DB, pessoa, cursos, ficha);
  const pediu = await c.env.DB.prepare("SELECT 1 FROM pedidos WHERE pessoa_id=? AND curso_id=?").bind(pessoa.id, curso.id).first();
  return c.html(<t.PaginaCurso pessoa={pessoa} curso={curso} cursos={cursos} ficha={ficha} certificado={certificados.find((x) => x.curso_id === curso.id)} pediu={Boolean(pediu)} />);
});

app.get("/matricula", async (c) => c.html(<t.Matricula cursos={await d.listarCursos(c.env.DB, c.var.pessoa)} valores={{ curso: c.req.query("curso") }} erros={[]} />));
app.post("/matricula", async (c) => {
  if (!(await dentroDoLimite(c, "matricula"))) return muitasVezes(c);
  const v = await campos(c);
  const cursos = await d.listarCursos(c.env.DB, c.var.pessoa);
  const x = { curso: v("curso"), nome: v("nome", 120).replace(/\s+/g, " "), telefone: v("telefone", 20), menor: v("menor") === "1", responsavel: v("responsavel", 120).replace(/\s+/g, " "), responsavelTelefone: v("responsavelTelefone", 20) };
  const foneOk = (s: string) => /^\d{10,13}$/.test(s.replace(/\D/g, ""));
  const nomeOk = (s: string) => /^[\p{L}\p{M}.'’-]+( [\p{L}\p{M}.'’-]+)+$/u.test(s);
  const erros: string[] = [];
  if (!cursos.some((y) => y.id === x.curso)) erros.push("Escolha um curso.");
  if (!nomeOk(x.nome)) erros.push("Escreva o nome completo, só com letras.");
  if (!foneOk(x.telefone)) erros.push("Escreva o WhatsApp com DDD, por exemplo 14 99999-0000.");
  if (x.menor && (!nomeOk(x.responsavel) || !foneOk(x.responsavelTelefone))) erros.push("Preencha o nome completo e o WhatsApp do responsável.");
  if (v("ciente") !== "1") erros.push("Marque que você leu a página de privacidade.");
  if (erros.length) return c.html(<t.Matricula cursos={cursos} valores={x} erros={erros} />, 422);
  if (!v("site")) // campo-isca: só robô preenche
    await c.env.DB.prepare("INSERT INTO pedidos (id, curso_id, nome, telefone, menor, responsavel, responsavel_telefone, criado) VALUES (?,?,?,?,?,?,?,?)")
      .bind(crypto.randomUUID(), x.curso, x.nome, x.telefone, x.menor ? 1 : 0, x.menor ? x.responsavel : null, x.menor ? x.responsavelTelefone : null, new Date().toISOString()).run();
  return c.html(<t.Mensagem pessoa={null} titulo="Pedido enviado"><p>A coordenação vai conferir e mandar o seu código de acesso por WhatsApp{x.menor ? ", depois de falar com o responsável" : ""}. Com o código, é só <a href="/entrar">entrar</a>.</p></t.Mensagem>);
});

app.get("/entrar", (c) => (c.var.pessoa ? c.redirect("/estudar", 303) : c.html(<t.Entrar />)));
app.post("/entrar", async (c) => {
  if (!(await dentroDoLimite(c, "entrar"))) return muitasVezes(c);
  const r = await d.entrar(c.env.DB, (await campos(c))("codigo", 40));
  if (!r) return c.html(<t.Entrar erro="Este código não funciona. Confira as letras ou peça um novo à coordenação." />, 401);
  setCookie(c, COOKIE, r.token, { httpOnly: true, secure: new URL(c.req.url).protocol === "https:", sameSite: "Lax", path: "/", maxAge: d.segundosSessao });
  return c.redirect(r.pessoa.papel === "coordenacao" ? "/coordenacao" : "/estudar", 303);
});
app.post("/sair", async (c) => {
  const token = getCookie(c, COOKIE);
  if (token) await d.sair(c.env.DB, token);
  deleteCookie(c, COOKIE, { path: "/" });
  return c.redirect("/", 303);
});

app.get("/certificado/:codigo", async (c) => {
  const cert = await c.env.DB.prepare("SELECT * FROM certificados WHERE codigo=?").bind(c.req.param("codigo").toUpperCase()).first<d.Certificado>();
  return cert ? c.html(<t.PaginaCertificado pessoa={c.var.pessoa} c={cert} url={`${new URL(c.req.url).host}/certificado/${cert.codigo}`} />) : naoAchei(c);
});

// ── Aluno ───────────────────────────────────────────────────────────────

app.get("/estudar", async (c) => {
  const pessoa = c.var.pessoa!;
  const cursos = await d.listarCursos(c.env.DB, c.var.pessoa);
  const ficha = await d.lerFicha(c.env.DB, pessoa.id, cursos);
  return c.html(<t.Estudar pessoa={pessoa} cursos={cursos} ficha={ficha} certificados={await d.emitirCertificados(c.env.DB, pessoa, cursos, ficha)} />);
});

app.post("/curso/:id/pedir", async (c) => {
  const p = c.var.pessoa!;
  const id = c.req.param("id");
  if (!(await d.listarCursos(c.env.DB, c.var.pessoa)).some((x) => x.id === id)) return naoAchei(c);
  await c.env.DB.prepare(
    "INSERT INTO pedidos (id, pessoa_id, curso_id, nome, telefone, menor, responsavel, responsavel_telefone, criado) SELECT ?1,?2,?3,?4,?5,?6,?7,?8,?9 WHERE NOT EXISTS (SELECT 1 FROM pedidos WHERE pessoa_id=?2 AND curso_id=?3) AND NOT EXISTS (SELECT 1 FROM matriculas WHERE pessoa_id=?2 AND curso_id=?3)",
  ).bind(crypto.randomUUID(), p.id, id, p.nome, p.telefone, p.menor, p.responsavel, p.responsavel_telefone, new Date().toISOString()).run();
  return c.redirect(`/curso/${id}`, 303);
});

/** Curso + histórico, só se a pessoa pode estudar nele. */
async function acesso(c: Ctx, cursoId: string) {
  const pessoa = c.var.pessoa!;
  const cursos = await d.listarCursos(c.env.DB, c.var.pessoa);
  const curso = cursos.find((x) => x.id === cursoId);
  const ficha = await d.lerFicha(c.env.DB, pessoa.id, cursos);
  if (!curso || (pessoa.papel !== "coordenacao" && !ficha.matriculas.has(cursoId))) return null;
  return { pessoa, curso, h: ficha.historico(cursoId) };
}

app.get("/videos/:arquivo", async (c) => {
  const arquivo = await c.env.ASSETS.fetch(new URL(c.req.path, c.req.url));
  if (!arquivo.ok || !arquivo.body) return naoAchei(c);
  // A entrega de arquivos da Cloudflare nem sempre informa o tamanho; o importador o deixa no endereço do vídeo.
  const total = Number(arquivo.headers.get("content-length") ?? c.req.query("t"));
  const h = new Headers({ "content-type": arquivo.headers.get("content-type") ?? "application/octet-stream", "cache-control": "private, max-age=86400" });
  if (!Number.isInteger(total) || total < 1) return new Response(arquivo.body, { headers: h });
  h.set("accept-ranges", "bytes");
  const parte = faixa(c.req.header("range"), total);
  if (parte === "invalida") {
    await arquivo.body.cancel();
    return new Response(null, { status: 416, headers: { "content-range": `bytes */${total}` } });
  }
  if (!parte) {
    h.set("content-length", String(total));
    return new Response(arquivo.body, { headers: h });
  }
  const { inicio, fim } = parte;
  h.set("content-range", `bytes ${inicio}-${fim}/${total}`);
  let lidos = 0;
  const recorte = new TransformStream<Uint8Array, Uint8Array>({
    transform(pedaco, saida) {
      const de = Math.max(0, inicio - lidos);
      const ate = Math.min(pedaco.length, fim + 1 - lidos);
      lidos += pedaco.length;
      if (de < ate) saida.enqueue(pedaco.subarray(de, ate));
      if (lidos > fim) saida.terminate();
    },
  });
  const { readable, writable } = new FixedLengthStream(fim - inicio + 1);
  c.executionCtx.waitUntil(arquivo.body.pipeThrough(recorte).pipeTo(writable).catch(() => {}));
  return new Response(readable, { status: 206, headers: h });
});

app.on(["GET", "POST"], "/aula/:id", async (c) => {
  const aula = await d.lerAula(c.env.DB, c.req.param("id"));
  let a = aula && (await acesso(c, aula.curso_id));
  if (!aula || !a) return naoAchei(c);
  const questoes = await d.verificacaoDaAula(c.env.DB, aula.id);
  let marcadas: Record<string, number> | null = null;
  if (c.req.method === "POST") {
    marcadas = await lerRespostas(c, questoes.map((q) => q.id));
    if (Object.keys(marcadas).length < questoes.length) return c.redirect(`/aula/${aula.id}#verificacao`, 303);
    const certas = questoes.filter((q) => marcadas![q.id] === q.correta).length;
    await d.concluirAula(c.env.DB, a.pessoa.id, aula.id, questoes.length ? certas : null);
    a = (await acesso(c, aula.curso_id))!;
  }
  return c.html(<t.PaginaAula pessoa={a.pessoa} curso={a.curso} aula={aula} questoes={questoes} h={a.h} marcadas={marcadas} />);
});

type Acesso = NonNullable<Awaited<ReturnType<typeof acesso>>>;
function alvoDaProva({ curso, h }: Acesso, alvo: string) {
  if (alvo === "final") {
    const regra = curso.avaliacao.provaFinal;
    return regra && { titulo: "Prova final", regra, modulo: null, situacao: situacaoFinal(curso, h) };
  }
  const m = curso.modulos.find((x) => x.id === alvo);
  const regra = curso.avaliacao.provaModulo;
  return m && regra && { titulo: `Prova: ${m.titulo}`, regra, modulo: m.id, situacao: situacaoModulo(curso, m, h, new Date()) };
}

app.get("/prova/:curso/:alvo", async (c) => {
  const a = await acesso(c, c.req.param("curso"));
  const alvo = c.req.param("alvo");
  const prova = a && alvoDaProva(a, alvo);
  if (!a || !prova) return naoAchei(c);
  const aberta = await d.tentativaAberta(c.env.DB, a.pessoa.id, a.curso.id, alvo);
  if (aberta) return c.html(<t.Prova pessoa={a.pessoa} curso={a.curso} titulo={prova.titulo} tentativa={aberta} questoes={await d.questoesPorId(c.env.DB, aberta.questoes.map((q) => q.id))} />);
  const antes = await c.env.DB.prepare("SELECT id, enviada, nota FROM tentativas WHERE pessoa_id=? AND curso_id=? AND alvo=? AND enviada IS NOT NULL ORDER BY enviada DESC")
    .bind(a.pessoa.id, a.curso.id, alvo).all<{ id: string; enviada: string; nota: number }>();
  return c.html(<t.AntesDaProva pessoa={a.pessoa} curso={a.curso} alvo={alvo} titulo={prova.titulo} situacao={prova.situacao} anteriores={antes.results} />);
});

app.post("/prova/:curso/:alvo", async (c) => {
  const a = await acesso(c, c.req.param("curso"));
  const alvo = c.req.param("alvo");
  const prova = a && alvoDaProva(a, alvo);
  if (!a || !prova) return naoAchei(c);
  if (prova.situacao.estado === "disponivel") {
    const banco = await d.bancoDeProva(c.env.DB, a.curso.id, prova.modulo);
    await d.abrirTentativa(c.env.DB, a.pessoa.id, a.curso.id, alvo, sortearProva(banco, prova.regra.questoes));
  }
  return c.redirect(`/prova/${a.curso.id}/${alvo}`, 303);
});

app.post("/tentativa/:id", async (c) => {
  const x = await d.tentativaPorId(c.env.DB, c.req.param("id"), c.var.pessoa!.id);
  const a = x && (await acesso(c, x.curso_id));
  const prova = a && alvoDaProva(a, x.alvo);
  if (!x || !a || !prova) return naoAchei(c);
  if (!x.enviada) {
    const ids = x.questoes.map((q) => q.id);
    const respostas = await lerRespostas(c, ids);
    // Falta de resposta só acontece se a página for burlada ou cortada: devolve a prova em vez de reprovar.
    if (Object.keys(respostas).length < ids.length) return c.redirect(`/prova/${x.curso_id}/${x.alvo}`, 303);
    const questoes = await d.questoesPorId(c.env.DB, ids);
    const r = corrigir(x.questoes, respostas, new Map([...questoes].map(([id, q]) => [id, q.correta])), prova.regra.notaMinima);
    await d.fecharTentativa(c.env.DB, x.id, respostas, r.nota, r.aprovada);
  }
  return c.redirect(`/resultado/${x.id}`, 303);
});

app.get("/resultado/:id", async (c) => {
  const x = await d.tentativaPorId(c.env.DB, c.req.param("id"), c.var.pessoa!.id);
  const a = x?.enviada && (await acesso(c, x.curso_id));
  const prova = a && alvoDaProva(a, x.alvo);
  if (!x || !a || !prova) return naoAchei(c);
  return c.html(<t.Resultado pessoa={a.pessoa} curso={a.curso} titulo={prova.titulo} tentativa={x} minima={prova.regra.notaMinima} questoes={await d.questoesPorId(c.env.DB, x.questoes.map((q) => q.id))} />);
});

// ── Coordenação ─────────────────────────────────────────────────────────

app.get("/coordenacao", async (c) => {
  const db = c.env.DB;
  const busca = (c.req.query("busca") ?? "").trim().slice(0, 80);
  const [pedidos, alunos] = await db.batch([
    db.prepare("SELECT * FROM pedidos ORDER BY criado LIMIT 200"),
    db.prepare("SELECT p.*, (SELECT group_concat(curso_id) FROM matriculas m WHERE m.pessoa_id=p.id) AS cursos, (SELECT count(*) FROM aulas_feitas f WHERE f.pessoa_id=p.id) AS aulas FROM pessoas p WHERE p.papel='aluno' AND instr(lower(p.nome), lower(?)) > 0 ORDER BY p.nome LIMIT 300").bind(busca),
  ]);
  return c.html(<t.Coordenacao pessoa={c.var.pessoa!} busca={busca} cursos={await d.listarCursos(db, c.var.pessoa)} pedidos={pedidos.results as d.Pedido[]} alunos={alunos.results as (d.Pessoa & { cursos: string | null; aulas: number })[]} />);
});

app.post("/coordenacao/pedido/:id", async (c) => {
  const db = c.env.DB;
  const acao = (await campos(c))("acao");
  // Apagar devolvendo a linha garante que dois cliques não criem dois alunos.
  const x = ["aprovar", "recusar"].includes(acao) ? await db.prepare("DELETE FROM pedidos WHERE id=? RETURNING *").bind(c.req.param("id")).first<d.Pedido>() : null;
  if (!x || acao === "recusar") return c.redirect("/coordenacao", 303);
  const cursos = await d.listarCursos(db, c.var.pessoa);
  const id = x.pessoa_id ?? crypto.randomUUID();
  await db.batch([
    ...(x.pessoa_id ? [] : [db.prepare("INSERT INTO pessoas (id, nome, telefone, menor, responsavel, responsavel_telefone, criada) VALUES (?,?,?,?,?,?,?)").bind(id, x.nome, x.telefone, x.menor, x.responsavel, x.responsavel_telefone, new Date().toISOString())]),
    ...d.comandosMatricula(db, id, x.curso_id, cursos),
  ]);
  if (x.pessoa_id) return c.redirect(`/coordenacao/aluno/${id}`, 303);
  return mostrarCodigo(c, id);
});

const buscarAluno = (c: Ctx, id: string) => c.env.DB.prepare("SELECT * FROM pessoas WHERE id=? AND papel='aluno'").bind(id).first<d.Pessoa>();
async function mostrarCodigo(c: Ctx, id: string) {
  const codigo = await d.trocarCodigo(c.env.DB, id);
  return c.html(<t.CodigoNovo pessoa={c.var.pessoa!} aluno={(await buscarAluno(c, id))!} codigo={codigo} origem={new URL(c.req.url).origin} />);
}

app.get("/coordenacao/aluno/:id", async (c) => {
  const db = c.env.DB;
  const aluno = await buscarAluno(c, c.req.param("id"));
  if (!aluno) return naoAchei(c);
  const cursos = await d.listarCursos(db, c.var.pessoa);
  const ficha = await d.lerFicha(db, aluno.id, cursos);
  const praticas = await db.prepare("SELECT curso_id, avaliador, observacao, quando FROM praticas WHERE pessoa_id=?").bind(aluno.id).all<{ curso_id: string; avaliador: string; observacao: string; quando: string }>();
  return c.html(<t.FichaAluno pessoa={c.var.pessoa!} aluno={aluno} cursos={cursos} ficha={ficha} praticas={praticas.results} certificados={await d.emitirCertificados(db, aluno, cursos, ficha)} />);
});

app.post("/coordenacao/aluno/:id", async (c) => {
  const db = c.env.DB;
  const aluno = await buscarAluno(c, c.req.param("id"));
  if (!aluno) return naoAchei(c);
  const v = await campos(c);
  const cursos = await d.listarCursos(db, c.var.pessoa);
  const curso = cursos.find((x) => x.id === v("curso"));
  switch (v("acao")) {
    case "codigo":
      return mostrarCodigo(c, aluno.id);
    case "bloquear":
      await db.batch([db.prepare("UPDATE pessoas SET ativa=0 WHERE id=?").bind(aluno.id), db.prepare("DELETE FROM sessoes WHERE pessoa_id=?").bind(aluno.id)]);
      break;
    case "desbloquear":
      await db.prepare("UPDATE pessoas SET ativa=1 WHERE id=?").bind(aluno.id).run();
      break;
    case "matricular":
      if (curso) await db.batch(d.comandosMatricula(db, aluno.id, curso.id, cursos));
      break;
    case "liberar-final":
      if (curso) await db.prepare("UPDATE matriculas SET finais_extras=finais_extras+1 WHERE pessoa_id=? AND curso_id=?").bind(aluno.id, curso.id).run();
      break;
    case "pratica":
      if (curso && ["0", "1"].includes(v("apto")) && v("avaliador"))
        await db.prepare("INSERT INTO praticas (pessoa_id, curso_id, apto, avaliador, observacao, quando) VALUES (?,?,?,?,?,?) ON CONFLICT DO UPDATE SET apto=excluded.apto, avaliador=excluded.avaliador, observacao=excluded.observacao, quando=excluded.quando")
          .bind(aluno.id, curso.id, Number(v("apto")), v("avaliador", 120), v("observacao", 500), new Date().toISOString()).run();
      break;
    case "excluir":
      if (v("confirmo") !== "1") break;
      await db.batch([...["sessoes", "pedidos", "matriculas", "aulas_feitas", "tentativas", "praticas", "certificados"].map((x) => db.prepare(`DELETE FROM ${x} WHERE pessoa_id=?`).bind(aluno.id)), db.prepare("DELETE FROM pessoas WHERE id=?").bind(aluno.id)]);
      return c.redirect("/coordenacao", 303);
  }
  return c.redirect(`/coordenacao/aluno/${aluno.id}`, 303);
});

app.get("/coordenacao/pratica/:id", async (c) => {
  const r = await c.env.DB.prepare("SELECT json_extract(dados,'$.titulo') AS titulo, pratica_html AS html FROM cursos WHERE id=?").bind(c.req.param("id")).first<{ titulo: string; html: string | null }>();
  return r ? c.html(<t.MaterialInstrutor pessoa={c.var.pessoa!} titulo={r.titulo} html={r.html ?? "<p>O material deste curso ainda não foi enviado.</p>"} />) : naoAchei(c);
});

export default app;
