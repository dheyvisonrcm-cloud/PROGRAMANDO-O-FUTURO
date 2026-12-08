# Spec Delta

## Purpose

Mostra ao visitante onde ele está e onde ficam os 14 monumentos de Recife e Olinda, e sinaliza quando ele chega perto o bastante de um monumento para resgatá-lo.

## ADDED Requirements

### Requirement: Mapa com os monumentos
O app SHALL mostrar um mapa visto de cima, com rotação desligada e inclinação opcional com dois dedos. O mapa SHALL ter um pin com a foto de cada monumento de `GET /monumentos` e SHALL ter as cores do RecGO, não as de um mapa genérico (RF06, RNF08, HU07).

#### Scenario: Abrir o mapa
- **WHEN** o usuário logado abre a aba Mapa
- **THEN** o mapa mostra os 14 monumentos como pins com foto

#### Scenario: Inclinar
- **WHEN** o usuário arrasta com dois dedos na vertical
- **THEN** a câmera inclina; o mapa não gira

### Requirement: Marcador da posição do usuário
O app SHALL acompanhar a posição pelo GPS do aparelho e mostrar um marcador nas cores do RecGO que se move de forma suave entre as leituras. A posição SHALL ficar só na memória do app, sem ser gravada no navegador (RF06, RNF04, HU07).

#### Scenario: Andar com o app aberto
- **WHEN** o GPS envia uma posição nova a 10 m da anterior
- **THEN** o marcador desliza até a posição nova, sem saltar

#### Scenario: Recarregar a página
- **WHEN** o usuário recarrega o app
- **THEN** nenhuma posição anterior está guardada no navegador

### Requirement: Cone de direção
Quando o navegador fornecer a direção da bússola, o marcador SHALL mostrar um cone de 60° apontando para onde o usuário está virado. No iPhone, o app SHALL pedir a permissão extra num toque do usuário. Sem direção, o cone SHALL ficar escondido (RF06).

#### Scenario: Aparelho com bússola
- **WHEN** o navegador envia leituras de orientação
- **THEN** o cone aparece e gira conforme o usuário vira o aparelho

#### Scenario: Sem bússola
- **WHEN** o navegador não fornece orientação ou a permissão é negada
- **THEN** o marcador aparece sem o cone

### Requirement: Anel de proximidade
Em volta do marcador, o app SHALL desenhar um círculo transparente de 80 m em escala real, com uma onda que pulsa do marcador até a borda (RF06, HU16).

#### Scenario: Zoom no mapa
- **WHEN** o usuário aproxima o mapa
- **THEN** o anel cresce na tela na mesma proporção do mapa, continuando a representar 80 m

### Requirement: Estados do monumento
Cada pin SHALL estar em um de três estados:
- **resgatado**: monumento nas conquistas de `GET /diario`, com check verde, mesmo dentro do raio;
- **acordado**: não resgatado, a até 80 m, e só o mais próximo nessa condição;
- **adormecido**: qualquer outro caso, com foto em preto e branco e "zzz" (RF06, HU07, HU16).

#### Scenario: Monumento adormecido
- **WHEN** o usuário está a 300 m de um monumento não resgatado
- **THEN** o pin aparece em preto e branco, com o balão "zzz", e o leitor de tela anuncia "{nome}, adormecido"

#### Scenario: Monumento acorda
- **WHEN** o usuário entra a 80 m de um monumento não resgatado
- **THEN** o pin fica colorido, maior e com halo dourado, o celular vibra [80, 40, 120] ms onde o navegador permitir e aparece o cartão "Oxe, você chegou!"

#### Scenario: Dois monumentos dentro do raio
- **WHEN** dois monumentos não resgatados estão a menos de 80 m
- **THEN** só o mais próximo fica acordado

#### Scenario: Monumento resgatado
- **WHEN** o monumento já está nas conquistas do usuário
- **THEN** o pin aparece colorido, com borda terracota e o check verde, mesmo dentro do raio

### Requirement: Cartão "Oxe"
Quando um monumento acordar, o app SHALL mostrar o cartão "Oxe, você chegou!" com o selo, "{monumento} acordou." e o botão "Ver história". Fechar o cartão SHALL escondê-lo até o próximo monumento acordar (RF06, HU16).

#### Scenario: Ver história pelo cartão
- **WHEN** o usuário toca em "Ver história" no cartão
- **THEN** o app abre a tela do monumento

#### Scenario: Fechar o cartão
- **WHEN** o usuário toca em "×"
- **THEN** o cartão some e só volta quando outro monumento acordar

### Requirement: Prévia do monumento
Tocar num pin SHALL abrir sobre o mapa uma bandeja com foto, cidade, nome, distância até o usuário e o aviso do estado, com o botão "Ver história". Tocar no mapa fora da bandeja SHALL fechá-la (RF06).

#### Scenario: Prévia de monumento adormecido
- **WHEN** o usuário toca no pin de um monumento a 820 m
- **THEN** a bandeja mostra "a 820 m de você" e o aviso de que o monumento está dormindo

#### Scenario: Prévia sem GPS
- **WHEN** o GPS está negado e o usuário toca num pin
- **THEN** a bandeja abre sem a distância, com o aviso "Dormindo sem GPS"

### Requirement: Centralizar em mim
O mapa SHALL ter o botão "Centralizar em mim", que traz a câmera de volta à posição do usuário (RF06, HU07).

#### Scenario: Depois de arrastar o mapa
- **WHEN** o usuário arrasta o mapa para outra área e toca em "Centralizar em mim"
- **THEN** a câmera volta ao marcador do usuário

### Requirement: Mapa sem GPS
Se a localização for negada ou estiver indisponível, o mapa SHALL continuar navegável, com todos os pins adormecidos e sem marcador, cone e anel. O app SHALL mostrar o cartão "Localização desligada" com o botão "Ativar localização" (RF06, HU07).

#### Scenario: GPS negado
- **WHEN** o usuário nega a permissão de localização
- **THEN** o mapa mostra os 14 pins adormecidos e o cartão "Localização desligada"

### Requirement: Barra de abas
As telas principais (Mapa, Missões, Álbum e Perfil) SHALL ter a barra de abas na base, com a aba atual destacada.

#### Scenario: Trocar de aba
- **WHEN** o usuário toca na aba Álbum
- **THEN** o app abre o Álbum e a aba Álbum fica ativa
