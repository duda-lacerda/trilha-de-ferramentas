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
| 1 · O infinito mora perto do zero (1/x) | Protótipo pronto |
| 2 · Análise de sinal | Planejada |
| 3 · Evidência e simplificação | Planejada |
| 4 · Frações parciais | Planejada |
| 5 · Banco de integrais | Planejada |

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html`, `estilo.css`, `trilha.js` | A página da etapa (funciona no celular, sem instalar nada) |
| `questoes.json` | **Banco de questões e erros catalogados.** Dá para editar sem programar |
| `docs/catalogo-de-erros.md` | O mesmo catálogo em formato de leitura, com espaço para erros da monitoria |
| `manim/etapa1_infinito.py` | Cena Manim do vídeo da etapa 1 |

## Como editar uma questão pelo site do GitHub

1. Clique em `questoes.json`.
2. Clique no lápis (Edit this file), no canto direito.
3. Mude o texto entre aspas. Cuidado para não apagar vírgulas, aspas ou chaves.
4. Clique em **Commit changes**, escreva o que mudou (ex.: "Novo erro: esqueceu o sinal") e confirme.

Cada mudança fica registrada com nome e data na aba *Commits*.

## Como ver a página funcionando

A página precisa ser aberta por um link (GitHub Pages ou servidor local), porque ela lê o `questoes.json`. No computador, dentro desta pasta: `python3 -m http.server` e abra `http://localhost:8000`.

## Vídeo

Renderize a cena com `manim -pqm manim/etapa1_infinito.py InfinitoPertoDoZero`, renomeie o resultado para `video/etapa-1.mp4` e confira se os tempos dos trechos em `questoes.json` batem com o vídeo.
