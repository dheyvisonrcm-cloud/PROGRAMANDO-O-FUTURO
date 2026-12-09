# Spec Delta

## Purpose

Registra a visita a um monumento de forma justa: só quem está no local, com o código daquele monumento, ganha os pontos e o selo, uma única vez.

## ADDED Requirements

### Requirement: Leitura do QR pela câmera
A tela de escanear SHALL abrir a câmera traseira do celular, pedindo permissão quando preciso, e mostrar a moldura de leitura. Ao ler um QR, o app SHALL enviar o resgate na hora (RF02, HU02).

#### Scenario: QR lido
- **WHEN** a câmera lê o QR de um monumento
- **THEN** o app envia o resgate com o código lido e a posição atual, e mostra "Confirmando no local…"

#### Scenario: Câmera negada
- **WHEN** a permissão da câmera é negada ou a câmera falha
- **THEN** o app explica o problema e destaca o campo para digitar o código

### Requirement: Código digitado
A tela de escanear SHALL ter um campo para o código curto, com a máscara `XXXX-XXXX` e o botão "Resgatar selo". O código digitado SHALL passar pela mesma validação da câmera. Com o teclado aberto, o botão SHALL ficar logo abaixo do campo (RF02, HU03).

#### Scenario: Digitar o código
- **WHEN** o usuário digita `k7p2qx9m`
- **THEN** o campo mostra `K7P2-QX9M` e "Resgatar selo" envia o mesmo resgate da câmera

### Requirement: Código curto aleatório
Cada monumento SHALL ter um código de 8 caracteres aleatórios, de um alfabeto sem `0`, `O`, `1`, `I` e `L`. O código SHALL ser guardado em maiúsculas e sem hífen. A API SHALL normalizar o código recebido (maiúsculas, sem hífen e sem espaços) antes de comparar, e nunca SHALL expô-lo em listagens públicas (RF03, HU04).

#### Scenario: Código com hífen e minúsculas
- **WHEN** o app envia `k7p2-qx9m` e o código guardado é `K7P2QX9M`
- **THEN** a API reconhece o monumento

#### Scenario: Código inexistente
- **WHEN** o código não corresponde a nenhum monumento
- **THEN** a API responde 404 com a mensagem de QR não encontrado

### Requirement: Validação de proximidade
No resgate, o app SHALL enviar latitude, longitude e precisão da posição atual. A API SHALL calcular a distância até o monumento do código e aceitar só até o raio + a precisão, com folga máxima de 50 m. O raio padrão é 80 m (limite de 130 m), configurável no servidor. A posição não SHALL ser gravada (RF11, RNF04, HU04).

#### Scenario: Dentro do raio
- **WHEN** o usuário está a 60 m do monumento com precisão de 15 m
- **THEN** o resgate é aceito

#### Scenario: Na folga da precisão
- **WHEN** o usuário está a 110 m com precisão de 40 m
- **THEN** o resgate é aceito (limite de 120 m)

#### Scenario: Folga limitada a 50 m
- **WHEN** o usuário está a 140 m com precisão de 200 m
- **THEN** o resgate é recusado (limite de 130 m) com uma mensagem que explica que é preciso estar mais perto

#### Scenario: Sem posição
- **WHEN** fora do modo demo o resgate chega sem latitude ou longitude
- **THEN** a API recusa o resgate e pede para ativar a localização

#### Scenario: Posição não gravada
- **WHEN** um resgate com posição é aceito
- **THEN** nenhuma tabela do banco guarda a latitude, a longitude ou a precisão enviadas

### Requirement: Resgate único
Cada usuário SHALL pontuar uma única vez por monumento, inclusive com requisições simultâneas. A repetida SHALL ser recusada com 400 e a mensagem de que o monumento já foi resgatado (RF03, HU04).

#### Scenario: Segundo resgate
- **WHEN** o usuário resgata de novo um monumento que já resgatou
- **THEN** a API responde 400 e o app mostra que o monumento já foi resgatado

### Requirement: Pontos do resgate
Um resgate inédito SHALL somar 150 pontos e as missões concluídas (200 cada) na mesma transação que grava a conquista e o brinde. A resposta SHALL trazer o `id_monumento` resgatado, os pontos ganhos, o total atual, o brinde e as missões concluídas (RF04, RF05, RF08, HU05).

#### Scenario: Resgate que conclui missão
- **WHEN** o usuário com 350 pontos resgata o terceiro monumento do Alto da Sé
- **THEN** a resposta traz 150 pontos ganhos, a missão "Guardião do Alto da Sé" com 200 pontos e total atual de 700

#### Scenario: Falha no meio
- **WHEN** a gravação da conquista falha
- **THEN** nem os pontos, nem o brinde, nem a missão são gravados

### Requirement: Tela de recompensa
Depois de um resgate aceito, o app SHALL mostrar a tela de recompensa com o selo do monumento resgatado, "+150 pontos", o total, o nível (pontos ÷ 500 + 1, arredondado para baixo) com a barra até o próximo nível e as missões concluídas. Quando o nível subir, SHALL mostrar "Subiu de nível!" (RF04, RF05, HU05, HU06).

#### Scenario: Recompensa com subida de nível
- **WHEN** o total passa de 450 para 600 pontos
- **THEN** a tela mostra o selo, "+150 pontos", 600 pontos, "Nível 2" e o selinho "Subiu de nível!"

#### Scenario: Recarregar a recompensa
- **WHEN** o usuário recarrega a página na tela de recompensa
- **THEN** o app leva ao mapa, sem repetir o resgate

#### Scenario: Botões da recompensa
- **WHEN** o monumento resgatado tem quiz bônus
- **THEN** a tela mostra "Quiz bônus · +100 pontos" e "Voltar ao mapa"; sem quiz, só "Voltar ao mapa"

### Requirement: Erros do resgate
A tela de escanear SHALL mostrar os erros do resgate no aviso de erro sobre fundo escuro, com o texto da API, e SHALL permitir tentar de novo sem sair da tela (RF11, HU04).

#### Scenario: Fora do raio
- **WHEN** a API recusa o resgate por distância
- **THEN** a tela mostra o motivo no aviso de erro e mantém a câmera e o campo disponíveis
