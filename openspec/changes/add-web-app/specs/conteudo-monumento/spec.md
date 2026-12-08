# Spec Delta

## Purpose

Entrega a história de cada monumento em pílulas curtas de lore, com um desafio de observação no local, e deixa o usuário guardar o que gostou para reler depois.

## ADDED Requirements

### Requirement: Tela do monumento
A tela do monumento SHALL mostrar a foto, a tag de cidade, o nome, a pílula atual com o indicador "Camada X de Y" e o rodapé ilustrado da cidade (Olinda ou Recife). A tela SHALL poder ser lida com o monumento em qualquer estado (RF07, HU08).

#### Scenario: Ler adormecido
- **WHEN** o usuário abre a tela de um monumento a 2 km
- **THEN** a pílula aparece normalmente e o rodapé corresponde à cidade do monumento

### Requirement: Pílulas sem repetição
A primeira pílula SHALL ser uma das variantes aprovadas, sorteada. "Próxima camada" SHALL mostrar variantes ainda não vistas nesta visita à tela e só repetir depois de mostrar todas. A API SHALL aceitar a lista de pílulas já vistas para não sorteá-las (RF07, HU08).

#### Scenario: Percorrer as 3 camadas
- **WHEN** o usuário abre o monumento e toca duas vezes em "Próxima camada"
- **THEN** ele vê as 3 variantes diferentes e o indicador vai de "Camada 1 de 3" a "Camada 3 de 3"

#### Scenario: Depois da última
- **WHEN** o usuário já viu as 3 e toca em "Próxima camada"
- **THEN** o app volta a sortear entre todas e recomeça a contagem

#### Scenario: Pedido com pílulas vistas
- **WHEN** o app pede uma pílula informando as já vistas, e ainda há alguma não vista
- **THEN** a API devolve uma pílula aprovada que não está na lista

#### Scenario: Compatibilidade com o site antigo
- **WHEN** o site antigo pede uma pílula informando só a pílula atual
- **THEN** a API continua devolvendo uma variante diferente dela

### Requirement: Falha ao carregar o conteúdo
Se a pílula não carregar, a tela SHALL mostrar uma mensagem amigável com a opção de tentar de novo (HU08).

#### Scenario: Conteúdo indisponível
- **WHEN** a API responde 404 "O conteúdo deste monumento ainda não está disponível."
- **THEN** a tela mostra essa mensagem e o botão "Tentar de novo"

### Requirement: Desafio de observação
O desafio de observação SHALL aparecer junto da pílula. O botão "Concluí o desafio" SHALL estar habilitado só com o monumento acordado. Dormindo, SHALL aparecer desabilitado como "Chegue perto para concluir". Concluído o desafio, o app SHALL levar à tela de escanear o QR (RF02, RF06, HU16).

#### Scenario: Monumento acordado
- **WHEN** o monumento está acordado e o usuário toca em "Concluí o desafio"
- **THEN** o app abre a tela de escanear o QR daquele monumento

#### Scenario: Monumento dormindo
- **WHEN** o monumento está adormecido
- **THEN** o botão aparece desabilitado como "Chegue perto para concluir" e não leva ao QR

#### Scenario: Monumento já resgatado
- **WHEN** o monumento já foi resgatado
- **THEN** a tela mostra o aviso "Este selo já está no seu álbum" no lugar do botão de concluir

### Requirement: Favoritar o monumento
O cabeçalho da tela SHALL ter o botão de favoritar, que alterna entre favoritar e desfavoritar o monumento e fica preenchido quando ativo (RF09, HU11).

#### Scenario: Favoritar
- **WHEN** o usuário toca no coração de um monumento não favorito
- **THEN** o monumento é favoritado e o ícone fica preenchido

#### Scenario: Desfavoritar
- **WHEN** o usuário toca no coração preenchido
- **THEN** o favorito é removido e o ícone volta a ficar vazado

### Requirement: Salvar a pílula
O cabeçalho SHALL ter o botão de salvar a pílula atual, sem duplicar uma pílula já salva. O botão SHALL ficar preenchido quando a pílula atual já estiver salva (RF09, HU11).

#### Scenario: Salvar pílula
- **WHEN** o usuário toca em salvar na camada 2
- **THEN** aquela pílula entra nas histórias salvas do diário e o ícone fica preenchido

#### Scenario: Pílula já salva
- **WHEN** a pílula atual já está salva
- **THEN** o ícone aparece preenchido e tocar de novo não cria um segundo registro
