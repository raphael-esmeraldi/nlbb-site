// Pequenas ajudas. Tudo funciona sem este arquivo.
for (const b of document.querySelectorAll("[data-imprimir]")) {
  b.hidden = false;
  b.addEventListener("click", () => print());
}

// Prova: guarda as respostas no aparelho, para não perder se a página fechar.
const prova = document.querySelector("form[data-rascunho]");
if (prova) {
  const chave = "prova:" + prova.dataset.rascunho;
  const contador = prova.querySelector("[data-contador]");
  const total = prova.querySelectorAll("fieldset").length;
  const ler = () => Object.fromEntries(new FormData(prova));
  const contar = () => {
    contador.hidden = false;
    contador.textContent = Object.keys(ler()).length + " de " + total + " respondidas";
  };
  try {
    const salvo = JSON.parse(localStorage.getItem(chave) || "{}");
    for (const [nome, valor] of Object.entries(salvo)) {
      const r = [...prova.elements].find((e) => e.name === nome && e.value === valor);
      if (r) r.checked = true;
    }
  } catch {}
  contar();
  prova.addEventListener("change", () => {
    contar();
    try { localStorage.setItem(chave, JSON.stringify(ler())); } catch {}
  });
  prova.addEventListener("submit", () => prova.querySelector("button").setAttribute("aria-busy", "true"));
}
