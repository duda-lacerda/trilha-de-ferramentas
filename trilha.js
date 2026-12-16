/* Trilha de Ferramentas de Cálculo I · Etapa 1
   O conteúdo (questões, erros catalogados e feedbacks) fica em questoes.json.
   Este arquivo só monta a página, compara respostas e guarda o progresso. */
"use strict";

const ETAPAS = [
  "O infinito mora perto do zero",
  "Análise de sinal",
  "Evidência e simplificação",
  "Frações parciais",
  "Banco de integrais",
];
const CHAVE_ESTADO = "trilha-ferramentas:etapa-1";
const CHAVE_REGISTROS = "trilha-ferramentas:registros";
const NIVEIS = ["Pergunta-guia", "Pista", "Retomada"];

let banco = null;
let estado = carregar(CHAVE_ESTADO, {
  aposta1: null, aposta2: null, visitados: [], exercicios: {}, concluida: false,
});

/* ---------- utilidades ---------- */
function carregar(chave, padrao) {
  try { return JSON.parse(localStorage.getItem(chave)) || padrao; } catch { return padrao; }
}
function salvar() { localStorage.setItem(CHAVE_ESTADO, JSON.stringify(estado)); }
function $(id) { return document.getElementById(id); }
function sortear(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
function fmt(n) {
  if (!isFinite(n)) return n > 0 ? "+∞" : "−∞";
  const t = Math.abs(n).toLocaleString("pt-BR", { maximumFractionDigits: 6, useGrouping: false });
  return (n < 0 ? "−" : "") + t;
}
function preencher(texto, ctx) {
  return texto.replace(/\{(\w+)\}/g, (m, k) => (k in ctx ? ctx[k] : m));
}
function semAcento(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, ""); }

/* ---------- leitura das respostas ---------- */
const ESPECIAIS = {
  "+inf": ["inf", "+inf", "infinito", "+infinito", "∞", "+∞", "maisinfinito", "infinity"],
  "-inf": ["-inf", "-infinito", "-∞", "menosinfinito", "-infinity"],
  "nao_existe": ["naoexiste", "nao_existe", "nexiste", "ne", "∄", "dne", "naotem", "naoha", "inexistente"],
};
const TEXTO_ESPECIAL = { "+inf": "+∞", "-inf": "−∞", "nao_existe": "não existe" };

function lerAluno(bruto) {
  let s = semAcento(String(bruto).toLowerCase()).replace(/\s+/g, "").replace(/−/g, "-");
  if (!s) return null;
  for (const [valor, formas] of Object.entries(ESPECIAIS)) {
    if (formas.includes(s)) return { tipo: "especial", v: valor };
  }
  if (/^[+-]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, ""); // 2.000 = dois mil
  s = s.replace(/,/g, ".").replace(/×/g, "*").replace(/\^/g, "**");
  if (!/^[0-9.+\-*/()]+$/.test(s)) return { tipo: "invalida" };
  try {
    const v = Function('"use strict";return (' + s + ")")();
    if (typeof v === "number" && isFinite(v)) return { tipo: "num", v };
  } catch { /* cai no inválido */ }
  return { tipo: "invalida" };
}

function esperado(spec, ctx) {
  if (spec && typeof spec === "object" && !Array.isArray(spec)) spec = spec[ctx.lado];
  const lista = Array.isArray(spec) ? spec : [spec];
  return lista.map((e) => {
    if (e in TEXTO_ESPECIAL) return { tipo: "especial", v: e };
    const v = Function("a", "k", '"use strict";return (' + e.replace(/\^/g, "**") + ")")(ctx.a, ctx.k);
    return { tipo: "num", v };
  });
}
function bate(aluno, alvo) {
  if (aluno.tipo !== alvo.tipo) return false;
  if (aluno.tipo === "especial") return aluno.v === alvo.v;
  return Math.abs(aluno.v - alvo.v) <= 1e-9 * Math.max(1, Math.abs(alvo.v));
}
function textoResposta(r) { return r.tipo === "especial" ? TEXTO_ESPECIAL[r.v] : fmt(r.v); }

