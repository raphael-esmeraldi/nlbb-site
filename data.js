/* NLBB · dados compartilhados (times + calendário)
   Edite aqui — as páginas (Taça, Times, Calendário) leem destes arrays. */
window.NLBB_TIMES = [
  { slug: "panela-basket-bauru", nome: "Panela Basket Bauru", cidade: "Bauru, SP", ginasio: "Ginásio Panela de Pressão", atletas: 12, cores: ["#0A0A0A", "#E85A1A"] },
  { slug: "pederneiras-bc", nome: "Pederneiras BC", cidade: "Pederneiras, SP", ginasio: "Ginásio Municipal de Pederneiras", atletas: 11, cores: ["#0B1B2E", "#F4A300"] },
  { slug: "ec-noroeste-b", nome: "EC Noroeste B", cidade: "Bauru, SP", ginasio: "CT Esporte Clube Noroeste", atletas: 12, cores: ["#C72020", "#0A0A0A"] },
  { slug: "marilia-hoops", nome: "Marília Hoops", cidade: "Marília, SP", ginasio: "Ginásio do Bom Pastor", atletas: 10, cores: ["#0A0A0A", "#F4EFE6"] },
  { slug: "jau-estrela", nome: "Jaú Estrela", cidade: "Jaú, SP", ginasio: "Ginásio Antônio Marin", atletas: 11, cores: ["#1E7F3D", "#F4EFE6"] },
  { slug: "agudos-tigres", nome: "Agudos Tigres", cidade: "Agudos, SP", ginasio: "Ginásio Municipal de Agudos", atletas: 10, cores: ["#F4A300", "#0A0A0A"] },
  { slug: "macatuba-united", nome: "Macatuba United", cidade: "Macatuba, SP", ginasio: "Ginásio Municipal de Macatuba", atletas: 11, cores: ["#0B3D5C", "#E85A1A"] },
  { slug: "lencois-atletico", nome: "Lençóis Atlético", cidade: "Lençóis Paulista, SP", ginasio: "Ginásio Municipal de Lençóis", atletas: 12, cores: ["#0A0A0A", "#F4A300"] }
];

window.NLBB_CALENDARIO = [
  { rodada: 1, dia: "13", mes: "JUN", semana: "qua", hora: "19:00", a: "panela-basket-bauru", b: "pederneiras-bc", ginasio: "Ginásio Panela de Pressão", cidade: "Bauru, SP" },
  { rodada: 1, dia: "13", mes: "JUN", semana: "qua", hora: "21:00", a: "marilia-hoops", b: "jau-estrela", ginasio: "Ginásio do Bom Pastor", cidade: "Marília, SP" },
  { rodada: 2, dia: "20", mes: "JUN", semana: "qua", hora: "19:00", a: "ec-noroeste-b", b: "agudos-tigres", ginasio: "CT Esporte Clube Noroeste", cidade: "Bauru, SP" },
  { rodada: 2, dia: "20", mes: "JUN", semana: "qua", hora: "21:00", a: "macatuba-united", b: "lencois-atletico", ginasio: "Ginásio Municipal de Macatuba", cidade: "Macatuba, SP" },
  { rodada: 3, dia: "27", mes: "JUN", semana: "qua", hora: "19:00", a: "pederneiras-bc", b: "marilia-hoops", ginasio: "Ginásio Municipal de Pederneiras", cidade: "Pederneiras, SP" },
  { rodada: 3, dia: "27", mes: "JUN", semana: "qua", hora: "21:00", a: "panela-basket-bauru", b: "ec-noroeste-b", ginasio: "Ginásio Panela de Pressão", cidade: "Bauru, SP" },
  { rodada: 4, dia: "04", mes: "JUL", semana: "qua", hora: "19:00", a: "jau-estrela", b: "macatuba-united", ginasio: "Ginásio Antônio Marin", cidade: "Jaú, SP" },
  { rodada: 4, dia: "04", mes: "JUL", semana: "qua", hora: "21:00", a: "agudos-tigres", b: "lencois-atletico", ginasio: "Ginásio Municipal de Agudos", cidade: "Agudos, SP" },
  { rodada: 5, dia: "11", mes: "JUL", semana: "qua", hora: "19:00", a: "lencois-atletico", b: "panela-basket-bauru", ginasio: "Ginásio Municipal de Lençóis", cidade: "Lençóis Paulista, SP" },
  { rodada: 5, dia: "11", mes: "JUL", semana: "qua", hora: "21:00", a: "marilia-hoops", b: "ec-noroeste-b", ginasio: "Ginásio do Bom Pastor", cidade: "Marília, SP" }
];

window.NLBB_NOME = function (slug) {
  const t = (window.NLBB_TIMES || []).find(x => x.slug === slug);
  return t ? t.nome : slug;
};
window.NLBB_TIME = function (slug) {
  return (window.NLBB_TIMES || []).find(x => x.slug === slug);
};
