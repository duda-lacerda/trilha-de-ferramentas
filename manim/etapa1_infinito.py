"""Etapa 1 · O infinito mora perto do zero (Manim Community).

Renderizar (qualidade média):
    manim -pqm etapa1_infinito.py InfinitoPertoDoZero

Os trechos abaixo correspondem aos tempos em questoes.json
(etapa.video.trechos). Se mudar o ritmo, atualize os tempos lá.
    0:00 a pergunta · 0:15 chegando pela direita · 0:45 chegando pela esquerda
    1:15 os dois lados · 1:35 x muito grande
"""
from manim import *


class InfinitoPertoDoZero(Scene):
    def construct(self):
        # 0:00 · A pergunta (aposta antes da fórmula)
        pergunta = Text("1 dividido por números cada vez\nmais perto de zero dá quanto?", font_size=36)
        self.play(Write(pergunta))
        self.wait(3)
        palpite = Text("Pause e faça sua aposta.", font_size=28, color=YELLOW).next_to(pergunta, DOWN)
        self.play(FadeIn(palpite))
        self.wait(5)
        self.play(FadeOut(pergunta), FadeOut(palpite))

        eixos = Axes(
            x_range=[-2, 2, 1], y_range=[-10, 10, 5], x_length=7, y_length=6,
            axis_config={"include_numbers": True, "font_size": 24},
        ).to_edge(LEFT, buff=0.6)
        direita = eixos.plot(lambda x: 1 / x, x_range=[0.1, 2], color=BLUE)
        esquerda = eixos.plot(lambda x: 1 / x, x_range=[-2, -0.1], color=BLUE)
        rotulo = MathTex("y=\\frac{1}{x}", color=BLUE).next_to(eixos, UP, buff=0.1)
        self.play(Create(eixos), FadeIn(rotulo))

        # 0:15 · Chegando pela direita
        x = ValueTracker(1.0)
        ponto = always_redraw(
            lambda: Dot(eixos.c2p(x.get_value(), min(1 / x.get_value(), 10)), color=ORANGE)
        )
        leitura = always_redraw(
            lambda: VGroup(
                MathTex("x ="), DecimalNumber(x.get_value(), num_decimal_places=3),
                MathTex("\\Rightarrow \\tfrac{1}{x} ="), DecimalNumber(1 / x.get_value(), num_decimal_places=0),
            ).arrange(RIGHT).scale(0.8).to_corner(UR)
        )
        self.play(Create(direita), FadeIn(ponto), FadeIn(leitura))
        for alvo in [0.5, 0.1, 0.01]:
            self.play(x.animate.set_value(alvo), run_time=3, rate_func=smooth)
            self.wait(2)
        seta_cima = MathTex("x\\to0^{+}:\\ \\tfrac{1}{x}\\to+\\infty", color=ORANGE).scale(0.9).next_to(leitura, DOWN, buff=0.6)
        self.play(Write(seta_cima))
        self.wait(4)

        # 0:45 · Chegando pela esquerda (nova aposta antes)
        nova = Text("E se x for negativo?", font_size=30, color=YELLOW).next_to(seta_cima, DOWN, buff=0.6)
        self.play(FadeIn(nova))
        self.wait(4)
        self.play(FadeOut(nova))
        x.set_value(-1.0)
        ponto_esq = always_redraw(
            lambda: Dot(eixos.c2p(x.get_value(), max(1 / x.get_value(), -10)), color=ORANGE)
        )
        self.remove(ponto)
        self.play(Create(esquerda), FadeIn(ponto_esq))
        for alvo in [-0.5, -0.1, -0.01]:
            self.play(x.animate.set_value(alvo), run_time=3, rate_func=smooth)
            self.wait(1.5)
        seta_baixo = MathTex("x\\to0^{-}:\\ \\tfrac{1}{x}\\to-\\infty", color=ORANGE).scale(0.9).next_to(seta_cima, DOWN, buff=0.4)
        self.play(Write(seta_baixo))
        self.wait(4)

        # 1:15 · Os dois lados
        conclusao = MathTex("\\lim_{x\\to0}\\frac{1}{x}\\ \\text{não existe}").scale(0.9).next_to(seta_baixo, DOWN, buff=0.6)
        self.play(Indicate(seta_cima), Indicate(seta_baixo))
        self.play(Write(conclusao))
        self.wait(10)

        # 1:35 · x muito grande
        self.play(FadeOut(seta_cima), FadeOut(seta_baixo), FadeOut(conclusao), FadeOut(ponto_esq), FadeOut(leitura))
        tabela = MathTex(
            "\\frac{1}{10}=0{,}1\\quad \\frac{1}{100}=0{,}01\\quad \\frac{1}{1000}=0{,}001"
        ).scale(0.7).to_corner(UR)
        final = MathTex("\\lim_{x\\to+\\infty}\\frac{1}{x}=0").next_to(tabela, DOWN, buff=0.6)
        self.play(Write(tabela))
        self.wait(3)
        self.play(Write(final))
        self.wait(5)
