# Spec Delta

## Purpose

Depois do resgate, permite ao usuário testar o que aprendeu nas pílulas de lore de um monumento e ganhar um bônus, com a correção feita no servidor para impedir tentativa e erro.

## ADDED Requirements

### Requirement: Perguntas do quiz bônus
Só para quem tem login e resgatou o monumento, a API SHALL devolver 3 perguntas, uma de cada pílula, cada uma com 4 alternativas (A a D). SHALL usar só perguntas ligadas a uma pílula e aprovadas pela equipe, e nunca SHALL enviar a resposta correta nem a dica (RF12, HU17).

#### Scenario: Monumento com quiz
- **WHEN** o usuário que resgatou a Catedral da Sé pede o quiz bônus dela
- **THEN** a API devolve 3 perguntas com 4 alternativas cada, sem `resposta_correta` e sem `dica`

#### Scenario: Sem resgate
- **WHEN** o usuário pede o quiz de um monumento que não resgatou
- **THEN** a API recusa com uma mensagem dizendo que é preciso resgatar o monumento antes

#### Scenario: Monumento sem quiz
- **WHEN** o monumento não tem 3 perguntas aprovadas ligadas a pílulas
- **THEN** a API responde 404 e o app não mostra o botão do quiz

#### Scenario: Pergunta não aprovada
- **WHEN** uma das perguntas do monumento tem `aprovada = FALSE`
- **THEN** ela nunca é enviada ao app

### Requirement: Correção das 3 respostas de uma vez
A API SHALL receber as 3 respostas juntas e corrigi-las no servidor. SHALL devolver, para cada pergunta, só se acertou, além do total de acertos e se o usuário foi aprovado (2 ou mais). Nunca SHALL revelar qual era a alternativa correta (RF12, HU17).

#### Scenario: Duas certas
- **WHEN** o usuário envia 3 respostas e 2 estão certas
- **THEN** a resposta traz cada pergunta com `correta` verdadeiro ou falso, 2 acertos e aprovado

#### Scenario: Respostas incompletas
- **WHEN** o envio não tem exatamente uma resposta (A a D) para cada uma das 3 perguntas do monumento
- **THEN** a API recusa com 400 e não corrige nada

### Requirement: Bônus e selo Conhecedor
Com 2 ou 3 acertos, a API SHALL somar 100 pontos e conceder o selo "Conhecedor" daquele monumento, na mesma transação e uma única vez por usuário e monumento, inclusive com envios simultâneos. O quiz nunca SHALL desfazer a conquista do monumento (RF12, HU17).

#### Scenario: Primeira aprovação
- **WHEN** o usuário acerta 3 de 3 pela primeira vez naquele monumento
- **THEN** ganha 100 pontos e o selo "Conhecedor", e a resposta traz os pontos ganhos e o total atual

#### Scenario: Aprovação repetida
- **WHEN** o usuário que já tem o selo "Conhecedor" daquele monumento é aprovado de novo
- **THEN** a resposta mostra o resultado, com 0 pontos ganhos, e o total não muda

#### Scenario: Reprovação
- **WHEN** o usuário acerta 1 de 3
- **THEN** nada é gravado, os pontos e a conquista do monumento continuam como estavam e ele pode refazer o quiz

### Requirement: Tela do quiz
A tela SHALL mostrar uma pergunta por vez, com "Pergunta X de 3" e 4 alternativas. Cada pergunta aceita uma única escolha, sem dizer se está certa. Depois da escolha, aparece "Próxima pergunta"; na terceira, "Ver resultado", que envia as 3 respostas juntas (RF12, HU17).

#### Scenario: Escolher alternativa
- **WHEN** o usuário toca na alternativa B
- **THEN** B fica selecionada, as outras param de responder ao toque e aparece "Próxima pergunta"

#### Scenario: Enviar no fim
- **WHEN** o usuário responde a terceira e toca em "Ver resultado"
- **THEN** o botão mostra "Conferindo…" e o app envia as 3 respostas juntas

### Requirement: Resultado do quiz
O resultado SHALL listar as 3 perguntas com "Acertou" ou "Errou", sem mostrar a alternativa correta. Com 2 ou mais acertos, SHALL mostrar "+100 pontos" e o selo "Conhecedor"; com menos, "Visse? Quase. Tenta de novo." e os botões "Refazer quiz" e "Voltar ao mapa" (RF12, HU17).

#### Scenario: Aprovado
- **WHEN** o usuário acerta 2 de 3
- **THEN** o resultado mostra as 3 perguntas com "Acertou"/"Errou", "+100 pontos" e o selo "Conhecedor"

#### Scenario: Refazer
- **WHEN** o usuário acerta 1 de 3 e toca em "Refazer quiz"
- **THEN** o quiz recomeça da pergunta 1, sem respostas marcadas

### Requirement: Selo Conhecedor visível
O app SHALL indicar o selo "Conhecedor" no Álbum, no selo ampliado dos monumentos em que o usuário foi aprovado no quiz. Para isso, `GET /diario` SHALL informar em quais monumentos o usuário tem o selo (RF12).

#### Scenario: Selo ampliado de monumento aprovado
- **WHEN** o usuário amplia no Álbum o selo de um monumento em que passou no quiz
- **THEN** o selo ampliado mostra a indicação "Conhecedor"

### Requirement: Rotas antigas do quiz preservadas
As rotas do quiz do site antigo SHALL continuar funcionando como antes. A única mudança SHALL ser incluir a alternativa D, quando existir, e aceitar D como resposta (RF12, RNF01).

#### Scenario: Pergunta antiga sem D
- **WHEN** o site antigo pede o quiz de um monumento com perguntas sem `opcao_d`
- **THEN** a resposta traz só as alternativas A, B e C, como antes