/* ---------- mapa e nota ---------- */
function desenharMapa() {
  const mapa = $("mapa");
  mapa.innerHTML = "";
  ETAPAS.forEach((nome, i) => {
    const li = document.createElement("li");
    if (i === 0) li.className = estado.concluida ? "feita" : "atual";
    else if (i === 1 && estado.concluida) li.className = "aberta";
    const trancada = i > 0 && !(i === 1 && estado.concluida);
    li.textContent = (trancada ? "🔒 " : estado.concluida && i === 0 ? "✓ " : "") + (i + 1) + " · " + nome;
    mapa.appendChild(li);
  });
  $("nota-valor").textContent = Math.round(((estado.concluida ? 1 : 0) / ETAPAS.length) * 100);
}

/* ---------- passo 1: aposta ---------- */
const TEXTO_APOSTA1 = {
  zero: "que o resultado fica cada vez menor",
  grande: "que o resultado fica cada vez maior",
  um: "que o resultado chega perto de 1",
  erro: "que dá erro",
};
function configurarApostas() {
  $("aposta1").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b || estado.aposta1) return;
    estado.aposta1 = b.dataset.v;
    salvar();
    mostrarAposta1();
  });
  $("aposta2").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (!b || estado.aposta2) return;
    estado.aposta2 = b.dataset.v;
    salvar();
    mostrarAposta2();
  });
}
function marcar(grupo, valor) {
  for (const b of $(grupo).querySelectorAll("button")) {
    b.disabled = true;
    b.classList.toggle("escolhida", b.dataset.v === valor);
  }
}
function mostrarAposta1() {
  if (!estado.aposta1) return;
  marcar("aposta1", estado.aposta1);
  const r = $("aposta1-retorno");
  r.hidden = false;
  r.textContent = "Aposta registrada. Guarde esse palpite e vamos testar!";
  $("passo-experimento").classList.remove("bloqueado");
  avaliarExperimento();
}
function mostrarAposta2() {
  if (!estado.aposta2) return;
  marcar("aposta2", estado.aposta2);
  $("aposta2-retorno").hidden = false;
  $("aposta2-retorno").textContent = "Aposta registrada. Agora teste os valores negativos.";
  $("botoes-neg").hidden = false;
  $("slider").min = "-100";
  avaliarExperimento();
}

