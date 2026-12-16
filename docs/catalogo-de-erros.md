# Catálogo de erros · Etapa 1: O infinito mora perto do zero

Cada erro tem um nome, a resposta que ele produz, a concepção equivocada que provavelmente está por trás e três níveis de feedback (pergunta-guia, pista, retomada). O app lê estes dados de `questoes.json`; este arquivo é a versão para leitura.

Nos exemplos, `{a}`, `{xv}` e `{k}` são os números sorteados em cada problema.

## Exercício 1: Dividir por número pequeno

Enunciado: Quanto vale $\dfrac{{a}}{x}$ quando $x =$ {xv}?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| Inverteu a divisão | `a*10^(-k)` | Acha que dividir sempre deixa o número menor. | Quantas vezes o número {xv} cabe dentro de {a}? Poucas ou muitas? |
| Dividir por quase zero dá zero | `0` | Mistura 'dividir por zero' com 'zero dividido por algo'. | O divisor está perto de zero, mas o numerador é {a}. O resultado precisa ficar perto de zero? |
| Errou a contagem de casas | `a*10^(k-1) ou a*10^(k+1)` | Entende a ideia, mas conta zeros de forma errada. | Você está no caminho certo, o resultado é grande. Confira quantas casas decimais tem {xv}. |
| Trocou o sinal | `-a*10^k` | Acha que perto de zero o resultado vira negativo. | {a} e {xv} são positivos. Positivo dividido por positivo dá…? |
| Respondeu infinito para um x fixo | `+inf ou -inf` | Mistura o valor em um ponto com o comportamento perto de zero. | Boa intuição sobre o que acontece perto de zero! Mas aqui $x$ é um número fixo, {xv}. Quanto dá $\dfrac{{a}}{{xv}}$? |

## Exercício 2: Dividir por número negativo pequeno

Enunciado: Quanto vale $\dfrac{{a}}{x}$ quando $x =$ −{xv}?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| Ignorou o sinal do divisor | `a*10^k` | Olha só para o tamanho de x e esquece que ele é negativo. | O tamanho está certo! Agora olhe o sinal: positivo dividido por negativo dá…? |
| Inverteu a divisão | `-a*10^(-k) ou a*10^(-k)` | Acha que dividir sempre deixa o número menor. | Quantas vezes {xv} cabe dentro de {a}? Poucas ou muitas? |
| Dividir por quase zero dá zero | `0` | Mistura 'dividir por zero' com 'zero dividido por algo'. | O divisor está perto de zero, mas o numerador é {a}. O resultado precisa ficar perto de zero? |
| Respondeu infinito para um x fixo | `+inf ou -inf` | Mistura o valor em um ponto com o comportamento perto de zero. | Boa intuição sobre o que acontece perto de zero! Mas aqui $x$ é um número fixo, −{xv}. Quanto dá $\dfrac{{a}}{-{xv}}$? |

## Exercício 3: Limite de um lado só

Enunciado: Quando $x$ se aproxima de 0 {lado_texto}, para onde vai $\dfrac{{a}}{x}$?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| 1/0 = 0 | `0` | Acredita que dividir por zero dá zero. | Lembra da tabela? Quando $x$ foi de 0,1 para 0,01, o resultado chegou mais perto de zero? |
| Errou o sinal do lado | `direita: -inf / esquerda: +inf` | Não relaciona o sinal de x com o sinal do resultado. | Quase! Infinito mesmo. Mas de que lado está $x$? Ele é positivo ou negativo? |
| Disse que não existe olhando um lado só | `nao_existe` | Confunde o limite lateral com o limite dos dois lados. | Aqui a pergunta é só sobre UM lado. Olhando só esse lado, os valores sobem ou descem sem parar? |
| Respondeu o numerador | `a` | Acha que perto de zero a divisão 'quase não muda' o numerador. | Dividir {a} por 1 dá {a}. E dividir {a} por 0,001? |

## Exercício 4: Os dois lados e x enorme (dois-lados)

Enunciado: Quando $x$ se aproxima de 0 pelos DOIS lados, para onde vai $\dfrac{{a}}{x}$?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| Olhou só a direita | `+inf` | Generaliza o lado direito para o limite inteiro. | Isso vale pela direita. E pela esquerda, para onde vai? |
| Olhou só a esquerda | `-inf` | Generaliza um lado para o limite inteiro. | Isso vale pela esquerda. E pela direita, para onde vai? |
| 1/0 = 0 | `0` | Acredita que dividir por zero dá zero. | Na tabela, os valores de $\dfrac{{a}}{x}$ chegaram perto de zero quando $x$ chegou perto de zero? |

## Exercício 4: Os dois lados e x enorme (x-grande)

Enunciado: Quando $x$ fica cada vez MAIOR, para onde vai $\dfrac{{a}}{x}$?

| Erro | Resposta que produz | Concepção equivocada | Pergunta-guia |
|---|---|---|---|
| Confundiu x → 0 com x → ∞ | `+inf` | Associa 'infinito' a qualquer limite com 1/x. | Agora $x$ não está perto de zero, está ENORME. Quanto dá $\dfrac{{a}}{1000}$? |
| Achou que não existe | `nao_existe` | Acha que 'nunca chega a zero' significa que não tem limite. | Os valores $\dfrac{{a}}{10}$, $\dfrac{{a}}{100}$, $\dfrac{{a}}{1000}$ estão se aproximando de algum número? |
| Respondeu o numerador | `a` | Acha que a divisão 'some' quando x é grande. | Quanto dá $\dfrac{{a}}{1000}$? E $\dfrac{{a}}{1000000}$? |

# Catálogo de erros · Etapa 2: Reconhecer gráficos

Nos exercícios 1 e 3, escolher a função errada gera o erro “Confundiu A com B”, e o feedback usa a descrição da função escolhida e os três níveis da função certa.

| Erro | Concepção equivocada | Pergunta-guia |
|---|---|---|
| Deslocou para o lado errado | Lê o sinal dentro do parêntese como a direção do deslocamento. | Qual valor de $x$ faz o parêntese de ${forma}$ virar zero? É ali que fica o ponto mais baixo da parábola. |
| Errou o deslocamento vertical | Confunde somar fora do parêntese com descer o gráfico. | O número fora do parêntese soma {k} a todas as alturas. A parábola sobe ou desce? |
| Trocou os dois deslocamentos | Inverte a direção dos dois deslocamentos. | Encontre o bico: que $x$ zera o parêntese, e que altura sobra nesse ponto? |
| Trocou bolinha aberta e fechada | Não relaciona o sinal com igual (≤, ≥) com o ponto incluído. | Em $x = {c}$, qual das duas linhas vale? Olhe os sinais. |
| Trocou os pedaços de lado | Não lê a condição como 'à esquerda' ou 'à direita' de c. | A primeira linha vale para os $x$ menores ou maiores que {c}? Eles ficam à esquerda ou à direita no eixo? |
| Duas bolinhas cheias no mesmo x | Não percebe que uma função tem um único valor em cada x. | Uma função pode ter dois valores diferentes no mesmo $x$? |

## Erros a observar na monitoria

Espaço para anotar, sem identificar ninguém, respostas erradas reais que ainda não estão no catálogo. Cada uma pode virar um novo erro catalogado.

| Data | Questão ou dúvida | Resposta do aluno | Raciocínio provável |
|---|---|---|---|
|  |  |  |  |
