/* NLBB · dados compartilhados (contatos + times + calendário)
   Edite aqui — as páginas (Home, Taça, Times, Calendário) leem destes arrays.
   Para lançar um resultado: preencha placarA/placarB e troque status para "finalizado".
   A classificação é recalculada sozinha a partir dos jogos. */
/* Contatos oficiais — uma fonte só para todas as páginas.
   whatsapp: só dígitos (55 + DDD + número). null = esconde botões de WhatsApp
   e o formulário de inscrição cai para e-mail.
   instagram: handle sem @ (CONFIRMAR o oficial). */
window.NLBB_CONTATO = {
  whatsapp: null,
  whatsappComunidade: null, // link de convite da comunidade (https://chat.whatsapp.com/...)
  instagram: "nlbb.oficial",
  email: { geral: "contato@nlbb.com.br", comercial: "comercial@nlbb.com.br", imprensa: "imprensa@nlbb.com.br", times: "times@nlbb.com.br" },
  nlbbOne: null // URL do NLBB One (app/painel). null = link escondido
};

window.NLBB_TIMES = [
  { slug: "brotherhood", sigla: "BRTHR", nome: "Brotherhood", cidade: "Bauru, SP", cores: ["#0A0A0A", "#E8681A", "#F4EFE6"], escudo: "/escudos/brotherhood.webp" },
  { slug: "baska-is-life", sigla: "BASKA", nome: "Baska Is Life", cidade: "Bauru, SP", cores: ["#120806", "#F26A1B"], escudo: "/escudos/baska-is-life.webp" },
  { slug: "santa-cruz-templars", sigla: "SCT", nome: "Santa Cruz Templars", cidade: "Santa Cruz do Rio Pardo, SP", cores: ["#3A4250", "#C9A45C", "#C8443A"], escudo: "/escudos/santa-cruz-templars.webp" },
  { slug: "country-side-ballers", sigla: "CNTRY", nome: "Country Side Ballers", cidade: "Bauru, SP", cores: ["#0A0A0A", "#F4EFE6"], escudo: "/escudos/country-side-ballers.webp" },
  { slug: "brotas-alligators", sigla: "BROTAS", nome: "Brotas Alligators", cidade: "Brotas, SP", cores: ["#3DBE1F", "#E2501F", "#0A0A0A"], escudo: "/escudos/brotas-alligators.webp" },
  { slug: "bauru-streetball", sigla: "STREET", nome: "Bauru Streetball", cidade: "Bauru, SP", cores: ["#F07A12", "#0A0A0A"], escudo: "/escudos/bauru-streetball.webp" },
  { slug: "unesp-bauru", sigla: "UNESP", nome: "Unesp Bauru", cidade: "Bauru, SP", cores: ["#0B1A6B", "#E8C62A"], escudo: "/escudos/unesp-bauru.webp" },
  { slug: "igaracu-basket", sigla: "IGRÇ", nome: "Igaraçu Basket", cidade: "Igaraçu do Tietê, SP", cores: ["#0A0A0A", "#C9A04A", "#B23A2E"], escudo: "/escudos/igaracu-basket.webp" },
  { slug: "bariri-basket", sigla: "BARIRI", nome: "Bariri Basket", cidade: "Bariri, SP", cores: ["#1B2A4A", "#8FA9CC", "#C8662A"], escudo: "/escudos/bariri-basket.webp" }
];

/* Participantes de amistosos (não entram na classificação) */
window.NLBB_CONVIDADOS = [
  { slug: "nlbb", sigla: "NLBB", nome: "NLBB", cidade: "Bauru, SP", cores: ["#0A0A0A", "#E85A1A"], escudo: null },
  { slug: "imprensa", sigla: "IMPREN", nome: "Imprensa", cidade: "Bauru, SP", cores: ["#202020", "#F4EFE6"], escudo: null }
];

/* Mantenha os jogos em ordem cronológica: no mesmo dia, a ordem da lista vale como horário.
   status: "finalizado" | "agendado"
   wo: true → vitória por W.O. (perdedor recebe 0 pt)
   amistoso: true → fora da classificação
   a/b: null → confronto a definir */
