"""Gera legendas (video/etapa-1.vtt), o roteiro de narração (docs/roteiro-narracao.md)
e atualiza os tempos dos trechos em questoes.json, a partir de manim/narracao.json.

Uso, na pasta do repositório:  python3 manim/gerar_legendas.py
"""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
dados = json.loads((RAIZ / "manim" / "narracao.json").read_text(encoding="utf-8"))


def vtt(t):
    m, s = divmod(t, 60)
    return f"00:{int(m):02d}:{s:06.3f}"


def mmss(t):
    m, s = divmod(int(round(t)), 60)
    return f"{m}:{s:02d}"


linhas = ["WEBVTT", ""]
for i, f in enumerate(dados["falas"], 1):
    linhas += [str(i), f"{vtt(f['inicio'])} --> {vtt(f['inicio'] + f['duracao'])}", f["texto"], ""]
(RAIZ / "video").mkdir(exist_ok=True)
(RAIZ / "video" / "etapa-1.vtt").write_text("\n".join(linhas), encoding="utf-8")

NOMES = {"aposta": "Abertura e pergunta", "lado_direita": "Chegando pela direita",
         "lado_esquerda": "Chegando pela esquerda", "dois_lados": "Os dois lados", "x_grande": "x muito grande"}
inicio_trechos = sorted(dados["trechos"].items(), key=lambda kv: kv[1])
md = ["# Roteiro de narração · Etapa 1: O infinito mora perto do zero", "",
      f"Duração do vídeo: {mmss(dados['total'])}. Cada fala tem o tempo em que começa e quanto dura na animação.",
      "Para gravar o voice-over, leia uma fala por vez no ritmo indicado. Se preferir outro ritmo,",
      "ajuste os tempos em `manim/etapa1_infinito.py`, renderize de novo e rode este script.", ""]
for nome, t0 in inicio_trechos:
    md += [f"## {mmss(t0)} · {NOMES.get(nome, nome)}", "", "| Início | Duração | Fala |", "|---|---|---|"]
    prox = [t for _, t in inicio_trechos if t > t0]
    fim = prox[0] if prox else dados["total"] + 1
    for f in dados["falas"]:
        if t0 <= f["inicio"] < fim:
            md.append(f"| {mmss(f['inicio'])} | {f['duracao']:.0f} s | {f['texto']} |")
    md.append("")
(RAIZ / "docs" / "roteiro-narracao.md").write_text("\n".join(md), encoding="utf-8")

q = json.loads((RAIZ / "questoes.json").read_text(encoding="utf-8"))
for nome, t in dados["trechos"].items():
    if nome in q["etapa"]["video"]["trechos"]:
        q["etapa"]["video"]["trechos"][nome]["tempo"] = mmss(t)
q["etapa"]["video"]["legendas"] = "video/etapa-1.vtt"
(RAIZ / "questoes.json").write_text(json.dumps(q, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("Legendas, roteiro e tempos atualizados.")
