# Catálogo de erros · Etapa 1: O infinito mora perto do zero

Cada erro tem um nome, a resposta que ele produz, a concepção equivocada que provavelmente está por trás e três níveis de feedback (pergunta-guia, pista, retomada). O app lê estes dados de `questoes.json`; este arquivo é a versão para leitura.

Nos exemplos, `{a}`, `{x}` e `{k}` são os números sorteados em cada problema.

## Exercício 1: Dividir por número pequeno

Enunciado: Quanto vale {a}/x quando x = {x}?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| Inverteu a divisão | `a*10^(-k)` | Acha que dividir sempre deixa o número menor. | Quantas vezes o número {x} cabe dentro de {a}? Poucas ou muitas? |
| Dividir por quase zero dá zero | `0` | Mistura 'dividir por zero' com 'zero dividido por algo'. | O divisor está perto de zero, mas o numerador é {a}. O resultado precisa ficar perto de zero? |
| Errou a contagem de casas | `a*10^(k-1) ou a*10^(k+1)` | Entende a ideia, mas conta zeros de forma errada. | Você está no caminho certo, o resultado é grande. Confira quantas casas decimais tem {x}. |
| Trocou o sinal | `-a*10^k` | Acha que perto de zero o resultado vira negativo. | {a} e {x} são positivos. Positivo dividido por positivo dá…? |
| Respondeu infinito para um x fixo | `+inf ou -inf` | Mistura o valor em um ponto com o comportamento perto de zero. | Boa intuição sobre o que acontece perto de zero! Mas aqui x é um número fixo, {x}. Quanto dá {a}/{x}? |

## Exercício 2: Dividir por número negativo pequeno

Enunciado: Quanto vale {a}/x quando x = −{x}?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| Ignorou o sinal do divisor | `a*10^k` | Olha só para o tamanho de x e esquece que ele é negativo. | O tamanho está certo! Agora olhe o sinal: positivo dividido por negativo dá…? |
| Inverteu a divisão | `-a*10^(-k) ou a*10^(-k)` | Acha que dividir sempre deixa o número menor. | Quantas vezes {x} cabe dentro de {a}? Poucas ou muitas? |
| Dividir por quase zero dá zero | `0` | Mistura 'dividir por zero' com 'zero dividido por algo'. | O divisor está perto de zero, mas o numerador é {a}. O resultado precisa ficar perto de zero? |
| Respondeu infinito para um x fixo | `+inf ou -inf` | Mistura o valor em um ponto com o comportamento perto de zero. | Boa intuição sobre o que acontece perto de zero! Mas aqui x é um número fixo, −{x}. Quanto dá {a}/(−{x})? |

## Exercício 3: Limite de um lado só

Enunciado: Quando x se aproxima de 0 {lado_texto}, para onde vai {a}/x?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| 1/0 = 0 | `0` | Acredita que dividir por zero dá zero. | Lembra da tabela? Quando x foi de 0,1 para 0,01, o resultado chegou mais perto de zero? |
| Errou o sinal do lado | `direita: -inf / esquerda: +inf` | Não relaciona o sinal de x com o sinal do resultado. | Quase! Infinito mesmo. Mas de que lado está x? Ele é positivo ou negativo? |
| Disse que não existe olhando um lado só | `nao_existe` | Confunde o limite lateral com o limite dos dois lados. | Aqui a pergunta é só sobre UM lado. Olhando só esse lado, os valores sobem ou descem sem parar? |
| Respondeu o numerador | `a` | Acha que perto de zero a divisão 'quase não muda' o numerador. | Dividir {a} por 1 dá {a}. E dividir {a} por 0,001? |

## Exercício 4: Os dois lados e x enorme (dois-lados)

Enunciado: Quando x se aproxima de 0 pelos DOIS lados, para onde vai {a}/x?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| Olhou só a direita | `+inf` | Generaliza o lado direito para o limite inteiro. | Isso vale pela direita. E pela esquerda, para onde vai? |
| Olhou só a esquerda | `-inf` | Generaliza um lado para o limite inteiro. | Isso vale pela esquerda. E pela direita, para onde vai? |
| 1/0 = 0 | `0` | Acredita que dividir por zero dá zero. | Na tabela, os valores de {a}/x chegaram perto de zero quando x chegou perto de zero? |

## Exercício 4: Os dois lados e x enorme (x-grande)

Enunciado: Quando x fica cada vez MAIOR (x → +∞), para onde vai {a}/x?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| Confundiu x → 0 com x → ∞ | `+inf` | Associa 'infinito' a qualquer limite com 1/x. | Agora x não está perto de zero, está ENORME. Quanto dá {a}/1000? |
| Achou que não existe | `nao_existe` | Acha que 'nunca chega a zero' significa que não tem limite. | Os valores {a}/10, {a}/100, {a}/1000 estão se aproximando de algum número? |
| Respondeu o numerador | `a` | Acha que a divisão 'some' quando x é grande. | Quanto dá {a}/1000? E {a}/1000000? |

## Erros a observar na monitoria

Espaço para anotar, sem identificar ninguém, respostas erradas reais que ainda não estão no catálogo. Cada uma pode virar um novo erro catalogado.

| Data | Questão ou dúvida | Resposta do aluno | Raciocínio provável |
|---|---|---|---|
|  |  |  |  |
