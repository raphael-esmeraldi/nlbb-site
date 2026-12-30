// Cria um acesso de coordenação e mostra o código uma única vez.
// Uso: node scripts/coordenacao.mjs [--producao] "Nome da pessoa"
import { execFileSync } from "node:child_process";
import { hash, limparCodigo, novoCodigo } from "../src/regras.ts";

const args = process.argv.slice(2);
const nome = args.find((a) => !a.startsWith("--"));
if (!nome) { console.error('Informe o nome: node scripts/coordenacao.mjs "Nome"'); process.exit(2); }
const codigo = novoCodigo();
const texto = (v) => `'${v.replaceAll("'", "''")}'`;
const comando = `INSERT INTO pessoas (id, nome, papel, codigo_hash, criada) VALUES (${[crypto.randomUUID(), nome, "coordenacao", await hash(limparCodigo(codigo)), new Date().toISOString()].map(texto).join(", ")})`;
execFileSync("npx", ["wrangler", "d1", "execute", "nlbb-faculdade", args.includes("--producao") ? "--remote" : "--local", "--yes", "--command", comando], { stdio: ["ignore", "ignore", "inherit"] });
console.log(`Código de ${nome}: ${codigo}\nGuarde agora: ele não aparece de novo.`);
