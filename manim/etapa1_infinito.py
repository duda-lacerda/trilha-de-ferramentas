"""Etapa 1 · O infinito mora perto do zero (Manim Community + manim-voiceover).

Renderizar (na pasta do repositório):
    manim -qm manim/etapa1_infinito.py InfinitoPertoDoZero     # 720p, rápido
    manim -qh manim/etapa1_infinito.py InfinitoPertoDoZero     # 1080p

Precisa de: pip install "manim-voiceover[gtts]"  (o GTTS usa a internet para gerar a voz)

Cada fala é um bloco `with self.voiceover(...)`: as animações indentadas embaixo
acontecem enquanto a fala toca. Ao renderizar, a cena também grava ao lado deste arquivo
narracao.json (falas com início e duração). Depois rode `python3 manim/gerar_legendas.py`
para atualizar as legendas (video/etapa-1.vtt), o roteiro e os tempos dos trechos em questoes.json.
"""
import json
from pathlib import Path

import numpy as np
from manim import *
from manim_voiceover import VoiceoverScene
from manim_voiceover.services.gtts import GTTSService

AZUL = "#5B8DEF"
LARANJA = "#F28C38"
VERDE = "#4CC38A"
CINZA = "#9AA0AB"


def br(v, casas=4):
    """Formata um número no padrão brasileiro, com até `casas` algarismos significativos."""
    if v == 0:
        return "0"
    s = f"{v:.{casas}g}"
    if "e" in s:
        s = f"{v:.0f}"
    if "." in s:
        s = s.rstrip("0").rstrip(".")
    return s.replace("-", "−").replace(".", ",")