window.NLBB_CALENDARIO = [
  { data: "2026-08-26", hora: "19:00", a: "nlbb", b: "imprensa", placarA: 65, placarB: 27, status: "finalizado", amistoso: true, ginasio: "Ginásio Panela de Pressão", cidade: "Bauru, SP" },
  { data: "2026-08-26", hora: "", a: "unesp-bauru", b: "country-side-ballers", placarA: 74, placarB: 79, status: "finalizado", ginasio: "Ginásio Panela de Pressão", cidade: "Bauru, SP" }, // logo após o amistoso
  { data: "2026-08-30", hora: "", a: "brotas-alligators", b: "bariri-basket", placarA: 20, placarB: 0, status: "finalizado", wo: true, ginasio: "", cidade: "" },
  { data: "2026-08-30", hora: "17:15", a: "brotherhood", b: "bauru-streetball", placarA: 105, placarB: 52, status: "finalizado", ginasio: "Ginásio Raduan Trabulsi Filho", cidade: "" },
  { data: "2026-08-30", hora: "19:00", a: "santa-cruz-templars", b: "baska-is-life", placarA: 66, placarB: 81, status: "finalizado", ginasio: "Ginásio Raduan Trabulsi Filho", cidade: "" },
  { data: "2026-09-26", hora: "19:00", a: "bauru-streetball", b: "igaracu-basket", placarA: 69, placarB: 66, status: "finalizado", ginasio: "Ginásio Raduan Trabulsi Filho", cidade: "" },
  { data: "2026-09-27", hora: "11:00", a: "brotherhood", b: "brotas-alligators", placarA: 88, placarB: 60, status: "finalizado", ginasio: "Ginásio Raduan Trabulsi Filho", cidade: "" },
  { data: "2026-09-27", hora: "17:00", a: "santa-cruz-templars", b: "unesp-bauru", placarA: 78, placarB: 61, status: "finalizado", ginasio: "Ginásio Raduan Trabulsi Filho", cidade: "" },
  { data: "2026-09-27", hora: "19:00", a: "country-side-ballers", b: "baska-is-life", placarA: 78, placarB: 83, status: "finalizado", ginasio: "Ginásio Raduan Trabulsi Filho", cidade: "" },
  { data: "2026-10-17", hora: "", a: null, b: null, status: "agendado", ginasio: "", cidade: "" },
  { data: "2026-10-18", hora: "", a: null, b: null, status: "agendado", ginasio: "", cidade: "" }
];

/* ── Helpers ─────────────────────────────────────────── */
window.NLBB_TIME = function (slug) {
  return (window.NLBB_TIMES || []).concat(window.NLBB_CONVIDADOS || []).find(x => x.slug === slug);
};
window.NLBB_NOME = function (slug) {
  if (!slug) return "A definir";
  const t = window.NLBB_TIME(slug);
  return t ? t.nome : slug;
};

/* Escudo do time (img) ou, se não houver, a sigla num círculo nas cores do time */
window.NLBB_ESCUDO = function (slug, size) {
  size = size || 32;
  const t = window.NLBB_TIME(slug);
  const st = `width:${size}px;height:${size}px`;
  if (t && t.escudo) {
    return `<img class="escudo" src="${t.escudo}" alt="Escudo ${t.nome}" width="${size}" height="${size}" loading="lazy" style="${st}">`;
  }
  const sigla = t ? t.sigla : "?";
  const bg = t ? t.cores[0] : "var(--Plt2)";
  const fg = t ? (t.cores[1] || "#F4EFE6") : "var(--L)";
  return `<span class="escudo escudo-sigla" aria-hidden="true" style="${st};background:${bg};color:${fg};font-size:${Math.max(8, Math.round(size / (sigla.length > 4 ? 4.6 : 3.4)))}px">${sigla}</span>`;
};

