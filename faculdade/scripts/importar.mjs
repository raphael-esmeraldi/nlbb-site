// Importa um ou mais cursos para o banco. Pode rodar de novo: atualiza sem apagar o histórico dos alunos.
// Uso: node scripts/importar.mjs [--producao] [--so-conferir] <pasta-do-curso> [...]
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";

const args = process.argv.slice(2);
const pastas = args.filter((a) => !a.startsWith("--"));
if (!pastas.length) {
  console.error("Informe ao menos uma pasta de curso.");
  process.exit(2);
}
const sql = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replaceAll("'", "''")}'`);

const marked = new Marked({
  renderer: {
    blockquote({ tokens }) {
      const corpo = this.parser.parse(tokens);
      const tipo = /^<p><strong>Na quadra/.test(corpo) ? "quadra" : /^<p><strong>Atenção/.test(corpo) ? "atencao" : "nota";
      return `<aside class="${tipo}">${corpo}</aside>\n`;
    },
    link({ href, tokens }) {
      const texto = this.parser.parseInline(tokens);
      return /^https:\/\//.test(href) ? `<a href="${href.replaceAll('"', "%22")}" rel="noopener" target="_blank">${texto}</a>` : texto;
    },
  },
});
const paraHtml = (md) =>
  marked.parse(md).replaceAll("<table>", '<div class="rolagem" tabindex="0"><table>').replaceAll("</table>", "</table></div>");
const LIMITE_ARQUIVO = 25 * 1024 * 1024; // máximo por arquivo publicado na Cloudflare
const temHtml = (t) => /<\/?[a-z][^>]*>/i.test(t.replace(/<https?:[^>]*>/g, ""));

