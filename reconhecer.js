/* Trilha de Ferramentas de Cálculo I · Etapa 1.1: Reconhecer gráficos
   Textos e feedbacks ficam em reconhecer.json. Este arquivo sorteia as questões,
   desenha os gráficos das alternativas e escolhe o feedback de cada erro. */
"use strict";

const ETAPA = 0;
const CHAVE_ESTADO = ETAPAS[ETAPA].chave;
let banco = null;
const estado = carregar(CHAVE_ESTADO, { aposta: null, galeria: false, exercicios: {}, concluida: false });
function emPrevia() { return !ACESSO_LIVRE && !etapaLiberada(ETAPA); }
function salvar() { if (!emPrevia()) guardar(CHAVE_ESTADO, estado); } // a prévia do professor não grava progresso

const FUNCOES = {
  x: (x) => x,
  x2: (x) => x * x,
  x3: (x) => x * x * x,
  inv: (x) => 1 / x,
  raiz: (x) => (x >= 0 ? Math.sqrt(x) : NaN),
  abs: (x) => Math.abs(x),
  negx2: (x) => -x * x,
};
const NOME_SIMPLES = { x: "x", x2: "x²", x3: "x³", inv: "1/x", raiz: "√x", abs: "|x|", negx2: "−x²" };
const JANELA = { x: [-4, 4], y: [-4, 4], marcas: true };
const AZUL = "#2b5fab";

/* ---------- desenho ---------- */
function desenhoFuncao(chave) {
  const f = FUNCOES[chave];
  const d = { ...JANELA, curvas: [{ f, de: -4, ate: 4, cor: AZUL }], pontos: [] };
  if (chave === "raiz") d.pontos.push({ x: 0, y: 0 });
  return d;
}
function desenhar(svg, desenho, tamanho = { largura: 160, altura: 160 }) {
  plotar(svg, { ...desenho, ...tamanho });
}

