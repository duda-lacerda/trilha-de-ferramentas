# Trilha de Ferramentas de Cálculo I

Etapas curtas com as "ferramentas" que o aluno precisa antes de limites, derivadas e integrais, no formato das trilhas do PID 2027 *Trilhas com feedback conforme o erro em Cálculo I*.

Cada etapa segue a mesma ordem:

1. **Aposta**: uma pergunta antes de qualquer fórmula.
2. **Teste**: gráfico interativo (e vídeo em Manim) que confirma ou derruba a aposta.
3. **Dar nome**: a notação e a equação entram depois do conceito.
4. **Exercícios**: 4 questões; a etapa seguinte abre quando as 4 estão certas.

Cada resposta errada é comparada com um **catálogo de erros**. Se o erro é conhecido, o aluno recebe um feedback em três níveis (pergunta-guia, pista, retomada) e o link para o trecho do vídeo. Se não é conhecido, recebe uma dica genérica e a resposta fica registrada para análise.

## Etapas

| Etapa | Situação |
|---|---|
| 1 · O infinito mora perto do zero (1/x) | Pronta: vídeo Manim, experimento, notação e 4 exercícios |
| 2 · Reconhecer gráficos (x², x³, 1/x, √x, \|x\|, deslocamentos, funções por partes) | Pronta: aposta, galeria e 4 exercícios de múltipla escolha |
| 3 · Análise de sinal | Planejada |
| 4 · Evidência e simplificação | Planejada |
| 5 · Frações parciais | Planejada |
| 6 · Banco de integrais | Planejada |

Na etapa 2, cada alternativa errada é um erro catalogado (por exemplo, trocar bolinha aberta e fechada, ou deslocar a parábola para o lado errado).

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html`, `trilha.js` | Etapa 1 |
| `etapa2.html`, `reconhecer.js` | Etapa 2 |
| `comum.js`, `estilo.css` | Mapa de etapas, progresso, fórmulas e gráficos usados por todas as etapas |
| `questoes.json` | **Banco da etapa 1**: questões, erros catalogados e feedbacks. Dá para editar sem programar |
| `reconhecer.json` | **Banco da etapa 2**: descrição de cada função e feedback de cada erro |
| `docs/catalogo-de-erros.md` | Catálogo da etapa 1 em formato de leitura, com espaço para erros da monitoria |
| `docs/roteiro-narracao.md` | Roteiro para gravar a narração do vídeo, com o tempo de cada fala |
| `video/etapa-1.mp4`, `video/etapa-1.vtt` | Vídeo da etapa 1 e legendas |
| `manim/etapa1_infinito.py` | Cena Manim do vídeo; `manim/gerar_legendas.py` atualiza legendas, roteiro e tempos |
| `vendor/katex/` | KaTeX 0.16 (licença MIT), para as fórmulas |

## Como editar uma questão pelo site do GitHub

1. Clique em `questoes.json`.
2. Clique no lápis (Edit this file), no canto direito.
3. Mude o texto entre aspas. Cuidado para não apagar vírgulas, aspas ou chaves.
4. Clique em **Commit changes**, escreva o que mudou (ex.: "Novo erro: esqueceu o sinal") e confirme.

Cada mudança fica registrada com nome e data na aba *Commits*.

## Como ver a página funcionando

A página precisa ser aberta por um link (GitHub Pages ou servidor local), porque ela lê o `questoes.json`. No computador, dentro desta pasta: `python3 -m http.server` e abra `http://localhost:8000`.

## Vídeo e narração

1. Renderize: `manim -qm manim/etapa1_infinito.py InfinitoPertoDoZero` e copie o resultado para `video/etapa-1.mp4`.
2. Rode `python3 manim/gerar_legendas.py`: ele refaz as legendas, o roteiro de narração e os tempos dos trechos em `questoes.json`.
3. Para o voice-over, grave as falas de `docs/roteiro-narracao.md` e junte ao vídeo (por exemplo, no editor de vídeo de sua preferência), mantendo os tempos.
