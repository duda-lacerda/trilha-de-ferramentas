/* Trilha de Ferramentas · funções comuns a todas as etapas:
   progresso, mapa de etapas, fórmulas (KaTeX) e gráficos em SVG. */
"use strict";

/* Bloco 1 · Ferramentas para limites. As chaves de progresso ficam iguais às antigas. */
const ETAPAS = [
  { num: "1.1", nome: "Reconhecer gráficos", pagina: "index.html", chave: "trilha-ferramentas:etapa-2" },
  { num: "1.2", nome: "O infinito mora perto do zero", pagina: "infinito.html", chave: "trilha-ferramentas:etapa-1" },
  { num: "1.3", nome: "Domínio e composição" },
  { num: "1.4", nome: "Fatorar e simplificar" },
  { num: "1.5", nome: "Análise de sinal" },
  { num: "1.6", nome: "Exponencial e logaritmo" },
  { num: "1.7", nome: "Trigonometria essencial" },
];
const CHAVE_REGISTROS = "trilha-ferramentas:registros";
/* Acesso livre: todas as etapas e passos ficam abertos, sem precisar concluir a anterior.
   Para voltar ao modo do aluno (com desbloqueio), troque para false. */
const ACESSO_LIVRE = true;
if (ACESSO_LIVRE) document.documentElement.classList.add("acesso-livre");
const NIVEIS = ["Pergunta-guia", "Pista", "Retomada"];