/* ---------- passo 2: experimento ---------- */
const G = { x0: 20, x1: 320, y0: 240, y1: 20, xmin: -2, xmax: 2, ymin: -10, ymax: 10 };
const px = (x) => G.x0 + ((x - G.xmin) / (G.xmax - G.xmin)) * (G.x1 - G.x0);
const py = (y) => G.y0 - ((y - G.ymin) / (G.ymax - G.ymin)) * (G.y0 - G.y1);
const SVG = "http://www.w3.org/2000/svg";
function el(nome, attrs, texto) {
  const e = document.createElementNS(SVG, nome);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (texto != null) e.textContent = texto;
  return e;
}
function desenharGraficoBase() {
  const g = $("grafico");
  g.innerHTML = "";
  g.appendChild(el("line", { x1: G.x0, y1: py(0), x2: G.x1, y2: py(0), stroke: "#9aa0ab" }));
  g.appendChild(el("line", { x1: px(0), y1: G.y1, x2: px(0), y2: G.y0, stroke: "#9aa0ab" }));
  for (const t of [-2, -1, 1, 2]) {
    g.appendChild(el("line", { x1: px(t), y1: py(0) - 3, x2: px(t), y2: py(0) + 3, stroke: "#9aa0ab" }));
    g.appendChild(el("text", { x: px(t), y: py(0) + 15, "text-anchor": "middle", "font-size": 10, fill: "#5d6372" }, fmt(t)));
  }
  for (const t of [-10, -5, 5, 10]) {
    g.appendChild(el("line", { x1: px(0) - 3, y1: py(t), x2: px(0) + 3, y2: py(t), stroke: "#9aa0ab" }));
    g.appendChild(el("text", { x: px(0) - 6, y: py(t) + 3, "text-anchor": "end", "font-size": 10, fill: "#5d6372" }, fmt(t)));
  }
  for (const sinal of [1, -1]) {
    let d = "";
    for (let i = 0; i <= 200; i++) {
      const x = sinal * (0.1 + (1.9 * i) / 200);
      d += (i ? "L" : "M") + px(x).toFixed(1) + "," + py(1 / x).toFixed(1);
    }
    g.appendChild(el("path", { d, fill: "none", stroke: "#2b5fab", "stroke-width": 2.5 }));
  }
  g.appendChild(el("text", { x: G.x1, y: py(0) - 6, "text-anchor": "end", "font-size": 11, fill: "#2b5fab" }, "y = 1/x"));
  g.appendChild(el("g", { id: "marcador" }));
}
function moverPonto(x) {
  const m = $("marcador");
  m.innerHTML = "";
  if (x === 0 || x == null) {
    $("leitura").textContent = "x = 0: não existe 1/0. Chegue perto, mas sem encostar!";
    return;
  }
  const y = 1 / x;
  const fora = Math.abs(y) > G.ymax;
  const yDes = fora ? Math.sign(y) * G.ymax : y;
  const cx = px(x), cy = py(yDes);
  m.appendChild(el("line", { x1: cx, y1: py(0), x2: cx, y2: cy, stroke: "#b5561d", "stroke-dasharray": "4 3" }));
  m.appendChild(el("circle", { cx, cy, r: 6, fill: "#b5561d" }));
  if (fora) {
    const dir = Math.sign(y);
    m.appendChild(el("path", { d: `M${cx - 7},${cy + dir * 4} L${cx},${cy - dir * 8} L${cx + 7},${cy + dir * 4}`, fill: "#b5561d" }));
    const lx = x > 0 ? cx + 10 : cx - 10;
    m.appendChild(el("text", { x: lx, y: cy + (dir > 0 ? 16 : -6), "font-size": 11, fill: "#b5561d", "text-anchor": x > 0 ? "start" : "end" }, "1/x = " + fmt(Number(y.toPrecision(4))) + " (fora da tela)"));
  }
  $("leitura").textContent = "x = " + fmt(x) + "  →  1/x = " + fmt(Number(y.toPrecision(4)));
}
function sliderParaX(t) {
  t = Number(t);
  if (t === 0) return 0;
  const x = Math.sign(t) * 2 * Math.pow(10, -3 * (1 - Math.abs(t) / 100));
  return Number(x.toPrecision(3));
}
function configurarExperimento() {
  desenharGraficoBase();
  moverPonto(2);
  const slider = $("slider");
  slider.min = estado.aposta2 ? "-100" : "1"; // valores negativos só depois da segunda aposta
  slider.addEventListener("input", (ev) => moverPonto(sliderParaX(ev.target.value)));
  slider.addEventListener("change", (ev) => visitar(sliderParaX(ev.target.value)));
  for (const grupo of ["botoes-pos", "botoes-neg"]) {
    $(grupo).addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      const x = Number(b.dataset.x);
      moverPonto(x);
      visitar(x);
    });
  }
  desenharTabela();
}
function visitar(x) {
  if (!x || Math.abs(x) > 1) { avaliarExperimento(); return; }
  if (!estado.visitados.includes(x)) estado.visitados.push(x);
  salvar();
  desenharTabela();
  avaliarExperimento();
}
function desenharTabela() {
  $("tabela").innerHTML = estado.visitados
    .map((x) => `<tr><td>${fmt(x)}</td><td>${fmt(Number((1 / x).toPrecision(4)))}</td></tr>`)
    .join("");
  for (const b of document.querySelectorAll(".botoes-x button")) {
    b.classList.toggle("visitado", estado.visitados.includes(Number(b.dataset.x)));
  }
}
function avaliarExperimento() {
  const pos = estado.visitados.filter((x) => x > 0 && x < 1).length;
  const neg = estado.visitados.filter((x) => x < 0 && x > -1).length;
  const r = $("exp-retorno");
  const meta = $("exp-meta");
  if (pos < 3) {
    meta.textContent = `Teste pelo menos 3 valores de x entre 0 e 1, cada vez mais perto de zero (com os botões ou soltando o controle). Você testou ${pos} de 3.`;
  } else if (!estado.aposta2) {
    meta.textContent = "Agora responda a nova aposta logo abaixo.";
  } else if (neg < 3) {
    meta.textContent = `Teste pelo menos 3 valores de x entre −1 e 0, cada vez mais perto de zero. Você testou ${neg} de 3.`;
  } else {
    meta.textContent = "Experimento completo! Role a página para o passo 3.";
  }
  if (pos >= 3) {
    r.hidden = false;
    r.textContent = estado.aposta1 === "grande"
      ? "Sua aposta se confirmou: 1/0,1 = 10, 1/0,01 = 100, 1/0,001 = 1000. Quanto mais perto de zero, maior o resultado, sem parar."
      : `Você apostou ${TEXTO_APOSTA1[estado.aposta1]}, mas a tabela mostra outra coisa: 1/0,001 = 1000. Tudo bem: errar a aposta e conferir é exatamente como uma hipótese se ajusta.`;
    $("aposta2-bloco").hidden = false;
  }
  if (estado.aposta2 && neg >= 3) {
    r.textContent += estado.aposta2 === "menos"
      ? " E do lado negativo você acertou de novo: −10, −100, −1000. O gráfico despenca."
      : " E do lado negativo a surpresa: 1/(−0,001) = −1000. O tamanho cresce, mas o sinal é negativo, e o gráfico despenca.";
    $("passo-nome").classList.remove("bloqueado");
    $("passo-exercicios").classList.remove("bloqueado");
  }
}

