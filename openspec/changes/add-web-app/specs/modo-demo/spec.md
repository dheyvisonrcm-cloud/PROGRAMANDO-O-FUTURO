# Spec Delta

## Purpose

Permite à equipe demonstrar à banca o ciclo completo do app (chegar, acordar, resgatar) sem sair da sala, sem enfraquecer a validação de presença fora da apresentação.

## ADDED Requirements

### Requirement: Modo demo controlado pelo servidor
O modo demo SHALL ser ligado só por uma configuração do servidor. `GET /` SHALL informar se ele está ligado, e o app SHALL usar essa informação para mostrar ou esconder os botões de demo (RF13, HU18).

#### Scenario: Servidor com modo demo
- **WHEN** o servidor roda com o modo demo ligado
- **THEN** `GET /` informa o modo demo ligado e o app mostra "Teleportar · modo demo" e "Simular leitura · modo demo"

#### Scenario: Servidor sem modo demo
- **WHEN** o servidor roda sem o modo demo
- **THEN** `GET /` informa o modo demo desligado e nenhum botão de demo aparece no app

### Requirement: Teleportar
Na prévia de cada monumento, o botão "Teleportar · modo demo" SHALL mover o marcador do usuário até o monumento, com a câmera voando até lá. O monumento SHALL acordar como se o usuário tivesse chegado. A posição simulada SHALL valer até o GPS ser retomado com "Centralizar em mim" (RF13, HU18).

#### Scenario: Teleportar até a Catedral
- **WHEN** o apresentador toca em "Teleportar" na prévia da Catedral da Sé
- **THEN** o marcador vai até a Catedral, ela acorda, o cartão "Oxe" aparece e o desafio fica disponível

### Requirement: Simular leitura
Na tela de escanear, o botão "Simular leitura · modo demo" SHALL resgatar o monumento atual sem câmera e sem código, por uma rota de resgate pelo id do monumento. Essa rota SHALL existir só com o modo demo ligado, e o resgate SHALL seguir as mesmas regras de unicidade, pontos e missões (RF13, HU18).

#### Scenario: Simular leitura com demo ligado
- **WHEN** o apresentador toca em "Simular leitura" na tela de escanear da Catedral
- **THEN** o resgate da Catedral é feito e o app mostra a tela de recompensa

#### Scenario: Rota com demo desligado
- **WHEN** alguém chama a rota de resgate pelo id com o modo demo desligado
- **THEN** a API responde 404, como se a rota não existisse

### Requirement: Distância desligada só no modo demo
Com o modo demo ligado, o servidor SHALL aceitar resgates sem checar a distância, inclusive pelos QR Codes do slide. Com ele desligado, a validação de proximidade SHALL valer normalmente (RF11, RF13, HU18).

#### Scenario: QR do slide na banca
- **WHEN** com o modo demo ligado alguém escaneia o QR do slide longe do monumento
- **THEN** o resgate é aceito

#### Scenario: Produção sem demo
- **WHEN** com o modo demo desligado alguém resgata a 500 m do monumento
- **THEN** o resgate é recusado por distância
