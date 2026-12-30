import type { Child } from "hono/jsx";
import { raw } from "hono/html";
import type { Aula, Certificado, CursoCompleto, Ficha, Pedido, Pessoa, Questao, TentativaCompleta } from "./dados.ts";
import { citar, cursoConcluido, moduloCompleto, situacaoFinal, situacaoModulo, temCertificado } from "./regras.ts";
import type { Historico, Situacao } from "./regras.ts";

const SITE = "https://www.nlbb.com.br";
const AREAS: Record<string, string> = { arbitragem: "Arbitragem", ensino: "Ensino do basquete" };
const fuso = { timeZone: "America/Sao_Paulo" } as const;
export const dia = (iso: string) => new Intl.DateTimeFormat("pt-BR", { ...fuso, day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
const diaHora = (d: Date) => new Intl.DateTimeFormat("pt-BR", { ...fuso, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(d).replace(",", " às");
export const duracao = (min: number) => {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h ? `${h} h` : "", m ? `${m} min` : ""].filter(Boolean).join(" ") || "0 min";
};
const quantos = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

// ── Moldura ─────────────────────────────────────────────────────────────

export function Moldura(p: { titulo: string; pessoa: Pessoa | null; papel?: boolean; indexar?: boolean; children?: Child }) {
  return (
    <>
    {raw("<!DOCTYPE html>")}
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{p.titulo} | Faculdade NLBB</title>
        {!p.indexar && <meta name="robots" content="noindex" />}
        <meta name="description" content="Cursos da Nova Liga de Basquete Brasil: arbitragem, mesa e ensino do basquete." />
        <meta name="theme-color" content="#0A0A0A" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/bebas-neue-400.woff2" crossorigin="" />
        <link rel="stylesheet" href="/estilo.css" />
        <script defer src="/app.js"></script>
      </head>
      <body>
        <a class="pular" href="#conteudo">Pular para o conteúdo</a>
        <header class="topo">
          <div class="miolo topo-linha">
            <a class="marca" href={p.pessoa ? "/estudar" : "/"}>NLBB<span>.</span> <b>Faculdade</b></a>
            <nav aria-label="Principal">
              {p.pessoa ? (
                <>
                  {p.pessoa.papel === "coordenacao" && <a href="/coordenacao">Coordenação</a>}
                  <a href="/estudar">Meus cursos</a>
                  <form method="post" action="/sair"><button class="texto" type="submit">Sair</button></form>
                </>
              ) : (
                <>
                  <a class="so-largo" href={SITE}>Site da liga</a>
                  <a href="/entrar">Entrar</a>
                </>
              )}
            </nav>
          </div>
        </header>
        <main id="conteudo" class={p.papel ? "papel" : ""}>{p.children}</main>
        <footer class="rodape">
          <div class="miolo">
            <span>Nova Liga de Basquete Brasil, Bauru/SP</span>
            <a href={SITE}>nlbb.com.br</a>
            <a href="/privacidade">Privacidade</a>
          </div>
        </footer>
      </body>
    </html>
    </>
  );
}

export function Mensagem(p: { pessoa: Pessoa | null; titulo: string; children?: Child }) {
  return (
    <Moldura titulo={p.titulo} pessoa={p.pessoa} papel>
      <div class="miolo estreito bloco"><h1>{p.titulo}</h1><div class="prosa">{p.children}</div></div>
    </Moldura>
  );
}

// ── Súmula: o progresso desenhado como a folha do jogo ──────────────────

const Risco = () => <svg class="risco" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 4 17 16M17 3 3 17" /></svg>;

function CasaProva(p: { rotulo: string; situacao: Situacao; href: string }) {
  const s = p.situacao;
  if (s.estado === "aprovada") return <a class="casa prova feita" href={p.href} aria-label={`${p.rotulo}: aprovada com ${s.nota}`}><small>{p.rotulo}</small>{s.nota}</a>;
  if (s.estado === "bloqueada") return <span class="casa prova" title={s.motivo}><small>{p.rotulo}</small><span class="sr">bloqueada: {s.motivo}</span></span>;
  const texto = { aberta: "em curso", disponivel: "fazer", aguardando: "espera", esgotada: "esgotada" }[s.estado];
  return <a class={`casa prova ${s.estado}`} href={p.href}><small>{p.rotulo}</small><em>{texto}</em></a>;
}

function Sumula(p: { curso: CursoCompleto; h: Historico | null }) {
  const { curso, h } = p;
  const agora = new Date();
  return (
    <div class="sumula">
      {curso.modulos.map((m, i) => (
        <section class="linha" aria-labelledby={m.id}>
          <div>
            <h3 id={m.id}>{i + 1}. {m.titulo}</h3>
            <p>{m.objetivo}</p>
          </div>
          <ol class="casas">
            {curso.aulas.filter((a) => a.modulo_id === m.id).map((a, n) => {
              const feita = h?.feitas.has(a.id);
              const nome = `Aula ${n + 1}: ${a.titulo}`;
              return (
                <li>{h
                  ? <a class={`casa ${feita ? "feita" : ""}`} href={`/aula/${a.id}`} title={a.titulo} aria-label={`${nome}${feita ? ", concluída" : ""}`}>{n + 1}{feita && <Risco />}</a>
                  : <span class="casa" title={a.titulo}><span aria-hidden="true">{n + 1}</span><span class="sr">{nome}</span></span>}
                </li>
              );
            })}
            {curso.avaliacao.provaModulo && (
              <li>{h ? <CasaProva rotulo="Prova" situacao={situacaoModulo(curso, m, h, agora)} href={`/prova/${curso.id}/${m.id}`} /> : <span class="casa prova"><small>Prova</small></span>}</li>
            )}
          </ol>
        </section>
      ))}
      {(curso.avaliacao.provaFinal || curso.avaliacao.pratica?.obrigatoria) && (
        <section class="linha fecho">
          <div><h3>Fechamento</h3><p>{[curso.avaliacao.provaFinal && "Prova final com questões de todos os módulos", curso.avaliacao.pratica?.obrigatoria && "avaliação prática com o instrutor"].filter(Boolean).join(" e ").replace(/^a/, "A")}.</p></div>
          <ol class="casas">
            {curso.avaliacao.provaFinal && <li>{h ? <CasaProva rotulo="Final" situacao={situacaoFinal(curso, h)} href={`/prova/${curso.id}/final`} /> : <span class="casa prova"><small>Final</small></span>}</li>}
            {curso.avaliacao.pratica?.obrigatoria && <li><span class={`casa prova ${h?.apto ? "feita" : ""}`}><small>Prática</small>{h?.apto === true ? <em>apto</em> : h?.apto === false ? <em>refazer</em> : <span class="sr">ainda não avaliada</span>}</span></li>}
          </ol>
        </section>
      )}
    </div>
  );
}

// ── Páginas abertas ─────────────────────────────────────────────────────

export function Inicio(p: { pessoa: Pessoa | null; cursos: CursoCompleto[] }) {
  const areas = [...new Set(p.cursos.map((c) => c.area))];
  return (
    <Moldura titulo="Cursos" pessoa={p.pessoa} indexar>
      <div class="capa">
        <div class="miolo">
          <h1>Faculdade NLBB</h1>
          <p>Os cursos da liga para quem apita, faz a mesa e ensina basquete. Estude pelo celular, no seu ritmo, faça as provas e receba o certificado de conclusão.</p>
          <p class="acoes"><a class="botao" href="/matricula">Pedir matrícula</a><a class="botao vazado" href="/entrar">Já tenho código</a></p>
        </div>
      </div>
      <div class="papel">
        <div class="miolo bloco">
          {areas.map((a) => (
            <section class="area">
              <h2>{AREAS[a] ?? a}</h2>
              <ul class="cursos">
                {p.cursos.filter((c) => c.area === a).map((c) => (
                  <li><a href={`/curso/${c.id}`}>
                    <h3>{c.titulo}</h3>
                    <p>{c.resumo}</p>
                    <span class="medidas">{quantos(c.modulos.length, "módulo", "módulos")}, {quantos(c.aulas.length, "aula", "aulas")}, {duracao(c.minutos)}</span>
                  </a></li>
                ))}
              </ul>
            </section>
          ))}
          {!p.cursos.length && <p>Os cursos estão sendo preparados. Volte em breve.</p>}
        </div>
      </div>
    </Moldura>
  );
}

export function PaginaCurso(p: { pessoa: Pessoa | null; curso: CursoCompleto; ficha: Ficha | null; cursos: CursoCompleto[]; certificado?: Certificado; pediu?: boolean }) {
  const { curso, ficha } = p;
  const dentro = ficha?.matriculas.has(curso.id) || p.pessoa?.papel === "coordenacao";
  const h = dentro && ficha ? ficha.historico(curso.id) : null;
  const antes = curso.prerequisitos.map((id) => p.cursos.find((c) => c.id === id)).filter((c) => c !== undefined);
  const proxima = h && curso.aulas.find((a) => !h.feitas.has(a.id));
  const av = curso.avaliacao;
  const abre = p.cursos.filter((c) => c.prerequisitos.includes(curso.id));
  return (
    <Moldura titulo={curso.titulo} pessoa={p.pessoa} papel indexar={!p.pessoa}>
      <div class="miolo bloco">
        <h1>{curso.titulo}</h1>
        {curso.situacao === "revisao" && <p class="aviso">Em revisão. Só a coordenação vê este curso.</p>}
        <p class="chamada">{curso.resumo}</p>
        <p class="medidas">{[curso.publico?.replace(/\.$/, ""), curso.edicaoRegras && `Regras ${curso.edicaoRegras}`, `${duracao(curso.minutos)} de aulas`].filter(Boolean).join(". ")}.</p>
        {h && !h.prerequisitosOk && antes.map((c) => <p class="aviso">Comece por <a href={`/curso/${c.id}`}>{c.titulo}</a>. A prova final deste curso só abre depois dele.</p>)}
        {p.certificado
          ? <p class="acoes"><a class="botao" href={`/certificado/${p.certificado.codigo}`}>Ver certificado</a></p>
          : proxima
            ? <p class="acoes"><a class="botao" href={`/aula/${proxima.id}`}>{h!.feitas.size ? "Continuar" : "Começar"}: {proxima.titulo}</a></p>
            : !dentro && (abre.length
              ? <p class="aviso">Este é o começo de {abre.map((c, i) => <>{i > 0 && (i === abre.length - 1 ? " e " : ", ")}<a href={`/curso/${c.id}`}>{c.titulo}</a></>)}. A matrícula em qualquer um deles já inclui este.</p>
              : p.pediu
              ? <p class="aviso">Seu pedido para este curso está com a coordenação.</p>
              : p.pessoa
                ? <form method="post" action={`/curso/${curso.id}/pedir`} class="acoes"><button class="botao">Pedir matrícula neste curso</button></form>
                : <p class="acoes"><a class="botao" href={`/matricula?curso=${curso.id}`}>Pedir matrícula</a></p>)}
        <Sumula curso={curso} h={h} />
        <details class="regras">
          <summary>Como funciona o curso</summary>
          <ul>
            <li>Cada aula termina com perguntas rápidas. Elas servem para fixar e não reprovam.</li>
            {av.provaModulo && <li>A prova do módulo tem {av.provaModulo.questoes} questões e abre quando as aulas dele estão feitas. A nota mínima é {av.provaModulo.notaMinima}. Se não passar, tente de novo depois de {av.provaModulo.intervaloHoras} horas.</li>}
            {av.provaFinal && <li>A prova final tem {av.provaFinal.questoes} questões, nota mínima {av.provaFinal.notaMinima} e {av.provaFinal.tentativas} tentativas.</li>}
            {av.pratica?.obrigatoria && <li>A avaliação prática é feita com o instrutor. O resultado é apto ou ainda não apto.</li>}
            {temCertificado(curso) && <li>O certificado é de conclusão pela NLBB. Ele não habilita para atuar por federação nem pela CBB.</li>}
          </ul>
        </details>
      </div>
    </Moldura>
  );
}

export type DadosMatricula = { curso?: string; nome?: string; telefone?: string; menor?: boolean; responsavel?: string; responsavelTelefone?: string };
export function Matricula(p: { cursos: CursoCompleto[]; valores: DadosMatricula; erros: string[] }) {
  const v = p.valores;
  const exigidos = new Set(p.cursos.flatMap((c) => c.prerequisitos));
  return (
    <Moldura titulo="Pedir matrícula" pessoa={null} papel>
      <div class="miolo estreito bloco">
        <h1>Pedir matrícula</h1>
        <p class="chamada">A coordenação confere o pedido e manda o seu código de acesso por WhatsApp.</p>
        {p.erros.length > 0 && <div class="aviso erro" role="alert"><ul>{p.erros.map((e) => <li>{e}</li>)}</ul></div>}
        <form method="post" action="/matricula" class="ficha">
          <label>Curso
            <select name="curso" required>
              <option value="">Escolha um curso</option>
              {p.cursos.filter((c) => !exigidos.has(c.id)).map((c) => <option value={c.id} selected={v.curso === c.id}>{c.titulo}</option>)}
            </select>
          </label>
          <label>Nome completo<small>É o nome que sai no certificado.</small>
            <input name="nome" required maxlength={120} autocomplete="name" value={v.nome} /></label>
          <label>WhatsApp com DDD
            <input name="telefone" type="tel" required maxlength={20} autocomplete="tel-national" value={v.telefone} /></label>
          <label class="marcar"><input type="checkbox" name="menor" value="1" checked={v.menor} /> Tenho menos de 18 anos</label>
          <fieldset class="responsavel">
            <legend>Responsável</legend>
            <label>Nome do responsável<input name="responsavel" maxlength={120} value={v.responsavel} /></label>
            <label>WhatsApp do responsável<input name="responsavelTelefone" type="tel" maxlength={20} value={v.responsavelTelefone} /></label>
            <p>A coordenação confirma a autorização com o responsável antes de liberar o acesso.</p>
          </fieldset>
          <label class="isca" aria-hidden="true">Não preencha<input name="site" tabindex={-1} autocomplete="off" /></label>
          <label class="marcar"><input type="checkbox" name="ciente" value="1" required /> <span>Li como a NLBB usa os meus dados em <a href="/privacidade" target="_blank">Privacidade</a>.</span></label>
          <button class="botao">Enviar pedido</button>
        </form>
      </div>
    </Moldura>
  );
}

export function Entrar(p: { erro?: string }) {
  return (
    <Moldura titulo="Entrar" pessoa={null} papel>
      <div class="miolo estreito bloco">
        <h1>Entrar</h1>
        {p.erro && <p class="aviso erro" role="alert">{p.erro}</p>}
        <form method="post" action="/entrar" class="ficha">
          <label>Código de acesso<small>São 12 letras e números que a coordenação enviou por WhatsApp.</small>
            <input class="codigo" name="codigo" required autocomplete="current-password" autocapitalize="characters" spellcheck={false} placeholder="XXXX-XXXX-XXXX" maxlength={20} /></label>
          <button class="botao">Entrar</button>
        </form>
        <p>Perdeu o código? Peça um novo à coordenação. Ainda não é aluno? <a href="/matricula">Peça a matrícula</a>.</p>
      </div>
    </Moldura>
  );
}

export const Privacidade = (p: { pessoa: Pessoa | null }) => (
  <Mensagem pessoa={p.pessoa} titulo="Privacidade">
    <p>A Faculdade NLBB é da Nova Liga de Basquete Brasil, em Bauru/SP.</p>
    <h2>O que guardamos</h2>
    <ul>
      <li>Nome e WhatsApp, para liberar o acesso e emitir o certificado.</li>
      <li>Aulas feitas, respostas e notas das provas e resultado da avaliação prática.</li>
      <li>De quem tem menos de 18 anos, também o nome e o WhatsApp do responsável.</li>
    </ul>
    <h2>Quem vê</h2>
    <p>Você e a coordenação dos cursos. Não vendemos nem repassamos os dados. O certificado tem um endereço próprio: quem recebe esse endereço vê o nome, o curso e a data.</p>
    <h2>Cookies</h2>
    <p>Usamos um só, para manter você conectado. Não há rastreamento nem publicidade.</p>
    <h2>Seus direitos</h2>
    <p>Você pode pedir uma cópia, a correção ou a exclusão dos seus dados à coordenação, pela <a href={`${SITE}/contato`}>página de contato da liga</a>. O responsável pode pedir pelo menor.</p>
  </Mensagem>
);

// ── Aluno ───────────────────────────────────────────────────────────────

export function Estudar(p: { pessoa: Pessoa; cursos: CursoCompleto[]; ficha: Ficha; certificados: Certificado[] }) {
  const meus = p.cursos.filter((c) => p.ficha.matriculas.has(c.id));
  const outros = p.cursos.filter((c) => !p.ficha.matriculas.has(c.id));
  // O curso de abertura vem antes do curso que o exige.
  meus.sort((a, b) => Number(b.prerequisitos.length === 0) - Number(a.prerequisitos.length === 0));
  return (
    <Moldura titulo="Meus cursos" pessoa={p.pessoa} papel>
      <div class="miolo bloco">
        <h1>Olá, {p.pessoa.nome.split(" ")[0]}</h1>
        {!meus.length && <p>Você ainda não está em nenhum curso. Escolha um abaixo e peça a matrícula.</p>}
        {meus.map((c) => {
          const h = p.ficha.historico(c.id);
          const feitas = c.aulas.filter((a) => h.feitas.has(a.id)).length;
          const proxima = c.aulas.find((a) => !h.feitas.has(a.id));
          const cert = p.certificados.find((x) => x.curso_id === c.id);
          return (
            <section class="meu-curso">
              <div class="meu-topo">
                <h2><a href={`/curso/${c.id}`}>{c.titulo}</a></h2>
                <p class="medidas">{feitas} de {quantos(c.aulas.length, "aula feita", "aulas feitas")}{cursoConcluido(c, h) ? ". Curso concluído." : "."}</p>
                {cert ? <a class="botao" href={`/certificado/${cert.codigo}`}>Ver certificado</a>
                  : proxima && <a class={`botao ${h.prerequisitosOk ? "" : "vazado"}`} href={`/aula/${proxima.id}`}>{feitas ? "Continuar" : "Começar"}</a>}
              </div>
              <Sumula curso={c} h={h} />
            </section>
          );
        })}
        {outros.length > 0 && <section class="area"><h2>Outros cursos</h2><ul class="cursos">{outros.map((c) => <li><a href={`/curso/${c.id}`}><h3>{c.titulo}</h3><p>{c.resumo}</p></a></li>)}</ul></section>}
      </div>
    </Moldura>
  );
}

export function PaginaAula(p: {
  pessoa: Pessoa; curso: CursoCompleto; aula: Aula; questoes: Questao[]; h: Historico;
  marcadas: Record<string, number> | null;
}) {
  const { curso, aula, questoes, marcadas } = p;
  const i = curso.aulas.findIndex((a) => a.id === aula.id);
  const modulo = curso.modulos.find((m) => m.id === aula.modulo_id)!;
  const feita = p.h.feitas.has(aula.id);
  const seguinte = curso.aulas[i + 1];
  const fimDoModulo = seguinte?.modulo_id !== aula.modulo_id && curso.avaliacao.provaModulo && modulo.aulas.every((a) => p.h.feitas.has(a)) && !moduloCompleto(curso, modulo, p.h);
  const destino = fimDoModulo
    ? <a class="botao" href={`/prova/${curso.id}/${modulo.id}`}>Ir para a prova do módulo</a>
    : seguinte
      ? <a class="botao" href={`/aula/${seguinte.id}`}>Próxima aula: {seguinte.titulo}</a>
      : <a class="botao" href={`/curso/${curso.id}`}>Voltar ao curso</a>;
  return (
    <Moldura titulo={aula.titulo} pessoa={p.pessoa} papel>
      <article class="miolo estreito bloco">
        <p class="trilho"><a href={`/curso/${curso.id}`}>{curso.titulo}</a> <span>{modulo.titulo}</span></p>
        <h1>{aula.titulo}</h1>
        <p class="medidas">{aula.minutos} minutos{aula.artigos && `. Artigos ${aula.artigos}`}.{feita && " Aula concluída."}</p>
        {aula.video?.startsWith("https://")
          ? <p class="acoes"><a class="botao vazado" href={aula.video} target="_blank" rel="noopener">Assistir ao vídeo</a></p>
          : aula.video && (
            <video class="video" controls playsinline preload="metadata" poster={`/videos/${aula.id}.jpg`} aria-label={`Vídeo da aula: ${aula.titulo}`}>
              <source src={`/videos/${aula.video}`} type="video/mp4" />
              <track kind="captions" src={`/videos/${aula.id}.vtt`} srclang="pt-BR" label="Português" default />
            </video>
          )}
        <div class="prosa">{raw(aula.html)}</div>
        <section id="verificacao" class="verificacao">
          <h2>{questoes.length ? "Confira o que ficou" : "Terminou a aula?"}</h2>
          {marcadas && questoes.length > 0 && <p class="aviso" role="status">Você acertou {questoes.filter((q) => marcadas[q.id] === q.correta).length} de {questoes.length}.</p>}
          <form method="post" action={`/aula/${aula.id}#verificacao`}>
            {questoes.map((q, n) => <Pergunta q={q} n={n + 1} ordem={q.alternativas.map((_, k) => k)} marcada={marcadas?.[q.id]} corrigida={marcadas !== null} />)}
            {!marcadas && <button class={`botao ${feita ? "vazado" : ""}`}>{questoes.length ? "Conferir respostas" : "Concluir aula"}</button>}
          </form>
          {(marcadas || feita) && <p class="acoes">{destino}</p>}
        </section>
      </article>
    </Moldura>
  );
}

function Pergunta(p: { q: Questao; n: number; ordem: number[]; marcada?: number; corrigida: boolean; semGabarito?: boolean }) {
  const { q } = p;
  const original = p.marcada === undefined ? undefined : p.ordem[p.marcada];
  const certa = original === q.correta;
  return (
    <fieldset class="pergunta" disabled={p.corrigida}>
      <legend><b>{p.n}</b> {q.enunciado}</legend>
      {p.ordem.map((alt, pos) => {
        const marca = !p.corrigida ? "" : alt === q.correta && (certa || !p.semGabarito) ? "certa" : alt === original ? "errada" : "";
        return (
          <label class={`alternativa ${marca}`}>
            <input type="radio" name={`q_${q.id}`} value={String(pos)} required checked={p.marcada === pos} />
            <span>{q.alternativas[alt]}{marca === "certa" && <strong> Resposta certa</strong>}{marca === "errada" && <strong> Sua resposta</strong>}</span>
          </label>
        );
      })}
      {p.corrigida && <p class="explica">{p.semGabarito ? (certa ? "Você acertou." : "Você errou. Revise a aula antes de tentar de novo.") : q.explicacao}{q.artigo && ` ${citar(q.artigo)}`}</p>}
    </fieldset>
  );
}

export function AntesDaProva(p: { pessoa: Pessoa; curso: CursoCompleto; alvo: string; titulo: string; situacao: Situacao; anteriores: { id: string; enviada: string; nota: number }[] }) {
  const { situacao: s, curso } = p;
  const final = p.alvo === "final";
  const regra = final ? curso.avaliacao.provaFinal : curso.avaliacao.provaModulo;
  return (
    <Moldura titulo={p.titulo} pessoa={p.pessoa} papel>
      <div class="miolo estreito bloco">
        <p class="trilho"><a href={`/curso/${curso.id}`}>{curso.titulo}</a></p>
        <h1>{p.titulo}</h1>
        {regra && <p class="chamada">{regra.questoes} questões. Nota mínima {regra.notaMinima}.</p>}
        {s.estado === "aprovada" && <p class="aviso">Você já passou nesta prova, com nota {s.nota}.</p>}
        {s.estado === "bloqueada" && <p class="aviso">{s.motivo}</p>}
        {s.estado === "aguardando" && <p class="aviso">Você pode tentar de novo em {diaHora(s.ate)}. Aproveite para rever as aulas do módulo.</p>}
        {s.estado === "esgotada" && <p class="aviso">Você usou todas as tentativas. Fale com a coordenação para combinar uma revisão e liberar outra.</p>}
        {s.estado === "disponivel" && (
          <>
            <p>As questões são sorteadas quando você começa. Se precisar sair, volte por aqui e continue a mesma prova. Não há limite de tempo.</p>
            {s.restantes !== undefined && <p>{s.restantes === 1 ? "Esta é a sua última tentativa." : `Você tem ${s.restantes} tentativas.`}</p>}
            <form method="post" action={`/prova/${curso.id}/${p.alvo}`} class="acoes"><button class="botao">Começar a prova</button></form>
          </>
        )}
        {p.anteriores.length > 0 && <><h2>Suas tentativas</h2><ul>{p.anteriores.map((t) => <li><a href={`/resultado/${t.id}`}>Nota {t.nota}</a>, em {dia(t.enviada)}</li>)}</ul></>}
      </div>
    </Moldura>
  );
}

export function Prova(p: { pessoa: Pessoa; curso: CursoCompleto; titulo: string; tentativa: TentativaCompleta; questoes: Map<string, Questao> }) {
  const t = p.tentativa;
  return (
    <Moldura titulo={p.titulo} pessoa={p.pessoa} papel>
      <div class="miolo estreito bloco">
        <p class="trilho"><a href={`/curso/${p.curso.id}`}>{p.curso.titulo}</a></p>
        <h1>{p.titulo}</h1>
        <form method="post" action={`/tentativa/${t.id}`} data-rascunho={t.id}>
          <p class="contador" aria-live="off" data-contador hidden></p>
          {t.questoes.map((s, i) => {
            const q = p.questoes.get(s.id);
            return q && <Pergunta q={q} n={i + 1} ordem={s.ordem} corrigida={false} />;
          })}
          <button class="botao">Entregar a prova</button>
        </form>
      </div>
    </Moldura>
  );
}

export function Resultado(p: { pessoa: Pessoa; curso: CursoCompleto; titulo: string; tentativa: TentativaCompleta; questoes: Map<string, Questao>; minima: number }) {
  const t = p.tentativa;
  const final = t.alvo === "final";
  return (
    <Moldura titulo={`Resultado: ${p.titulo}`} pessoa={p.pessoa} papel>
      <div class="miolo estreito bloco">
        <p class="trilho"><a href={`/curso/${p.curso.id}`}>{p.curso.titulo}</a></p>
        <h1>{p.titulo}</h1>
        <div class={`placar ${t.aprovada ? "passou" : ""}`}>
          <b>{t.nota}</b>
          <p>{t.aprovada ? "Você passou." : `Ainda não foi desta vez. A nota mínima é ${p.minima}.`}{final && t.aprovada && p.curso.avaliacao.pratica?.obrigatoria ? " Falta a avaliação prática: combine a data com a coordenação." : ""}</p>
        </div>
        <p class="acoes"><a class="botao" href={`/curso/${p.curso.id}`}>Voltar ao curso</a></p>
        <h2>Correção</h2>
        {final && !t.aprovada && <p>Na prova final mostramos o que você errou e o artigo para estudar, sem a resposta certa.</p>}
        {t.questoes.map((s, i) => {
          const q = p.questoes.get(s.id);
          return q && <Pergunta q={q} n={i + 1} ordem={s.ordem} marcada={t.respostas[s.id]} corrigida semGabarito={final && !t.aprovada} />;
        })}
      </div>
    </Moldura>
  );
}

export function PaginaCertificado(p: { pessoa: Pessoa | null; c: Certificado; url: string }) {
  const { c } = p;
  return (
    <Moldura titulo={`Certificado de ${c.nome}`} pessoa={p.pessoa} papel>
      <div class="miolo bloco">
        <article class="certificado">
          <p class="marca">NLBB<span>.</span> <b>Faculdade</b></p>
          <h1>Certificado de conclusão</h1>
          <p class="nome">{c.nome}</p>
          <p class="texto">concluiu o <b>{c.curso_titulo}</b> da Nova Liga de Basquete Brasil, com {duracao(c.minutos)} de aulas{c.edicao && `, conforme as regras ${c.edicao}`}, em {dia(c.emitido)}.</p>
          <p class="ressalva">Certificado de conclusão NLBB. Não habilita para atuar por federação nem pela Confederação Brasileira de Basketball (CBB).</p>
          <p class="conferir">Código {c.codigo}. Confira em {p.url}</p>
        </article>
        <p class="acoes nao-imprimir"><button class="botao" type="button" data-imprimir hidden>Imprimir ou salvar em PDF</button></p>
      </div>
    </Moldura>
  );
}

// ── Coordenação ─────────────────────────────────────────────────────────

const zap = (telefone: string, texto: string) => {
  const n = telefone.replace(/\D/g, "");
  return `https://wa.me/${n.length <= 11 ? `55${n}` : n}?text=${encodeURIComponent(texto)}`;
};

export function Coordenacao(p: { pessoa: Pessoa; pedidos: Pedido[]; alunos: (Pessoa & { cursos: string | null; aulas: number })[]; cursos: CursoCompleto[]; busca: string }) {
  const titulo = (id: string) => p.cursos.find((c) => c.id === id)?.titulo ?? id;
  return (
    <Moldura titulo="Coordenação" pessoa={p.pessoa} papel>
      <div class="miolo bloco">
        <h1>Coordenação</h1>
        <section>
          <h2>Pedidos de matrícula</h2>
          {!p.pedidos.length && <p>Nenhum pedido esperando.</p>}
          <ul class="pedidos">
            {p.pedidos.map((x) => (
              <li>
                <div>
                  <b>{x.nome}</b>{x.pessoa_id && " (já é aluno)"}<br />
                  {titulo(x.curso_id)}. {x.telefone}. Pedido em {dia(x.criado)}.
                  {x.menor === 1 && <p class="aviso">Menor de 18 anos. Confirme a autorização com {x.responsavel}, no {x.responsavel_telefone}, antes de aprovar.</p>}
                </div>
                <div class="acoes">
                  <form method="post" action={`/coordenacao/pedido/${x.id}`}>
                    <button class="botao" name="acao" value="aprovar">Aprovar</button>
                    <button class="botao vazado" name="acao" value="recusar">Recusar</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Alunos</h2>
          <form method="get" class="busca"><label>Buscar por nome<input name="busca" type="search" value={p.busca} /></label><button class="botao vazado">Buscar</button></form>
          {p.alunos.length ? (
            <div class="rolagem" tabindex={0}><table>
              <thead><tr><th>Nome</th><th>Cursos</th><th>Aulas feitas</th><th>Situação</th></tr></thead>
              <tbody>{p.alunos.map((a) => <tr><td><a href={`/coordenacao/aluno/${a.id}`}>{a.nome}</a></td><td>{(a.cursos ?? "").split(",").filter(Boolean).map(titulo).join(", ") || "Nenhum"}</td><td>{a.aulas}</td><td>{a.ativa ? "Ativo" : "Bloqueado"}</td></tr>)}</tbody>
            </table></div>
          ) : <p>{p.busca ? "Ninguém com esse nome." : "Os alunos aparecem aqui depois que você aprova o primeiro pedido."}</p>}
        </section>
        <section>
          <h2>Material do instrutor</h2>
          <ul>{p.cursos.filter((c) => c.avaliacao.pratica).map((c) => <li><a href={`/coordenacao/pratica/${c.id}`}>Avaliação prática: {c.titulo}</a></li>)}</ul>
        </section>
      </div>
    </Moldura>
  );
}

export function CodigoNovo(p: { pessoa: Pessoa; aluno: Pessoa; codigo: string; origem: string }) {
  const texto = `Olá, ${p.aluno.nome.split(" ")[0]}! Seu acesso à Faculdade NLBB está pronto.\n\nEntre em ${p.origem}/entrar\nCódigo: ${p.codigo}\n\nO código é só seu. Não repasse.`;
  return (
    <Moldura titulo="Código de acesso" pessoa={p.pessoa} papel>
      <div class="miolo estreito bloco">
        <h1>Código de {p.aluno.nome}</h1>
        <p class="codigo-grande">{p.codigo}</p>
        <p class="aviso">Envie agora: por segurança, este código não aparece de novo. Se perder, gere outro na página do aluno.</p>
        <p class="acoes">
          {p.aluno.telefone && <a class="botao" href={zap(p.aluno.menor && p.aluno.responsavel_telefone ? p.aluno.responsavel_telefone : p.aluno.telefone, texto)} target="_blank" rel="noopener">{p.aluno.menor ? "Enviar ao responsável" : "Enviar por WhatsApp"}</a>}
          <a class="botao vazado" href="/coordenacao">Voltar</a>
        </p>
      </div>
    </Moldura>
  );
}

export function FichaAluno(p: { pessoa: Pessoa; aluno: Pessoa; cursos: CursoCompleto[]; ficha: Ficha; praticas: { curso_id: string; avaliador: string; observacao: string; quando: string }[]; certificados: Certificado[] }) {
  const { aluno } = p;
  const base = `/coordenacao/aluno/${aluno.id}`;
  const fora = p.cursos.filter((c) => !p.ficha.matriculas.has(c.id));
  return (
    <Moldura titulo={aluno.nome} pessoa={p.pessoa} papel>
      <div class="miolo bloco">
        <p class="trilho"><a href="/coordenacao">Coordenação</a></p>
        <h1>{aluno.nome}</h1>
        <p>{aluno.telefone}. Aluno desde {dia(aluno.criada)}.{!aluno.ativa && " Acesso bloqueado."}</p>
        {aluno.menor === 1 && <p>Menor de 18 anos. Responsável: {aluno.responsavel}, {aluno.responsavel_telefone}.</p>}
        <form method="post" action={base} class="acoes">
          <button class="botao vazado" name="acao" value="codigo">Gerar novo código</button>
          <button class="botao vazado" name="acao" value={aluno.ativa ? "bloquear" : "desbloquear"}>{aluno.ativa ? "Bloquear acesso" : "Desbloquear acesso"}</button>
        </form>
        {p.cursos.filter((c) => p.ficha.matriculas.has(c.id)).map((c) => {
          const h = p.ficha.historico(c.id);
          const pratica = p.praticas.find((x) => x.curso_id === c.id);
          const cert = p.certificados.find((x) => x.curso_id === c.id);
          return (
            <section class="meu-curso">
              <h2>{c.titulo}</h2>
              <Resumo curso={c} h={h} />
              {cert && <p><a href={`/certificado/${cert.codigo}`}>Certificado emitido em {dia(cert.emitido)}</a></p>}
              {situacaoFinal(c, h).estado === "esgotada" && <form method="post" action={base} class="acoes"><input type="hidden" name="curso" value={c.id} /><button class="botao" name="acao" value="liberar-final">Liberar mais uma tentativa da prova final</button></form>}
              {c.avaliacao.pratica && !cert && (
                <form method="post" action={base} class="ficha linha-unica">
                  <input type="hidden" name="curso" value={c.id} />
                  <h3>Avaliação prática</h3>
                  {pratica && <p>{h.apto ? "Apto" : "Ainda não apto"}, por {pratica.avaliador} em {dia(pratica.quando)}.{pratica.observacao && ` ${pratica.observacao}`}</p>}
                  <label>Resultado<select name="apto" required><option value="">Escolha</option><option value="1">Apto</option><option value="0">Ainda não apto</option></select></label>
                  <label>Avaliador<input name="avaliador" required maxlength={120} /></label>
                  <label>Observação<input name="observacao" maxlength={500} /></label>
                  <button class="botao vazado" name="acao" value="pratica">Registrar</button>
                </form>
              )}
            </section>
          );
        })}
        {fora.length > 0 && <form method="post" action={base} class="busca"><label>Matricular em outro curso<select name="curso" required><option value="">Escolha</option>{fora.map((c) => <option value={c.id}>{c.titulo}</option>)}</select></label><button class="botao vazado" name="acao" value="matricular">Matricular</button></form>}
        <details class="regras">
          <summary>Excluir cadastro</summary>
          <p>Apaga a pessoa, as notas e os certificados. Não dá para desfazer.</p>
          <form method="post" action={base} class="ficha"><label class="marcar"><input type="checkbox" name="confirmo" value="1" required /> Confirmo que quero apagar tudo de {aluno.nome}</label><button class="botao vazado" name="acao" value="excluir">Excluir cadastro</button></form>
        </details>
      </div>
    </Moldura>
  );
}

function Resumo(p: { curso: CursoCompleto; h: Historico }) {
  const agora = new Date();
  const texto = (s: Situacao) => s.estado === "aprovada" ? `Aprovado, ${s.nota}` : { bloqueada: "Ainda não abriu", disponivel: "Pode fazer", aberta: "Em curso", aguardando: "Esperando nova tentativa", esgotada: "Tentativas esgotadas" }[s.estado];
  return (
    <div class="rolagem" tabindex={0}><table>
      <thead><tr><th>Módulo</th><th>Aulas</th>{p.curso.avaliacao.provaModulo && <th>Prova</th>}</tr></thead>
      <tbody>
        {p.curso.modulos.map((m) => <tr><td>{m.titulo}</td><td>{m.aulas.filter((a) => p.h.feitas.has(a)).length} de {m.aulas.length}</td>{p.curso.avaliacao.provaModulo && <td>{texto(situacaoModulo(p.curso, m, p.h, agora))}</td>}</tr>)}
        {p.curso.avaliacao.provaFinal && <tr><td>Prova final</td><td></td><td>{texto(situacaoFinal(p.curso, p.h))}</td></tr>}
      </tbody>
    </table></div>
  );
}

export const MaterialInstrutor = (p: { pessoa: Pessoa; titulo: string; html: string }) => (
  <Moldura titulo="Avaliação prática" pessoa={p.pessoa} papel>
    <article class="miolo estreito bloco"><p class="trilho"><a href="/coordenacao">Coordenação</a> <span>{p.titulo}</span></p><div class="prosa">{raw(p.html)}</div></article>
  </Moldura>
);