/* ---------- vídeo e trechos ---------- */
function configurarVideo() {
  const v = banco.etapa.video;
  const video = $("video");
  video.src = v.arquivo;
  video.addEventListener("loadedmetadata", () => { $("video-falta").hidden = true; });
  video.addEventListener("error", () => { video.hidden = true; });
  $("trechos").innerHTML = Object.entries(v.trechos)
    .map(([id, t]) => `<li><button data-trecho="${id}">${t.tempo} · ${t.rotulo}</button></li>`)
    .join("");
  $("trechos").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (b) irParaTrecho(b.dataset.trecho);
  });
}
function irParaTrecho(id) {
  const t = banco.etapa.video.trechos[id];
  if (!t) return;
  $("video-bloco").open = true;
  for (const b of $("trechos").querySelectorAll("button")) b.classList.toggle("destaque", b.dataset.trecho === id);
  const [m, s] = t.tempo.split(":").map(Number);
  const video = $("video");
  if (!video.hidden && video.readyState > 0) { video.currentTime = m * 60 + s; video.play(); }
  $("video-bloco").scrollIntoView({ behavior: "smooth", block: "center" });
}

/* ---------- passo 4: exercícios ---------- */
function montarQuestao(q, salvo) {
  let fonte = q;
  if (q.variantes) {
    const id = salvo && salvo.variante;
    fonte = q.variantes.find((v) => v.id === id) || sortear(q.variantes);
  }
  const params = {};
  if (salvo && salvo.params) Object.assign(params, salvo.params);
  else for (const [k, lista] of Object.entries(q.parametros || { a: [1, 2, 3] })) params[k] = sortear(lista);
  if (params.a === undefined) params.a = 1;
  const ctx = { ...params };
  for (const [k, expr] of Object.entries(q.derivados || {})) {
    ctx[k] = fmt(esperado(expr, ctx)[0].v);
  }
  if (params.lado) {
    ctx.lado_texto = q.textos.lado_texto[params.lado];
    ctx.lado_sinal = params.lado === "direita" ? "⁺" : "⁻";
    ctx.teste = params.lado === "direita" ? "0,1" : "(−0,1)";
  }
  const certas = esperado(fonte.resposta, ctx);
  ctx.resposta_texto = textoResposta(certas[0]);
  return {
    q, fonte, params, ctx, certas,
    variante: q.variantes ? fonte.id : null,
    enunciado: preencher(fonte.enunciado, ctx),
    notacao: q.notacao ? preencher(q.notacao, ctx) : null,
  };
}