function lerCurso(pasta) {
  const erros = [];
  const erro = (m) => erros.push(m);
  const json = (f) => JSON.parse(readFileSync(join(pasta, f), "utf8"));
  const curso = json("curso.json");
  const questoes = json("questoes.json");
  for (const k of ["id", "titulo", "resumo", "versao", "modulos", "avaliacao"]) if (!curso[k]) erro(`curso.json: falta ${k}`);
  if (erros.length) return { erros };
  curso.prerequisitos ??= [];
  curso.area ??= "arbitragem";
  if (curso.situacao && !["revisao", "publicado"].includes(curso.situacao)) erro('curso.json: situacao deve ser "revisao" ou "publicado"');

  const aulas = [];
  const videos = [];
  for (const m of curso.modulos)
    for (const id of m.aulas) {
      const arq = join(pasta, "aulas", `${id}.md`);
      if (!existsSync(arq)) { erro(`aula sem arquivo: ${id}`); continue; }
      const bruto = readFileSync(arq, "utf8").replaceAll("\r\n", "\n");
      const c = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(bruto);
      if (!c) { erro(`${id}: sem cabeçalho`); continue; }
      const campo = (k) => new RegExp(`^${k}: *(.+)$`, "m").exec(c[1])?.[1].trim().replace(/^"(.*)"$/, "$1");
      const minutos = Number(campo("minutos"));
      if (campo("id") !== id) erro(`${id}: id diferente do nome do arquivo`);
      if (!campo("titulo")) erro(`${id}: falta titulo`);
      if (!Number.isInteger(minutos) || minutos < 1) erro(`${id}: minutos inválido`);
      if (temHtml(c[2])) erro(`${id}: tem HTML`);
      const video = campo("video");
      const temVideo = video && video !== "null";
      const local = temVideo && !video.startsWith("https://");
      if (local && video !== `${id}.mp4`) erro(`${id}: o vídeo deve se chamar ${id}.mp4 ou ser um endereço https://`);
      else if (local) for (const ext of ["mp4", "vtt", "jpg"]) {
        const v = join(pasta, "videos", `${id}.${ext}`);
        if (!existsSync(v)) erro(`${id}: falta videos/${id}.${ext}`);
        else if (statSync(v).size > LIMITE_ARQUIVO) erro(`${id}: videos/${id}.${ext} passa de 25 MiB`);
        else videos.push(v);
      }
      aulas.push({
        id, modulo: m.id, titulo: campo("titulo"), minutos,
        artigos: (campo("artigos") ?? "").replace(/[[\]"]/g, ""),
        video: local && existsSync(join(pasta, "videos", video)) ? `${video}?t=${statSync(join(pasta, "videos", video)).size}` : temVideo ? video : null, html: paraHtml(c[2]),
      });
    }

  const modulo = new Map(curso.modulos.map((m) => [m.id, m]));
  const ids = new Set();
  for (const q of questoes) {
    if (ids.has(q.id)) erro(`${q.id}: id repetido`);
    ids.add(q.id);
    if (!modulo.get(q.modulo)?.aulas.includes(q.aula)) erro(`${q.id}: módulo ou aula não existe`);
    if (!["verificacao", "prova"].includes(q.uso)) erro(`${q.id}: uso inválido`);
    if (!Array.isArray(q.alternativas) || q.alternativas.length < 2 || new Set(q.alternativas).size !== q.alternativas.length) erro(`${q.id}: alternativas inválidas`);
    if (!Number.isInteger(q.correta) || !q.alternativas?.[q.correta]) erro(`${q.id}: correta inválida`);
    for (const k of ["enunciado", "explicacao"]) if (!q[k]) erro(`${q.id}: falta ${k}`);
  }
  const { provaModulo, provaFinal, pratica } = curso.avaliacao;
  const doBanco = questoes.filter((q) => q.uso === "prova");
  if (provaModulo) for (const m of curso.modulos) {
    const n = doBanco.filter((q) => q.modulo === m.id).length;
    if (n < provaModulo.questoes) erro(`${m.id}: ${n} questões de prova, a prova pede ${provaModulo.questoes}`);
  }
  if (provaFinal && doBanco.length < provaFinal.questoes) erro(`prova final pede ${provaFinal.questoes} questões, o banco tem ${doBanco.length}`);
  const arqPratica = join(pasta, pratica?.arquivo ?? "pratica.md");
  const praticaHtml = existsSync(arqPratica) ? paraHtml(readFileSync(arqPratica, "utf8")) : null;
  return { curso, aulas, questoes, praticaHtml, videos, erros };
}

const agora = new Date().toISOString();
const linhas = [];
const copiar = [];
let falhou = false;
pastas.forEach((pasta, i) => {
  const { curso, aulas, questoes, praticaHtml, videos, erros } = lerCurso(pasta);
  if (videos) copiar.push(...videos);
  if (erros.length) { console.error(`${pasta}\n  ${erros.join("\n  ")}`); falhou = true; return; }
  console.log(`${curso.titulo}: ${curso.modulos.length} módulos, ${aulas.length} aulas, ${questoes.length} questões${curso.situacao === "revisao" ? " (em revisão: só a coordenação vê)" : ""}`);
  const c = sql(curso.id);
  linhas.push(
    `INSERT INTO cursos (id, ordem, area, dados, pratica_html, publicado, atualizado) VALUES (${c}, ${curso.ordem ?? i}, ${sql(curso.area)}, ${sql(JSON.stringify(curso))}, ${sql(praticaHtml)}, ${curso.situacao === "revisao" ? 0 : 1}, ${sql(agora)}) ON CONFLICT(id) DO UPDATE SET ordem=excluded.ordem, area=excluded.area, dados=excluded.dados, pratica_html=excluded.pratica_html, publicado=excluded.publicado, atualizado=excluded.atualizado;`,
    `UPDATE aulas SET ativa=0 WHERE curso_id=${c};`,
    `UPDATE questoes SET ativa=0 WHERE curso_id=${c};`,
  );
  aulas.forEach((a, n) => linhas.push(
    `INSERT INTO aulas (id, curso_id, modulo_id, ordem, titulo, minutos, artigos, video, html) VALUES (${[a.id, curso.id, a.modulo, n, a.titulo, a.minutos, a.artigos, a.video, a.html].map(sql).join(", ")}) ON CONFLICT(id) DO UPDATE SET curso_id=excluded.curso_id, modulo_id=excluded.modulo_id, ordem=excluded.ordem, titulo=excluded.titulo, minutos=excluded.minutos, artigos=excluded.artigos, video=excluded.video, html=excluded.html, ativa=1;`));
  for (const q of questoes) linhas.push(
    `INSERT INTO questoes (id, curso_id, modulo_id, aula_id, uso, enunciado, alternativas, correta, explicacao, artigo) VALUES (${[q.id, curso.id, q.modulo, q.aula, q.uso, q.enunciado, JSON.stringify(q.alternativas), q.correta, q.explicacao, q.artigo ?? ""].map(sql).join(", ")}) ON CONFLICT(id) DO UPDATE SET curso_id=excluded.curso_id, modulo_id=excluded.modulo_id, aula_id=excluded.aula_id, uso=excluded.uso, enunciado=excluded.enunciado, alternativas=excluded.alternativas, correta=excluded.correta, explicacao=excluded.explicacao, artigo=excluded.artigo, ativa=1;`);
});
if (falhou) { console.error("\nNada foi importado."); process.exit(1); }
if (args.includes("--so-conferir")) process.exit(0);

// Os vídeos vão ao ar com o próximo `npm run deploy`.
if (copiar.length) {
  const destino = fileURLToPath(new URL("../public/videos/", import.meta.url));
  mkdirSync(destino, { recursive: true });
  for (const v of copiar) copyFileSync(v, join(destino, basename(v)));
  console.log(`${copiar.length / 3} vídeos copiados para public/videos.`);
}

const arquivo = join(mkdtempSync(join(tmpdir(), "faculdade-")), "importar.sql");
writeFileSync(arquivo, linhas.join("\n"));
execFileSync("npx", ["wrangler", "d1", "execute", "nlbb-faculdade", args.includes("--producao") ? "--remote" : "--local", "--yes", "--file", arquivo], { stdio: ["ignore", "ignore", "inherit"] });
console.log(`Importado (${args.includes("--producao") ? "produção" : "local"}).`);