/* Data ISO → { dia, mes, semana } sem depender do fuso horário */
window.NLBB_DATA = function (iso) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    dia: String(d).padStart(2, "0"),
    mes: ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"][m - 1],
    semana: ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"][dt.getDay()]
  };
};

function nlbbHoje() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}
/* Ordem cronológica: data e, no mesmo dia, a posição na lista (há jogos sem horário) */
function nlbbOrdem(a, b) {
  const cal = window.NLBB_CALENDARIO;
  return a.data.localeCompare(b.data) || cal.indexOf(a) - cal.indexOf(b);
}

/* Próximos jogos (agendados a partir de hoje) */
window.NLBB_PROXIMOS = function (n) {
  const hoje = nlbbHoje();
  return window.NLBB_CALENDARIO.filter(j => j.status !== "finalizado" && j.data >= hoje).sort(nlbbOrdem).slice(0, n || 99);
};

/* Últimos resultados (mais recentes primeiro) */
window.NLBB_RESULTADOS = function (n) {
  return window.NLBB_CALENDARIO.filter(j => j.status === "finalizado").sort(nlbbOrdem).reverse().slice(0, n || 99);
};

/* Classificação: V = 2 pts · D = 1 pt · derrota por W.O. = 0 pt.
   Desempate: pontos → saldo → pontos feitos → nome. */
window.NLBB_CLASSIFICACAO = function () {
  const linhas = {};
  window.NLBB_TIMES.forEach(t => { linhas[t.slug] = { time: t, j: 0, v: 0, d: 0, pf: 0, pc: 0, saldo: 0, pts: 0 }; });
  window.NLBB_CALENDARIO
    .filter(j => j.status === "finalizado" && !j.amistoso && linhas[j.a] && linhas[j.b])
    .forEach(j => {
      const A = linhas[j.a], B = linhas[j.b];
      const venceA = j.placarA > j.placarB;
      const W = venceA ? A : B, L = venceA ? B : A;
      A.j++; B.j++;
      A.pf += j.placarA; A.pc += j.placarB;
      B.pf += j.placarB; B.pc += j.placarA;
      W.v++; L.d++;
      W.pts += 2; L.pts += j.wo ? 0 : 1;
    });
  return Object.values(linhas)
    .map(l => (l.saldo = l.pf - l.pc, l))
    .sort((x, y) => y.pts - x.pts || y.saldo - x.saldo || y.pf - x.pf || x.time.nome.localeCompare(y.time.nome));
};

/* Card de jogo (usado na Home e no Calendário) */
window.NLBB_FIXTURE = function (j) {
  const dt = window.NLBB_DATA(j.data);
  const fim = j.status === "finalizado";
  const linha = (slug, placar, outro) => {
    const cls = fim ? (placar > outro ? " win" : " lose") : "";
    return `<div class="fx-line${cls}">${window.NLBB_ESCUDO(slug, 30)}<span>${window.NLBB_NOME(slug)}</span>` +
      (fim ? `<span class="fx-score">${placar}</span>` : "") + `</div>`;
  };
  const times = j.a && j.b
    ? `<div class="fx-lines">${linha(j.a, j.placarA, j.placarB)}${linha(j.b, j.placarB, j.placarA)}</div>`
    : `<span class="fx-tbd">Confrontos a definir</span>`;
  const meta = [dt.semana, j.hora, j.ginasio, j.cidade].filter(Boolean).join(" · ");
  const tag = j.wo ? `<span class="fixture-tag wo">W.O.</span>`
    : j.amistoso ? `<span class="fixture-tag amistoso">Amistoso</span>`
    : fim ? `<span class="fixture-tag">Final</span>`
    : `<span class="fixture-tag">${j.a ? "Em breve" : "A definir"}</span>`;
  return `<div class="fixture">` +
    `<div class="fixture-date"><span class="d">${dt.dia}</span>${dt.mes}</div>` +
    `<div class="fixture-match">${times}${meta ? `<span class="fixture-meta">${meta}</span>` : ""}</div>` +
    tag + `</div>`;
};
