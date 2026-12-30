import test from "node:test";
import assert from "node:assert/strict";
import * as r from "../src/regras.ts";

const curso: r.Curso = {
  id: "c", titulo: "C", resumo: "", versao: "1", prerequisitos: ["comum"],
  avaliacao: {
    provaModulo: { questoes: 10, notaMinima: 70, intervaloHoras: 12 },
    provaFinal: { questoes: 40, notaMinima: 80, tentativas: 3 },
    pratica: { obrigatoria: true },
  },
  modulos: [
    { id: "m1", titulo: "", objetivo: "", aulas: ["a1", "a2"] },
    { id: "m2", titulo: "", objetivo: "", aulas: ["a3"] },
  ],
};
const h = (p: Partial<r.Historico> = {}): r.Historico => ({
  feitas: new Set(), tentativas: [], finaisExtras: 0, apto: null, prerequisitosOk: true, ...p,
});
const t = (alvo: string, nota: number, aprovada: number, enviada = "2026-12-30T00:00:00Z") => ({ alvo, nota, aprovada, enviada });
const agora = new Date("2026-12-30T06:00:00Z");
const [m1, m2] = curso.modulos;

test("prova do módulo só abre com todas as aulas feitas", () => {
  assert.equal(r.situacaoModulo(curso, m1, h({ feitas: new Set(["a1"]) }), agora).estado, "bloqueada");
  assert.equal(r.situacaoModulo(curso, m1, h({ feitas: new Set(["a1", "a2"]) }), agora).estado, "disponivel");
});

test("reprovado espera 12 horas; prova aberta é retomada", () => {
  const feitas = new Set(["a1", "a2"]);
  const s = r.situacaoModulo(curso, m1, h({ feitas, tentativas: [t("m1", 60, 0)] }), agora);
  assert.deepEqual(s, { estado: "aguardando", ate: new Date("2026-12-30T12:00:00Z") });
  const depois = new Date("2026-12-30T12:00:00Z");
  assert.equal(r.situacaoModulo(curso, m1, h({ feitas, tentativas: [t("m1", 60, 0)] }), depois).estado, "disponivel");
  const aberta = { alvo: "m1", enviada: null, nota: null, aprovada: null };
  assert.equal(r.situacaoModulo(curso, m1, h({ feitas, tentativas: [aberta] }), agora).estado, "aberta");
});

const prontos = { feitas: new Set(["a1", "a2", "a3"]), tentativas: [t("m1", 70, 1), t("m2", 90, 1)] };

test("prova final exige módulos e pré-requisito, e respeita o limite", () => {
  assert.equal(r.situacaoFinal(curso, h({ ...prontos, tentativas: [t("m1", 70, 1)] })).estado, "bloqueada");
  assert.equal(r.situacaoFinal(curso, h({ ...prontos, prerequisitosOk: false })).estado, "bloqueada");
  assert.deepEqual(r.situacaoFinal(curso, h(prontos)), { estado: "disponivel", restantes: 3 });
  const tres = [...prontos.tentativas, t("final", 50, 0), t("final", 60, 0), t("final", 70, 0)];
  assert.equal(r.situacaoFinal(curso, h({ ...prontos, tentativas: tres })).estado, "esgotada");
  assert.deepEqual(r.situacaoFinal(curso, h({ ...prontos, tentativas: tres, finaisExtras: 1 })), { estado: "disponivel", restantes: 1 });
});

test("curso só conclui com final e prática", () => {
  const tentativas = [...prontos.tentativas, t("final", 80, 1)];
  assert.equal(r.cursoConcluido(curso, h({ ...prontos, tentativas })), false);
  assert.equal(r.cursoConcluido(curso, h({ ...prontos, tentativas, apto: false })), false);
  assert.equal(r.cursoConcluido(curso, h({ ...prontos, tentativas, apto: true })), true);
  assert.equal(r.cursoConcluido(curso, h({ ...prontos, apto: true })), false);
});

test("curso sem provas conclui ao terminar as aulas e não certifica sozinho", () => {
  const livre = { ...curso, avaliacao: {} };
  assert.equal(r.cursoConcluido(livre, h({ feitas: new Set(["a1", "a2"]) })), false);
  assert.equal(r.cursoConcluido(livre, h({ feitas: prontos.feitas })), true);
  assert.equal(r.temCertificado(livre), false);
  assert.equal(r.temCertificado({ ...livre, certificado: true }), true);
});

test("correção desfaz o embaralhamento e não arredonda para cima", () => {
  const qs = [{ id: "q1", ordem: [2, 0, 1, 3] }, { id: "q2", ordem: [3, 2, 1, 0] }, { id: "q3", ordem: [0, 1, 2, 3] }];
  const gab = new Map([["q1", 0], ["q2", 0], ["q3", 0]]);
  assert.deepEqual(r.corrigir(qs, { q1: 1, q2: 3, q3: 1 }, gab, 67), { certas: 2, nota: 66, aprovada: false });
  assert.equal(r.corrigir(qs, {}, gab, 70).certas, 0);
  assert.equal(r.corrigir(qs, { q1: 99 }, gab, 70).certas, 0);
  const dez = Array.from({ length: 10 }, (_, i) => ({ id: `${i}`, ordem: [0, 1] }));
  const g = new Map(dez.map((q) => [q.id, 0]));
  assert.equal(r.corrigir(dez, Object.fromEntries(dez.map((q, i) => [q.id, i < 7 ? 0 : 1])), g, 70).aprovada, true);
});

test("sorteio não repete, cobre todos os módulos e aguenta banco pequeno", () => {
  const banco = ["a", "b", "c"].flatMap((m) => Array.from({ length: 14 }, (_, i) => ({ id: `${m}${i}`, modulo: m, alternativas: 4 })));
  const s = r.sortearProva(banco, 9);
  assert.equal(new Set(s.map((q) => q.id)).size, 9);
  for (const m of ["a", "b", "c"]) assert.equal(s.filter((q) => q.id[0] === m).length, 3);
  assert.deepEqual([...s[0].ordem].sort(), [0, 1, 2, 3]);
  assert.equal(r.sortearProva(banco.slice(0, 5), 10).length, 5);
});

test("código de acesso", () => {
  assert.match(r.novoCodigo(), /^[A-HJKMNP-Z2-9]{4}(-[A-HJKMNP-Z2-9]{4}){2}$/);
  assert.equal(r.limparCodigo(" abcd-efgh 2345 "), "ABCDEFGH2345");
});

test("citação separa artigo da regra de outras fontes", () => {
  assert.equal(r.citar("38.2.2"), "Artigo 38.2.2.");
  assert.equal(r.citar("B.8"), "Artigo B.8.");
  assert.equal(r.citar("Método NLBB, módulo 1"), "Fonte: Método NLBB, módulo 1.");
});

test("vídeo atende pedidos parciais do celular", () => {
  assert.equal(r.faixa(undefined, 100), null);
  assert.deepEqual(r.faixa("bytes=0-1", 100), { inicio: 0, fim: 1 });
  assert.deepEqual(r.faixa("bytes=90-", 100), { inicio: 90, fim: 99 });
  assert.deepEqual(r.faixa("bytes=-10", 100), { inicio: 90, fim: 99 });
  assert.deepEqual(r.faixa("bytes=50-999", 100), { inicio: 50, fim: 99 });
  assert.equal(r.faixa("bytes=100-", 100), "invalida");
});
