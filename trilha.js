/* Trilha de Ferramentas de Cálculo I · Etapa 1.2: O infinito mora perto do zero
   O conteúdo (questões, erros catalogados e feedbacks) fica em questoes.json.
   Este arquivo monta a página, compara respostas e guarda o progresso. */
"use strict";

const ETAPA = 1;
const CHAVE_ESTADO = ETAPAS[ETAPA].chave;
let banco = null;
const estado = carregar(CHAVE_ESTADO, { assistiu: false, visitados: [], exercicios: {}, concluida: false });
if (estado.aposta1) estado.assistiu = true; // progresso salvo pela versão anterior da página
function salvar() { guardar(CHAVE_ESTADO, estado); }

/* ---------- leitura das respostas ---------- */
const ESPECIAIS = {
  "+inf": ["inf", "+inf", "infinito", "+infinito", "∞", "+∞", "maisinfinito", "infinity"],
  "-inf": ["-inf", "-infinito", "-∞", "menosinfinito", "-infinity"],
  "nao_existe": ["naoexiste", "nao_existe", "nexiste", "ne", "∄", "dne", "naotem", "naoha", "inexistente"],
};
const TEXTO_ESPECIAL = { "+inf": "+∞", "-inf": "−∞", "nao_existe": "não existe" };

function semAcento(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, ""); }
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