class InfinitoPertoDoZero(VoiceoverScene):
    def setup(self):
        super().setup()
        self.falas = []
        self.trechos = {}

    # ---------- utilidades de narração ----------
    def marcar(self, nome):
        self.trechos[nome] = round(self.renderer.time, 1)

    def falar(self, texto, pausa_extra=0):
        """Fala o texto com a animação parada (como self.wait(tracker.duration))."""
        inicio = self.renderer.time
        with self.voiceover(texto) as tracker:
            self.wait(tracker.duration)
        if pausa_extra:
            self.wait(pausa_extra)  # tempo para o aluno pensar (ex.: pausar e fazer o palpite)
        self.falas.append({"inicio": round(inicio, 2), "duracao": round(tracker.duration, 2), "texto": texto})

    def falar_durante(self, texto, *animacoes, run_time=None):
        """Fala o texto enquanto as animações rodam; se a fala for mais longa, a cena espera ela acabar."""
        inicio = self.renderer.time
        with self.voiceover(texto) as tracker:
            self.play(*animacoes, run_time=run_time or max(1.0, tracker.duration))
        self.falas.append({"inicio": round(inicio, 2), "duracao": round(tracker.duration, 2), "texto": texto})

    def tear_down(self):
        destino = Path(__file__).with_name("narracao.json")
        destino.write_text(
            json.dumps({"trechos": self.trechos, "falas": self.falas, "total": round(self.renderer.time, 1)},
                       ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        super().tear_down()

    # ---------- cena ----------
    def construct(self):
        self.set_speech_service(GTTSService(lang="pt", speed=1.5))
        self.marcar("aposta")
        titulo = MathTex(r"f(x) = \frac{1}{x}", font_size=96)
        self.play(Write(titulo))
        self.falar("Vamos analisar a função f de x igual a um sobre x. Ela pega um número x e devolve 1 dividido por esse número.")
        pergunta = Text("O que acontece com 1/x quando x\nfica cada vez mais perto de zero?", font_size=34, line_spacing=1.2)
        pergunta.next_to(titulo, DOWN, buff=0.8)
        self.play(FadeIn(pergunta, shift=UP * 0.3))
        self.falar("O que acontece com um sobre x quando x fica cada vez mais perto de zero? Pause o vídeo e faça o seu palpite.", pausa_extra=3)
        self.play(FadeOut(pergunta), titulo.animate.scale(0.55).to_corner(UL, buff=0.4))

        # eixos e gráfico
        eixos = Axes(
            x_range=[-4, 4, 1], y_range=[-10, 10, 5], x_length=6.4, y_length=6.0,
            axis_config={"color": CINZA, "include_numbers": True, "font_size": 24},
            tips=False,
        ).to_edge(LEFT, buff=0.5).shift(DOWN * 0.35)
        ramo_dir = eixos.plot(lambda x: 1 / x, x_range=[0.1, 4], color=AZUL, stroke_width=4)
        ramo_esq = eixos.plot(lambda x: 1 / x, x_range=[-4, -0.1], color=AZUL, stroke_width=4)
        self.play(Create(eixos), run_time=1.5)

        # contador e tabela à direita
        e = ValueTracker(0.0)   # x = sinal * 10^e
        sinal = ValueTracker(1.0)

        def x_atual():
            return sinal.get_value() * 10 ** e.get_value()

        def contador():
            x = x_atual()
            linhas = VGroup(
                Text(f"x = {br(x)}", font_size=34, color=LARANJA),
                Text(f"1/x = {br(1 / x)}", font_size=34),
            ).arrange(DOWN, aligned_edge=LEFT, buff=0.25)
            caixa = SurroundingRectangle(linhas, color=CINZA, buff=0.25, corner_radius=0.15)
            return VGroup(caixa, linhas).to_corner(UR, buff=0.5)

        def bolinha():
            x = x_atual()
            xv = max(min(x, 4), -4)
            y = 1 / x
            yv = max(min(y, 10), -10)
            p = eixos.c2p(xv, yv)
            grupo = VGroup(
                DashedLine(eixos.c2p(xv, 0), p, color=LARANJA, stroke_width=2),
                Dot(p, radius=0.11, color=LARANJA),
            )
            if abs(y) > 10:
                grupo.add(Triangle(color=LARANJA, fill_opacity=1).scale(0.13)
                          .rotate(0 if y > 0 else PI).next_to(p, UP if y > 0 else DOWN, buff=0.08))
            if abs(x) > 4:
                grupo.add(Triangle(color=LARANJA, fill_opacity=1).scale(0.13)
                          .rotate(-PI / 2).next_to(p, RIGHT, buff=0.08))
            return grupo

        cont = always_redraw(contador)
        ponto = always_redraw(bolinha)

        tabela_cab = VGroup(Text("x", font_size=28, color=CINZA), Text("1/x", font_size=28, color=CINZA))
        tabela = VGroup(*tabela_cab)

        def arrumar_tabela():
            tabela.arrange_in_grid(cols=2, col_widths=[2.2, 2.2], buff=(0.2, 0.18), col_alignments="rr")
            tabela.next_to(cont, DOWN, buff=0.45).align_to(cont, RIGHT)

        def linha_tabela(x):
            return VGroup(Text(br(x), font_size=28), Text(br(1 / x), font_size=28, color=LARANJA))

        arrumar_tabela()

        # ---------- lado direito ----------
        self.marcar("lado_direita")
        self.play(Create(ramo_dir), FadeIn(cont), FadeIn(ponto), FadeIn(tabela_cab))
        self.falar("Começando em x igual a 1: um dividido por um dá 1.")
        for alvo in [-1, -2, -3]:
            self.falar_durante(
                {-1: "Agora x igual a zero vírgula um. Um dividido por zero vírgula um dá 10.",
                 -2: "Em zero vírgula zero um, o resultado é 100.",
                 -3: "Em zero vírgula zero zero um, já são 1000!"}[alvo],
                e.animate.set_value(alvo), run_time=3,
            )
            novas = linha_tabela(10 ** alvo)
            tabela.add(*novas)
            arrumar_tabela()
            self.play(FadeIn(novas, shift=LEFT * 0.2), run_time=0.6)
            self.wait(0.8)
        self.falar("Quanto mais perto de zero, maior o resultado. Ele estoura! Repare que a bolinha até sai da tela.")
        self.falar("E não existe um teto: sempre dá para escolher um x ainda mais perto de zero e passar de qualquer valor que você imaginar.")
        self.falar("É isso que chamamos de infinito. O símbolo de infinito não é um número: é um jeito curto de dizer que um sobre x cresce sem parar.")

        # ---------- lado esquerdo ----------
        self.marcar("lado_esquerda")
        self.play(FadeOut(tabela))
        tabela = VGroup(*tabela_cab.copy())
        arrumar_tabela()
        self.add(tabela)
        # no alto, entre o eixo y e a caixa do contador
        borda_esq = eixos.c2p(0, 0)[0] + 0.4
        borda_dir = contador()[0].get_left()[0] - 0.3
        nova = Text("E se x for\nnegativo?", font_size=34, color=LARANJA, line_spacing=1.1)
        nova.scale_to_fit_width(min(nova.width, borda_dir - borda_esq))
        nova.move_to([(borda_esq + borda_dir) / 2, contador().get_center()[1], 0])
        self.play(FadeIn(nova))
        self.falar("E se x for negativo, chegando perto de zero pela esquerda? Pense um pouco antes de continuar.", pausa_extra=2)
        self.play(FadeOut(nova))
        self.play(sinal.animate.set_value(-1), e.animate.set_value(0), run_time=0.01)
        self.play(Create(ramo_esq))
        self.falar("Em x igual a menos 1, o resultado é menos 1.")
        for alvo in [-1, -2, -3]:
            self.falar_durante(
                {-1: "Em menos zero vírgula um, o resultado é menos 10.",
                 -2: "Em menos zero vírgula zero um, menos 100.",
                 -3: "E em menos zero vírgula zero zero um, menos 1000."}[alvo],
                e.animate.set_value(alvo), run_time=3,
            )
            novas = linha_tabela(-(10 ** alvo))
            tabela.add(*novas)
            arrumar_tabela()
            self.play(FadeIn(novas, shift=LEFT * 0.2), run_time=0.6)
            self.wait(0.6)
        self.falar("O tamanho também explode, só que com sinal negativo. Do lado esquerdo, o gráfico despenca.")

        # ---------- os dois lados: agora sim, a linguagem de limites ----------
        self.marcar("dois_lados")
        self.play(FadeOut(tabela), Indicate(ramo_dir, color=VERDE), Indicate(ramo_esq, color=VERDE), run_time=1.5)
        lim_dir = MathTex(r"\lim_{x\to 0^{+}} \frac{1}{x} = +\infty", font_size=42, color=VERDE)
        lim_esq = MathTex(r"\lim_{x\to 0^{-}} \frac{1}{x} = -\infty", font_size=42, color=VERDE)
        nao = MathTex(r"\lim_{x\to 0} \frac{1}{x}\ \text{não existe}", font_size=42, color=LARANJA)
        pilha = VGroup(lim_dir, lim_esq, nao).arrange(DOWN, aligned_edge=LEFT, buff=0.35)
        pilha.next_to(cont, DOWN, buff=0.6).align_to(cont, RIGHT)
        self.falar("Agora vamos escrever o que vimos com a linguagem de limites.")
        self.play(Write(lim_dir))
        self.falar("Quando x se aproxima de zero pela direita, um sobre x cresce sem parar: o limite é mais infinito.")
        self.play(Write(lim_esq))
        self.falar("Quando x se aproxima de zero pela esquerda, um sobre x desce sem parar: o limite é menos infinito.")
        self.play(Write(nao))
        self.falar("Os dois lados discordam, então o limite de um sobre x, quando x tende a zero, não existe.")
        self.falar("E um sobre zero continua sem valor. O limite não calcula o que acontece em x igual a zero: ele olha para onde os valores vão.")

        # ---------- x grande ----------
        self.marcar("x_grande")
        self.play(FadeOut(pilha))
        self.play(sinal.animate.set_value(1), e.animate.set_value(0), run_time=0.01)
        tabela = VGroup(*tabela_cab.copy())
        arrumar_tabela()
        self.add(tabela)
        self.falar("Agora o contrário: e quando x fica enorme?")
        for alvo in [1, 2, 3]:
            self.falar_durante(
                {1: "Um dividido por 10 dá zero vírgula um.",
                 2: "Um dividido por 100 dá zero vírgula zero um.",
                 3: "E um dividido por 1000 dá zero vírgula zero zero um."}[alvo],
                e.animate.set_value(alvo), run_time=3,
            )
            novas = linha_tabela(10 ** alvo)
            tabela.add(*novas)
            arrumar_tabela()
            self.play(FadeIn(novas, shift=LEFT * 0.2), run_time=0.6)
            self.wait(0.5)
        lim_inf = MathTex(r"\lim_{x\to +\infty} \frac{1}{x} = 0", font_size=42, color=VERDE)
        lim_inf.next_to(tabela, DOWN, buff=0.5).align_to(tabela, RIGHT)
        self.play(Write(lim_inf))
        self.falar("O resultado encolhe e chega tão perto de zero quanto quisermos. Por isso, o limite de um sobre x, quando x tende ao infinito, é zero.")

        fim = Text("Agora é a sua vez: teste no gráfico abaixo do vídeo.", font_size=32)
        self.play(FadeOut(VGroup(eixos, ramo_dir, ramo_esq, tabela, lim_inf, titulo)), FadeOut(cont), FadeOut(ponto))
        self.play(FadeIn(fim))
        self.falar("Agora é a sua vez: teste os valores no gráfico logo abaixo do vídeo.")
