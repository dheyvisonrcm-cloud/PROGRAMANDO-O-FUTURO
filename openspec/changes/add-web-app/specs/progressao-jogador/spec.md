# Spec Delta

## Purpose

Mostra ao usuário o que ele já conquistou: selos, missões, pontos, nível e o diário com conquistas, favoritos e histórias salvas, como memória da jornada por Recife e Olinda.

## ADDED Requirements

### Requirement: Nível e pontos no topo
O mapa SHALL mostrar no topo o nível e os pontos do usuário, vindos de `GET /usuarios/me`. O nível SHALL ser calculado como pontos ÷ 500 + 1, arredondado para baixo (RF04).

#### Scenario: Usuário com 700 pontos
- **WHEN** o usuário com 700 pontos abre o mapa
- **THEN** o topo mostra "Nível 2" e "700 pts"

#### Scenario: Depois de um resgate
- **WHEN** o usuário volta da recompensa para o mapa
- **THEN** o topo mostra o total atualizado

### Requirement: Álbum de selos
O Álbum SHALL mostrar uma grade com os 14 selos e a contagem "X de 14 selos": resgatados com a arte do selo e bloqueados com listras, cadeado e nome em cinza. Tocar num selo resgatado SHALL abri-lo ampliado (RF05, HU06).

#### Scenario: Álbum com 4 selos
- **WHEN** o usuário resgatou 4 monumentos e abre o Álbum
- **THEN** a grade mostra 4 selos com arte, 10 bloqueados e "4 de 14 selos"

#### Scenario: Ampliar selo
- **WHEN** o usuário toca num selo resgatado
- **THEN** o selo abre ampliado, com o nome do monumento, e fecha com "×" ou tocando fora

#### Scenario: Selo bloqueado
- **WHEN** o usuário toca num selo bloqueado
- **THEN** o leitor de tela anuncia "{nome}, bloqueado" e nenhum selo ampliado abre

### Requirement: Missões com progresso
A tela de Missões SHALL listar as 3 missões de `GET /missoes`, cada uma com título, descrição, recompensa, barra de progresso ("2 de 3"), o selinho "Concluída" quando concluída e, nas missões de monumentos, os monumentos exigidos com a indicação de resgatado (RF08, HU10).

#### Scenario: Missão em andamento
- **WHEN** o usuário resgatou 2 dos 3 monumentos do Guardião do Alto da Sé
- **THEN** a missão mostra "2 de 3", a barra parcial e os 3 monumentos, 2 marcados como resgatados

#### Scenario: Abrir monumento pela missão
- **WHEN** o usuário toca num monumento da lista da missão
- **THEN** o app abre a tela daquele monumento

### Requirement: Monumentos de cada missão na API
`GET /missoes` SHALL incluir, em cada missão do tipo "todos os monumentos", a lista dos `id_monumento` exigidos. Nas demais, SHALL incluir uma lista vazia (RF08).

#### Scenario: Missão do Alto da Sé
- **WHEN** o app chama `GET /missoes`
- **THEN** "Guardião do Alto da Sé" traz os ids dos 3 monumentos exigidos e "Explorador das Duas Cidades" traz uma lista vazia

### Requirement: Perfil
O Perfil SHALL mostrar um círculo com as iniciais do nome, o nome, o nível, os pontos e a barra até o próximo nível. SHALL ter o card "Visse?" com a última história salva e o link "Reler a história", o acesso ao Diário de exploração e o botão "Sair" (RF04, RF09).

#### Scenario: Perfil com história salva
- **WHEN** o usuário tem histórias salvas
- **THEN** o card "Visse?" mostra o monumento e o trecho da última, e "Reler a história" abre a tela daquele monumento

#### Scenario: Perfil sem história salva
- **WHEN** o usuário ainda não salvou nenhuma história
- **THEN** o card "Visse?" mostra um convite para salvar uma história na tela de um monumento

### Requirement: Diário de exploração
O Diário SHALL ter as abas Histórias, Favoritos e Conquistas, com os dados de `GET /diario`. Tocar num item SHALL abrir a tela do monumento. Os dados são só do usuário logado (RF09, HU11, HU12).

#### Scenario: Aba Conquistas
- **WHEN** o usuário abre o Diário na aba Conquistas
- **THEN** vê os monumentos resgatados, com cidade e data, do mais recente para o mais antigo, e as missões concluídas

#### Scenario: Aba vazia
- **WHEN** o usuário não tem favoritos e abre a aba Favoritos
- **THEN** a aba mostra uma mensagem dizendo que ainda não há favoritos