const montadas = {};
function desenharExercicios() {
  const caixa = $("exercicios");
  caixa.innerHTML = "";
  banco.questoes.forEach((q, i) => {
    const salvo = estado.exercicios[q.id];
    const m = montarQuestao(q, salvo);
    montadas[q.id] = m;
    if (!salvo) {
      estado.exercicios[q.id] = { params: m.params, variante: m.variante, certo: false, tentativas: {} };
    }
    const div = document.createElement("div");
    div.className = "exercicio";
    div.id = "ex-" + q.id;
    div.innerHTML = `
      <h3>Exercício ${i + 1} <span class="habilidade">${q.habilidade}</span></h3>
      <p class="enunciado"></p>
      <div class="resposta-linha">
        <input type="text" inputmode="text" autocomplete="off" aria-label="Sua resposta para o exercício ${i + 1}" placeholder="Sua resposta">
      </div>
      <div class="rapidas">
        <button data-ins="+∞">+∞</button><button data-ins="−∞">−∞</button>
        <button data-ins="não existe">não existe</button><button data-ins="−">−</button><button data-ins="^">^</button>
      </div>
      <div class="acoes">
        <button class="principal" data-acao="verificar">Verificar</button>
        <button data-acao="novo">Gerar problema novo</button>
      </div>
      <div class="feedback" hidden></div>`;
    caixa.appendChild(div);
    preencherCartao(q.id);
    div.querySelector(".rapidas").addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      const inp = div.querySelector("input");
      const ins = b.dataset.ins;
      inp.value = ins.length > 1 ? ins : inp.value + ins;
      inp.focus();
    });
    div.querySelector(".acoes").addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      if (b.dataset.acao === "verificar") verificar(q.id);
      else novoProblema(q.id);
    });
    div.querySelector("input").addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") verificar(q.id);
    });
  });
  salvar();
  atualizarConclusao();
}
function preencherCartao(id) {
  const m = montadas[id];
  const div = $("ex-" + id);
  div.querySelector(".enunciado").textContent = m.enunciado + (m.notacao ? `   (${m.notacao})` : "");
  const st = estado.exercicios[id];
  div.classList.toggle("certo", !!st.certo);
  const fb = div.querySelector(".feedback");
  if (st.certo) {
    fb.hidden = false;
    fb.className = "feedback ok";
    fb.textContent = "Certo! Resposta: " + m.ctx.resposta_texto + ".";
  } else {
    fb.hidden = true;
  }
}
function novoProblema(id) {
  const q = banco.questoes.find((x) => x.id === id);
  const atual = JSON.stringify([estado.exercicios[id].params, estado.exercicios[id].variante]);
  let m;
  for (let i = 0; i < 12; i++) {
    m = montarQuestao(q, null);
    if (JSON.stringify([m.params, m.variante]) !== atual) break;
  }
  montadas[id] = m;
  const antigo = estado.exercicios[id];
  estado.exercicios[id] = { params: m.params, variante: m.variante, certo: antigo.certo, tentativas: {} };
  if (antigo.certo) estado.exercicios[id].certo = false; // um problema novo precisa ser resolvido de novo
  salvar();
  const div = $("ex-" + id);
  div.querySelector("input").value = "";
  preencherCartao(id);
  atualizarConclusao();
}
function registrar(id, erro, resposta) {
  const regs = carregar(CHAVE_REGISTROS, []);
  regs.push({ questao: id, erro, resposta, quando: new Date().toISOString() });
  localStorage.setItem(CHAVE_REGISTROS, JSON.stringify(regs.slice(-500)));
  desenharPainel();
}
function verificar(id) {
  const m = montadas[id];
  const st = estado.exercicios[id];
  const div = $("ex-" + id);
  const bruto = div.querySelector("input").value;
  const fb = div.querySelector(".feedback");
  fb.hidden = false;
  const aluno = lerAluno(bruto);
  if (!aluno) { fb.className = "feedback erro"; fb.textContent = "Digite uma resposta antes de verificar."; return; }
  if (aluno.tipo === "invalida") {
    fb.className = "feedback erro";
    fb.textContent = "Não entendi essa resposta. Use números (ex.: 100, −0,5, 10^3), +∞, −∞ ou “não existe”.";
    return;
  }
  if (m.certas.some((c) => bate(aluno, c))) {
    st.certo = true;
    salvar();
    preencherCartao(id);
    registrar(id, "acerto", bruto);
    atualizarConclusao();
    return;
  }
  st.certo = false;
  const erro = m.fonte.erros.find((e) => esperado(e.resposta, m.ctx).some((r) => bate(aluno, r)));
  fb.className = "feedback erro";
  if (!erro) {
    registrar(id, "nao-catalogado", bruto);
    fb.innerHTML = `<span class="nivel">Dica</span>Essa resposta não corresponde a nenhum erro do nosso catálogo. Volte à tabela do passo 2 e teste um valor parecido. Sua resposta foi registrada para a equipe analisar.`;
    salvar();
    return;
  }
  st.tentativas[erro.id] = (st.tentativas[erro.id] || 0) + 1;
  salvar();
  registrar(id, erro.id, bruto);
  const nivel = Math.min(st.tentativas[erro.id], 3) - 1;
  const trecho = preencher(erro.trecho, m.ctx);
  const tr = banco.etapa.video.trechos[trecho];
  fb.innerHTML = `<span class="nivel">${NIVEIS[nivel]}</span><span class="msg"></span>` +
    (tr ? `<div class="rever">Reveja no vídeo: <button data-trecho="${trecho}">${tr.tempo} · ${tr.rotulo}</button></div>` : "");
  fb.querySelector(".msg").textContent = preencher(erro.feedback[nivel], m.ctx);
  const rb = fb.querySelector(".rever button");
  if (rb) rb.addEventListener("click", () => irParaTrecho(rb.dataset.trecho));
}
function atualizarConclusao() {
  const todas = banco.questoes.every((q) => estado.exercicios[q.id] && estado.exercicios[q.id].certo);
  if (todas && !estado.concluida) { estado.concluida = true; salvar(); }
  $("conclusao").hidden = !estado.concluida;
  desenharMapa();
}