/* ---------- passo 1: vídeo ---------- */
function configurarVideo() {
  const video = $("video");
  $("trechos").innerHTML = Object.entries(banco.etapa.video.trechos)
    .map(([id, t]) => `<li><button data-trecho="${escapar(id)}">${escapar(t.tempo)} · ${escapar(t.rotulo)}</button></li>`)
    .join("");
  $("trechos").addEventListener("click", (ev) => {
    const b = ev.target.closest("button");
    if (b) irParaTrecho(b.dataset.trecho, false);
  });
  video.addEventListener("ended", liberarExperimento);
  $("assisti").addEventListener("click", liberarExperimento);
}
function liberarExperimento() {
  estado.assistiu = true;
  salvar();
  $("passo-experimento").classList.remove("bloqueado");
  avaliarExperimento();
}
function irParaTrecho(id, rolar = true) {
  const t = banco.etapa.video.trechos[id];
  if (!t) return;
  for (const b of $("trechos").querySelectorAll("button")) b.classList.toggle("destaque", b.dataset.trecho === id);
  const [m, s] = t.tempo.split(":").map(Number);
  const video = $("video");
  try { video.currentTime = m * 60 + s; video.play().catch(() => {}); } catch { /* vídeo indisponível */ }
  if (rolar) $("passo-video").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- passo 2: experimento ---------- */
const G = { x0: 20, x1: 320, y0: 240, y1: 20, xmin: -2, xmax: 2, ymin: -10, ymax: 10 };
const px = (x) => G.x0 + ((x - G.xmin) / (G.xmax - G.xmin)) * (G.x1 - G.x0);
const py = (y) => G.y0 - ((y - G.ymin) / (G.ymax - G.ymin)) * (G.y0 - G.y1);
function desenharGraficoBase() {
  const g = $("grafico");
  g.innerHTML = "";
  g.appendChild(svgEl("line", { x1: G.x0, y1: py(0), x2: G.x1, y2: py(0), stroke: "#9aa0ab" }));
  g.appendChild(svgEl("line", { x1: px(0), y1: G.y1, x2: px(0), y2: G.y0, stroke: "#9aa0ab" }));
  for (const t of [-2, -1, 1, 2]) {
    g.appendChild(svgEl("line", { x1: px(t), y1: py(0) - 3, x2: px(t), y2: py(0) + 3, stroke: "#9aa0ab" }));
    g.appendChild(svgEl("text", { x: px(t), y: py(0) + 15, "text-anchor": "middle", "font-size": 10, fill: "#5d6372" }, fmt(t)));
  }
  for (const t of [-10, -5, 5, 10]) {
    g.appendChild(svgEl("line", { x1: px(0) - 3, y1: py(t), x2: px(0) + 3, y2: py(t), stroke: "#9aa0ab" }));
    g.appendChild(svgEl("text", { x: px(0) - 6, y: py(t) + 3, "text-anchor": "end", "font-size": 10, fill: "#5d6372" }, fmt(t)));
  }
  for (const sinal of [1, -1]) {
    let d = "";
    for (let i = 0; i <= 200; i++) {
      const x = sinal * (0.1 + (1.9 * i) / 200);
      d += (i ? "L" : "M") + px(x).toFixed(1) + "," + py(1 / x).toFixed(1);
    }
    g.appendChild(svgEl("path", { d, fill: "none", stroke: "#2b5fab", "stroke-width": 2.5 }));
  }
  g.appendChild(svgEl("text", { x: G.x1, y: py(0) - 6, "text-anchor": "end", "font-size": 11, fill: "#2b5fab" }, "y = 1/x"));
  g.appendChild(svgEl("g", { id: "marcador" }));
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
  m.appendChild(svgEl("line", { x1: cx, y1: py(0), x2: cx, y2: cy, stroke: "#b5561d", "stroke-dasharray": "4 3" }));
  m.appendChild(svgEl("circle", { cx, cy, r: 6, fill: "#b5561d" }));
  if (fora) {
    const dir = Math.sign(y);
    m.appendChild(svgEl("path", { d: `M${cx - 7},${cy + dir * 4} L${cx},${cy - dir * 8} L${cx + 7},${cy + dir * 4}`, fill: "#b5561d" }));
    m.appendChild(svgEl("text", {
      x: x > 0 ? cx + 10 : cx - 10, y: cy + (dir > 0 ? 16 : -6), "font-size": 11, fill: "#b5561d",
      "text-anchor": x > 0 ? "start" : "end",
    }, "1/x = " + fmt(Number(y.toPrecision(4))) + " (fora da tela)"));
  }
  $("leitura").textContent = "x = " + fmt(x) + "  →  1/x = " + fmt(Number(y.toPrecision(4)));
}
function sliderParaX(t) {
  t = Number(t);
  if (t === 0) return 0;
  return Number((Math.sign(t) * 2 * Math.pow(10, -3 * (1 - Math.abs(t) / 100))).toPrecision(3));
}
function configurarExperimento() {
  desenharGraficoBase();
  moverPonto(2);
  const slider = $("slider");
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
  if (x && Math.abs(x) <= 1 && !estado.visitados.includes(x)) estado.visitados.push(x);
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
  const meta = $("exp-meta");
  if (pos < 3 || neg < 3) {
    meta.textContent = `Teste pelo menos 3 valores de cada lado do zero, cada vez mais perto dele (entre 0 e 1: ${Math.min(pos, 3)} de 3; entre −1 e 0: ${Math.min(neg, 3)} de 3).`;
    return;
  }
  meta.textContent = "Experimento completo! Do lado direito os valores sobem sem parar; do lado esquerdo, descem sem parar. Role para o passo 3.";
  $("passo-nome").classList.remove("bloqueado");
  $("passo-exercicios").classList.remove("bloqueado");
}

/* ---------- passo 4: exercícios ---------- */
function miniGrafico(svg, tipo, a) {
  const ramo = (de, ate, cor, esp) => ({ f: (x) => a / x, de, ate, cor, espessura: esp });
  const cinza = "#b9bdc6", laranja = "#b5561d";
  const op = { largura: 150, altura: 120, x: [-4, 4], y: [-6, 6], curvas: [], setas: [] };
  const destDir = tipo === "direita" || tipo === "dois", destEsq = tipo === "esquerda" || tipo === "dois";
  op.curvas.push(ramo(0.05, 4, tipo === "x_grande" ? "#2b5fab" : destDir ? laranja : cinza, destDir ? 3 : 2));
  op.curvas.push(ramo(-4, -0.05, destEsq ? laranja : cinza, destEsq ? 3 : 2));
  if (destDir) op.setas.push({ x: a / 6, y: 6, dir: "cima" });
  if (destEsq) op.setas.push({ x: -a / 6, y: -6, dir: "baixo" });
  if (tipo === "x_grande") {
    op.curvas.push(ramo(1.5, 4, laranja, 3.4));
    op.setas.push({ x: 3.9, y: a / 3.9, dir: "direita" });
  }
  plotar(svg, op);
}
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
  for (const [k, expr] of Object.entries(q.derivados || {})) ctx[k] = fmt(esperado(expr, ctx)[0].v);
  if (params.lado) {
    ctx.lado_texto = q.textos.lado_texto[params.lado];
    ctx.lado_sinal = params.lado === "direita" ? "+" : "-";
    ctx.teste = params.lado === "direita" ? "0{,}1" : "-0{,}1";
  }
  const certas = esperado(fonte.resposta, ctx);
  ctx.resposta_texto = textoResposta(certas[0]);
  const notacao = fonte.notacao || q.notacao;
  const mini = fonte.mini_grafico || q.mini_grafico;
  return {
    q, fonte, params, ctx, certas,
    variante: q.variantes ? fonte.id : null,
    enunciado: preencher(fonte.enunciado, ctx),
    notacao: notacao ? preencher(notacao, ctx) : null,
    mini: mini ? preencher(mini, ctx) : null,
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
    if (!salvo) estado.exercicios[q.id] = { params: m.params, variante: m.variante, certo: false, tentativas: {} };
    const div = document.createElement("div");
    div.className = "exercicio";
    div.id = "ex-" + q.id;
    div.innerHTML = `
      <h3>Exercício ${i + 1} <span class="habilidade">${escapar(q.habilidade)}</span></h3>
      <div class="enunciado-linha">
        <div><p class="enunciado"></p><p class="notacao"></p></div>
        <svg class="mini" role="img" aria-label="Gráfico de apoio"></svg>
      </div>
      <div class="resposta-linha">
        <input type="text" autocomplete="off" aria-label="Sua resposta para o exercício ${i + 1}" placeholder="Sua resposta">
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
    div.querySelector("input").addEventListener("keydown", (ev) => { if (ev.key === "Enter") verificar(q.id); });
  });
  salvar();
  atualizarConclusao();
}
function preencherCartao(id) {
  const m = montadas[id];
  const div = $("ex-" + id);
  porTex(div.querySelector(".enunciado"), m.enunciado);
  const nt = div.querySelector(".notacao");
  if (m.notacao) porTex(nt, m.notacao); else nt.innerHTML = "";
  const svg = div.querySelector(".mini");
  svg.style.display = m.mini ? "" : "none";
  if (m.mini) miniGrafico(svg, m.mini, m.params.a);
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
  estado.exercicios[id] = { params: m.params, variante: m.variante, certo: false, tentativas: {} };
  salvar();
  $("ex-" + id).querySelector("input").value = "";
  preencherCartao(id);
  atualizarConclusao();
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
    registrar(id, "acerto", bruto);
    preencherCartao(id);
    atualizarConclusao();
    return;
  }
  st.certo = false;
  const erro = m.fonte.erros.find((e) => esperado(e.resposta, m.ctx).some((r) => bate(aluno, r)));
  fb.className = "feedback erro";
  if (!erro) {
    registrar(id, "nao-catalogado", bruto);
    salvar();
    fb.innerHTML = `<span class="nivel">Dica</span>Essa resposta não corresponde a nenhum erro do nosso catálogo. Volte à tabela do passo 2 e teste um valor parecido. Sua resposta foi registrada para a equipe analisar.`;
    desenharPainel(nomesDosErros());
    return;
  }
  st.tentativas[erro.id] = (st.tentativas[erro.id] || 0) + 1;
  salvar();
  registrar(id, erro.id, bruto);
  desenharPainel(nomesDosErros());
  const nivel = Math.min(st.tentativas[erro.id], 3) - 1;
  const trecho = preencher(erro.trecho, m.ctx);
  const tr = banco.etapa.video.trechos[trecho];
  fb.innerHTML = `<span class="nivel">${NIVEIS[nivel]}</span><span class="msg">${tex(preencher(erro.feedback[nivel], m.ctx))}</span>` +
    (tr ? `<div class="rever">Reveja no vídeo: <button data-trecho="${escapar(trecho)}">${escapar(tr.tempo)} · ${escapar(tr.rotulo)}</button></div>` : "");
  const rb = fb.querySelector(".rever button");
  if (rb) rb.addEventListener("click", () => irParaTrecho(rb.dataset.trecho));
}
function atualizarConclusao() {
  const todas = banco.questoes.every((q) => estado.exercicios[q.id] && estado.exercicios[q.id].certo);
  if (todas && !estado.concluida) { estado.concluida = true; salvar(); }
  $("conclusao").hidden = !estado.concluida;
  desenharMapa(ETAPA);
}
function nomesDosErros() {
  const nomes = { "nao-catalogado": "Não catalogado (analisar)" };
  if (banco) for (const q of banco.questoes) for (const f of q.variantes || [q]) for (const e of f.erros) nomes[e.erro || e.id] = e.nome;
  return nomes;
}

/* ---------- início ---------- */
async function iniciar() {
  renderizarTexEstatico();
  desenharMapa(ETAPA);
  configurarExperimento();
  $("zerar").addEventListener("click", () => {
    for (const e of ETAPAS) if (e.chave) localStorage.removeItem(e.chave);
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
  if (estado.assistiu) liberarExperimento();
  desenharExercicios();
  desenharPainel(nomesDosErros());
}
iniciar();