function $(id) { return document.getElementById(id); }
function carregar(chave, padrao) {
  try { return JSON.parse(localStorage.getItem(chave)) || padrao; } catch { return padrao; }
}
function guardar(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* sem armazenamento */ }
}
function sortear(lista) { return lista[Math.floor(Math.random() * lista.length)]; }
function embaralhar(lista) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function fmt(n) {
  if (!isFinite(n)) return n > 0 ? "+∞" : "−∞";
  const t = Math.abs(n).toLocaleString("pt-BR", { maximumFractionDigits: 6, useGrouping: false });
  return (n < 0 ? "−" : "") + t;
}
function preencher(texto, ctx) {
  return String(texto).replace(/\{(\w+)\}/g, (m, k) => (k in ctx ? ctx[k] : m));
}
function escapar(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* Texto com fórmulas entre $...$ → HTML (KaTeX). */
function tex(texto) {
  return String(texto).split("$").map((parte, i) => {
    if (i % 2 === 0) return escapar(parte);
    const m = parte.replace(/−/g, "-").replace(/(\d),(\d)/g, "$1{,}$2");
    if (!window.katex) return escapar(m);
    try { return window.katex.renderToString(m, { throwOnError: false }); } catch { return escapar(m); }
  }).join("");
}
function porTex(el, texto) { el.innerHTML = tex(texto); }
function renderizarTexEstatico(raiz = document) {
  for (const el of raiz.querySelectorAll("[data-tex]")) porTex(el, el.dataset.tex);
}

function etapaConcluida(i) { return !!(ETAPAS[i].chave && carregar(ETAPAS[i].chave, {}).concluida); }
function etapaLiberada(i) { return ACESSO_LIVRE || i === 0 || etapaConcluida(i - 1); }

function desenharMapa(atual) {
  const mapa = $("mapa");
  mapa.innerHTML = "";
  ETAPAS.forEach((etapa, i) => {
    const li = document.createElement("li");
    const feita = etapaConcluida(i);
    const aberta = etapaLiberada(i) && etapa.pagina;
    li.className = i === atual ? "atual" : feita ? "feita" : aberta ? "aberta" : "";
    const emBreve = !etapa.pagina;
    const rotulo = (feita ? "✓ " : aberta || i === atual || emBreve ? "" : "🔒 ") + etapa.num + " · " + etapa.nome + (emBreve ? " (em breve)" : "");
    if (aberta && i !== atual) {
      const a = document.createElement("a");
      a.href = etapa.pagina;
      a.textContent = rotulo;
      li.appendChild(a);
    } else {
      li.textContent = rotulo;
    }
    mapa.appendChild(li);
  });
  const feitas = ETAPAS.filter((_, i) => etapaConcluida(i)).length;
  $("nota-valor").textContent = Math.round((feitas / ETAPAS.length) * 100);
}

function registrar(questao, erro, resposta) {
  const regs = carregar(CHAVE_REGISTROS, []);
  regs.push({ questao, erro, resposta, quando: new Date().toISOString() });
  guardar(CHAVE_REGISTROS, regs.slice(-500));
}
function desenharPainel(nomes) {
  const regs = carregar(CHAVE_REGISTROS, []).filter((r) => r.erro !== "acerto");
  const cont = {};
  for (const r of regs) { const k = r.questao + "|" + r.erro; cont[k] = (cont[k] || 0) + 1; }
  const linhas = Object.entries(cont).sort((a, b) => b[1] - a[1]);
  $("painel").innerHTML = linhas.length
    ? linhas.map(([k, n]) => {
        const [q, e] = k.split("|");
        return `<tr><td>${escapar(q)}</td><td>${escapar(nomes[e] || e)}</td><td>${n}</td></tr>`;
      }).join("")
    : `<tr><td colspan="3">Nenhum erro registrado ainda.</td></tr>`;
}

/* ---------- gráficos em SVG ---------- */
const NS = "http://www.w3.org/2000/svg";
function svgEl(nome, attrs, texto) {
  const e = document.createElementNS(NS, nome);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (texto != null) e.textContent = texto;
  return e;
}
/* opts: { largura, altura, x:[min,max], y:[min,max], marcas: bool,
           curvas: [{ f, de, ate, cor, espessura, tracejado }],
           pontos: [{ x, y, aberto, cor }], setas: [{ x, y, dir: "cima"|"baixo"|"direita", cor }] } */
function plotar(svg, opts) {
  const W = opts.largura || 160, H = opts.altura || 120, m = 8;
  const [x0, x1] = opts.x, [y0, y1] = opts.y;
  const px = (x) => m + ((x - x0) / (x1 - x0)) * (W - 2 * m);
  const py = (y) => H - m - ((y - y0) / (y1 - y0)) * (H - 2 * m);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.innerHTML = "";
  const eixo = "#9aa0ab";
  svg.appendChild(svgEl("line", { x1: px(x0), y1: py(0), x2: px(x1), y2: py(0), stroke: eixo, "stroke-width": 1 }));
  svg.appendChild(svgEl("line", { x1: px(0), y1: py(y0), x2: px(0), y2: py(y1), stroke: eixo, "stroke-width": 1 }));
  if (opts.marcas) {
    for (let t = Math.ceil(x0); t <= x1; t++) if (t) svg.appendChild(svgEl("line", { x1: px(t), y1: py(0) - 2.5, x2: px(t), y2: py(0) + 2.5, stroke: eixo }));
    for (let t = Math.ceil(y0); t <= y1; t++) if (t) svg.appendChild(svgEl("line", { x1: px(0) - 2.5, y1: py(t), x2: px(0) + 2.5, y2: py(t), stroke: eixo }));
  }
  for (const c of opts.curvas || []) {
    let d = "", caneta = false;
    const n = 240;
    for (let i = 0; i <= n; i++) {
      const x = c.de + ((c.ate - c.de) * i) / n;
      const y = c.f(x);
      if (!isFinite(y) || y < y0 - 0.5 || y > y1 + 0.5) { caneta = false; continue; }
      d += (caneta ? "L" : "M") + px(x).toFixed(1) + "," + py(y).toFixed(1);
      caneta = true;
    }
    const attrs = { d, fill: "none", stroke: c.cor || "#2b5fab", "stroke-width": c.espessura || 2.2, "stroke-linecap": "round" };
    if (c.tracejado) attrs["stroke-dasharray"] = "4 3";
    svg.appendChild(svgEl("path", attrs));
  }
  for (const p of opts.pontos || []) {
    svg.appendChild(svgEl("circle", {
      cx: px(p.x), cy: py(p.y), r: 3.6, "stroke-width": 1.8, stroke: p.cor || "#2b5fab",
      fill: p.aberto ? "#ffffff" : p.cor || "#2b5fab",
    }));
  }
  for (const s of opts.setas || []) {
    const cx = px(s.x), cy = py(s.y), cor = s.cor || "#b5561d";
    const d = s.dir === "cima" ? `M${cx - 5},${cy + 4} L${cx},${cy - 5} L${cx + 5},${cy + 4}Z`
      : s.dir === "baixo" ? `M${cx - 5},${cy - 4} L${cx},${cy + 5} L${cx + 5},${cy - 4}Z`
      : `M${cx - 4},${cy - 5} L${cx + 5},${cy} L${cx - 4},${cy + 5}Z`;
    svg.appendChild(svgEl("path", { d, fill: cor }));
  }
  return { px, py };
}