/* ---------- painel do professor ---------- */
function desenharPainel() {
  const regs = carregar(CHAVE_REGISTROS, []).filter((r) => r.erro !== "acerto");
  const nomes = {};
  if (banco) for (const q of banco.questoes) {
    for (const fonte of q.variantes || [q]) for (const e of fonte.erros) nomes[e.id] = e.nome;
  }
  nomes["nao-catalogado"] = "Não catalogado (analisar)";
  const cont = {};
  for (const r of regs) {
    const k = r.questao + "|" + r.erro;
    cont[k] = (cont[k] || 0) + 1;
  }
  const linhas = Object.entries(cont).sort((a, b) => b[1] - a[1]);
  $("painel").innerHTML = linhas.length
    ? linhas.map(([k, n]) => { const [q, e] = k.split("|"); return `<tr><td>${q}</td><td>${nomes[e] || e}</td><td>${n}</td></tr>`; }).join("")
    : `<tr><td colspan="3">Nenhum erro registrado ainda.</td></tr>`;
}

/* ---------- início ---------- */
async function iniciar() {
  desenharMapa();
  configurarApostas();
  configurarExperimento();
  mostrarAposta1();
  mostrarAposta2();
  $("zerar").addEventListener("click", () => {
    localStorage.removeItem(CHAVE_ESTADO);
    localStorage.removeItem(CHAVE_REGISTROS);
    location.reload();
  });
  try {
    const r = await fetch("questoes.json", { cache: "no-store" });
    banco = await r.json();
  } catch (e) {
    $("exercicios").innerHTML = "<p>Não foi possível carregar <code>questoes.json</code>. Abra a página pelo link publicado (GitHub Pages), e não direto do arquivo.</p>";
    return;
  }
  configurarVideo();
  desenharExercicios();
  desenharPainel();
}
iniciar();