/* ---------- passo 1 e 2 ---------- */
function configurarAposta() {
  $("aposta").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b || estado.aposta) return;
    estado.aposta = b.dataset.v;
    salvar();
    mostrarAposta();
  });
}
function mostrarAposta() {
  if (!estado.aposta) return;
  for (const b of $("aposta").querySelectorAll("button")) {
    b.disabled = true;
    b.classList.toggle("escolhida", b.dataset.v === estado.aposta);
  }
  const r = $("aposta-retorno");
  r.hidden = false;
  porTex(r, estado.aposta === "x2"
    ? "Boa aposta! Vamos conferir na galeria: $x^2$ nunca fica abaixo do eixo, porque um número vezes ele mesmo nunca é negativo."
    : "Aposta registrada. Vamos conferir na galeria: procure qual gráfico fica todo acima do eixo $x$.");
  $("passo-galeria").classList.remove("bloqueado");
}
function desenharGaleria() {
  const g = $("galeria");
  g.innerHTML = "";
  for (const [chave, info] of Object.entries(banco.funcoes)) {
    const fig = document.createElement("figure");
    fig.innerHTML = `<svg role="img" aria-label="Gráfico de ${escapar(NOME_SIMPLES[chave])}"></svg><figcaption><b>${tex("$f(x) = " + info.tex + "$")}</b><br>${tex(info.descricao)}</figcaption>`;
    g.appendChild(fig);
    desenhar(fig.querySelector("svg"), desenhoFuncao(chave), { largura: 140, altura: 120 });
  }
  $("ir-exercicios").addEventListener("click", () => {
    estado.galeria = true;
    salvar();
    $("passo-exercicios").classList.remove("bloqueado");
    $("passo-exercicios").scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

/* ---------- geradores de questões ---------- */
const BASICAS = ["x", "x2", "x3", "inv", "raiz", "abs"];
const PARA_FORMULA = ["x2", "x3", "abs", "raiz", "inv", "negx2"];
const CONFUSAVEIS = { x2: ["abs", "negx2"], x3: ["x", "inv"], abs: ["x2"], raiz: ["x2"], inv: ["x3"], negx2: ["x2"], x: ["x3"] };

function escolherOpcoes(certa, pool) {
  const outras = pool.filter((k) => k !== certa);
  const prefer = (CONFUSAVEIS[certa] || []).filter((k) => outras.includes(k));
  const escolhidas = [sortear(prefer.length ? prefer : outras)];
  for (const k of embaralhar(outras)) if (escolhidas.length < 3 && !escolhidas.includes(k)) escolhidas.push(k);
  return embaralhar([certa, ...escolhidas]);
}
function termo(n) { return n > 0 ? `+${n}` : `${n}`; }
function formaParabola(h, k) { return `(x${termo(-h)})^2${termo(k)}`; }
const PECAS = [
  { tex: "x", f: (x) => x }, { tex: "x^2", f: (x) => x * x }, { tex: "2", f: () => 2 },
  { tex: "-1", f: () => -1 }, { tex: "3-x", f: (x) => 3 - x }, { tex: "x+1", f: (x) => x + 1 }, { tex: "-x", f: (x) => -x },
];

const GERADORES = {
  /* 1 · reconhecer o gráfico de uma função básica */
  basica: {
    habilidade: "Funções básicas",
    novo() { const certa = sortear(BASICAS); return { certa, opcoes: escolherOpcoes(certa, BASICAS) }; },
    montar(p) {
      return {
        enunciado: `Qual gráfico representa $f(x) = ${banco.funcoes[p.certa].tex}$?`,
        tipo: "grafico",
        opcoes: p.opcoes.map((k) => ({ id: k, certa: k === p.certa, desenho: desenhoFuncao(k) })),
        erro: (id) => erroDeFuncao(p.certa, id, "grafico"),
      };
    },
  },
  /* 2 · parábola deslocada */
  deslocamento: {
    habilidade: "Deslocar a parábola",
    novo() {
      const h = sortear([-2, -1, 1, 2]), k = sortear([-2, -1, 1, 2]);
      return { h, k, ordem: embaralhar(["certa", "deslocou-lado-errado", "deslocou-vertical-errado", "trocou-os-dois"]) };
    },
    montar(p) {
      const par = (h, k) => ({ ...JANELA, curvas: [{ f: (x) => (x - h) ** 2 + k, de: -4, ate: 4, cor: AZUL }], pontos: [{ x: h, y: k }] });
      const versao = {
        "certa": par(p.h, p.k), "deslocou-lado-errado": par(-p.h, p.k),
        "deslocou-vertical-errado": par(p.h, -p.k), "trocou-os-dois": par(-p.h, -p.k),
      };
      const forma = formaParabola(p.h, p.k);
      const ctx = { forma, h: p.h, k: p.k, menos_h: -p.h };
      return {
        enunciado: `Qual gráfico representa $f(x) = ${forma}$?`,
        tipo: "grafico",
        opcoes: p.ordem.map((id) => ({ id, certa: id === "certa", desenho: versao[id] })),
        erro: (id) => ({ id, ...banco.erros[id], ctx }),
      };
    },
  },
  /* 3 · do gráfico para a fórmula */
  formula: {
    habilidade: "Do gráfico para a fórmula",
    novo() { const certa = sortear(PARA_FORMULA); return { certa, opcoes: escolherOpcoes(certa, PARA_FORMULA) }; },
    montar(p) {
      return {
        enunciado: "Qual fórmula corresponde a este gráfico?",
        tipo: "formula",
        grafico: desenhoFuncao(p.certa),
        opcoes: p.opcoes.map((k) => ({ id: k, certa: k === p.certa, tex: `$f(x) = ${banco.funcoes[k].tex}$` })),
        erro: (id) => erroDeFuncao(p.certa, id, "formula"),
      };
    },
  },
  /* 4 · função definida por partes */
  partes: {
    habilidade: "Funções definidas por partes",
    novo() {
      const c = sortear([0, 1]);
      let g1, g2;
      do { g1 = Math.floor(Math.random() * PECAS.length); g2 = Math.floor(Math.random() * PECAS.length); }
      while (g1 === g2 || Math.abs(PECAS[g1].f(c) - PECAS[g2].f(c)) < 1);
      return { c, g1, g2, esqFechada: Math.random() < 0.5,
        ordem: embaralhar(["certa", "bolinhas-trocadas", "pedacos-trocados", "duas-fechadas"]) };
    },
    montar(p) {
      const A = PECAS[p.g1], B = PECAS[p.g2], c = p.c;
      const desenho = (esq, dir, esqFechada, dirFechada) => ({
        ...JANELA,
        curvas: [{ f: esq.f, de: -4, ate: c, cor: AZUL }, { f: dir.f, de: c, ate: 4, cor: AZUL }],
        pontos: [{ x: c, y: esq.f(c), aberto: !esqFechada }, { x: c, y: dir.f(c), aberto: !dirFechada }],
      });
      const ef = p.esqFechada;
      const versao = {
        "certa": desenho(A, B, ef, !ef),
        "bolinhas-trocadas": desenho(A, B, !ef, ef),
        "pedacos-trocados": desenho(B, A, ef, !ef),
        "duas-fechadas": desenho(A, B, true, true),
      };
      const s1 = ef ? "\\le" : "<", s2 = ef ? ">" : "\\ge";
      const incluida = ef ? A : B;
      const ctx = { c, valor: fmt(incluida.f(c)), teste: c - 1, g1: A.tex, g2: B.tex };
      return {
        enunciado: `Qual gráfico representa $f(x) = \\begin{cases} ${A.tex} & \\text{se } x ${s1} ${c} \\\\ ${B.tex} & \\text{se } x ${s2} ${c} \\end{cases}$?`,
        tipo: "grafico",
        opcoes: p.ordem.map((id) => ({ id, certa: id === "certa", desenho: versao[id] })),
        erro: (id) => ({ id, ...banco.erros[id], ctx }),
      };
    },
  },
};
const ORDEM = ["basica", "deslocamento", "formula", "partes"];

function erroDeFuncao(certa, escolhida, tipo) {
  const info = banco.funcoes[certa], esc = banco.funcoes[escolhida];
  const prefixo = tipo === "grafico"
    ? `O gráfico que você escolheu é o de $${esc.tex}$: ${esc.descricao}. `
    : `O gráfico de $${esc.tex}$ é ${esc.descricao}. `;
  return {
    id: `confundiu-${certa}-com-${escolhida}`,
    nome: `Confundiu ${NOME_SIMPLES[certa]} com ${NOME_SIMPLES[escolhida]}`,
    feedback: info.feedback.map((f, i) => (i === 0 ? prefixo + f : f)),
    ctx: {},
  };
}

/* ---------- exercícios ---------- */
const montadas = {};
function idQuestao(i) { return "e2-q" + (i + 1); }
function desenharExercicios() {
  const caixa = $("exercicios");
  caixa.innerHTML = "";
  ORDEM.forEach((tipo, i) => {
    const id = idQuestao(i);
    if (!estado.exercicios[id]) estado.exercicios[id] = { params: GERADORES[tipo].novo(), certo: false, tentativas: {} };
    const div = document.createElement("div");
    div.className = "exercicio";
    div.id = "ex-" + id;
    div.innerHTML = `
      <h3>Exercício ${i + 1} <span class="habilidade">${escapar(GERADORES[tipo].habilidade)}</span></h3>
      <p class="enunciado"></p>
      <svg class="grafico-grande" role="img" aria-label="Gráfico da questão"></svg>
      <div class="opcoes-area"></div>
      <div class="acoes">
        <button class="principal" data-acao="verificar">Verificar</button>
        <button data-acao="novo">Gerar problema novo</button>
      </div>
      <div class="feedback" hidden></div>`;
    caixa.appendChild(div);
    div.querySelector(".acoes").addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      if (b.dataset.acao === "verificar") verificar(id);
      else novoProblema(id, tipo);
    });
    montarCartao(id, tipo);
  });
  salvar();
  atualizarConclusao();
}
function montarCartao(id, tipo) {
  const st = estado.exercicios[id];
  const m = GERADORES[tipo].montar(st.params);
  montadas[id] = { ...m, escolhida: null };
  const div = $("ex-" + id);
  porTex(div.querySelector(".enunciado"), m.enunciado);
  const grande = div.querySelector(".grafico-grande");
  grande.style.display = m.grafico ? "" : "none";
  if (m.grafico) desenhar(grande, m.grafico, { largura: 220, altura: 180 });
  const area = div.querySelector(".opcoes-area");
  area.className = "opcoes-area " + (m.tipo === "grafico" ? "opcoes-graficos" : "opcoes-formulas");
  area.innerHTML = "";
  m.opcoes.forEach((op, j) => {
    const b = document.createElement("button");
    b.className = "opcao-grafico";
    b.dataset.id = op.id;
    const letra = "ABCD"[j];
    if (m.tipo === "grafico") {
      b.innerHTML = `<span class="letra">${letra}</span><svg role="img" aria-label="Alternativa ${letra}"></svg>`;
      desenhar(b.querySelector("svg"), op.desenho);
    } else {
      b.innerHTML = `<span class="letra">${letra}</span> ${tex(op.tex)}`;
    }
    if (st.certo && op.certa) b.classList.add("certa");
    b.addEventListener("click", () => {
      montadas[id].escolhida = op.id;
      for (const o of area.children) o.classList.toggle("escolhida", o === b);
    });
    area.appendChild(b);
  });
  div.classList.toggle("certo", !!st.certo);
  const fb = div.querySelector(".feedback");
  fb.hidden = !st.certo;
  if (st.certo) { fb.className = "feedback ok"; fb.textContent = "Certo!"; }
}
function novoProblema(id, tipo) {
  const antigo = JSON.stringify(estado.exercicios[id].params);
  let p;
  for (let i = 0; i < 12; i++) { p = GERADORES[tipo].novo(); if (JSON.stringify(p) !== antigo) break; }
  estado.exercicios[id] = { params: p, certo: false, tentativas: {} };
  salvar();
  montarCartao(id, tipo);
  atualizarConclusao();
}
function verificar(id) {
  const m = montadas[id];
  const st = estado.exercicios[id];
  const div = $("ex-" + id);
  const fb = div.querySelector(".feedback");
  fb.hidden = false;
  if (!m.escolhida) { fb.className = "feedback erro"; fb.textContent = "Escolha uma alternativa antes de verificar."; return; }
  const op = m.opcoes.find((o) => o.id === m.escolhida);
  if (op.certa) {
    st.certo = true;
    salvar();
    if (!emPrevia()) registrar(id, "acerto", op.id);
    montarCartao(id, ORDEM[Number(id.slice(-1)) - 1]);
    atualizarConclusao();
    return;
  }
  const erro = m.erro(op.id);
  st.certo = false;
  st.tentativas[erro.id] = (st.tentativas[erro.id] || 0) + 1;
  salvar();
  if (!emPrevia()) registrar(id, erro.id, op.id);
  nomesConhecidos[erro.id] = erro.nome;
  desenharPainel(nomesConhecidos);
  const nivel = Math.min(st.tentativas[erro.id], 3) - 1;
  fb.className = "feedback erro";
  fb.innerHTML = `<span class="nivel">${NIVEIS[nivel]}</span>${tex(preencher(erro.feedback[nivel], erro.ctx))}`;
}
function atualizarConclusao() {
  const todas = ORDEM.every((_, i) => estado.exercicios[idQuestao(i)] && estado.exercicios[idQuestao(i)].certo);
  if (todas && !estado.concluida) { estado.concluida = true; salvar(); }
  if (emPrevia() && todas) $("conclusao").querySelector("p").textContent = "Você concluiu a prévia. Na prévia do professor, o progresso não é salvo.";
  $("conclusao").hidden = !estado.concluida;
  desenharMapa(ETAPA);
}
const nomesConhecidos = {};
function carregarNomes() {
  for (const [id, e] of Object.entries(banco.erros)) nomesConhecidos[id] = e.nome;
  for (const a of Object.keys(FUNCOES)) for (const b of Object.keys(FUNCOES)) {
    nomesConhecidos[`confundiu-${a}-com-${b}`] = `Confundiu ${NOME_SIMPLES[a]} com ${NOME_SIMPLES[b]}`;
  }
}

/* ---------- início ---------- */
async function iniciar() {
  renderizarTexEstatico();
  desenharMapa(ETAPA);
  if (!etapaLiberada(ETAPA) && sessionStorage.getItem("previa") !== "1") {
    $("trava").hidden = false;
    $("conteudo").hidden = true;
    $("ver-mesmo-assim").addEventListener("click", () => {
      sessionStorage.setItem("previa", "1");
      location.reload();
    });
    return;
  }
  try {
    const r = await fetch("reconhecer.json", { cache: "no-store" });
    banco = await r.json();
  } catch {
    $("exercicios").innerHTML = "<p>Não foi possível carregar <code>reconhecer.json</code>. Abra a página pelo link publicado.</p>";
    return;
  }
  carregarNomes();
  configurarAposta();
  mostrarAposta();
  desenharGaleria();
  if (estado.galeria) $("passo-exercicios").classList.remove("bloqueado");
  desenharExercicios();
  desenharPainel(nomesConhecidos);
}
iniciar();
