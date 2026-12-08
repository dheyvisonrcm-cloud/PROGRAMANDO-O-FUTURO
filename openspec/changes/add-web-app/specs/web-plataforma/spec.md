# Spec Delta

## Purpose

Define o comportamento transversal do site RecGO no celular: como ele é aberto e instalado, como lida com o servidor dormindo, a falta de conexão, a sessão e os erros da API, e as regras de idioma e de toque válidas em todas as telas.

## ADDED Requirements

### Requirement: Site mobile-first em HTTPS
O app SHALL ser um site servido em HTTPS e aberto no navegador do celular (Android e iPhone), sem instalação. Toda a interface SHALL estar em português do Brasil e SHALL ocupar 100% da largura da tela, respeitando as áreas seguras do aparelho (RNF05, RNF07).

#### Scenario: Abrir pelo link
- **WHEN** o usuário abre o endereço do site no navegador do celular
- **THEN** o app carrega em HTTPS, em português, ocupando a largura da tela, sem pedir instalação

#### Scenario: Atualizar a página numa rota interna
- **WHEN** o usuário recarrega o navegador ou abre um link direto para uma tela interna (por exemplo, `/mapa`)
- **THEN** o app abre aquela tela, e não uma página "Not Found"

### Requirement: Adicionar à tela inicial sem modo offline
O app SHALL poder ser adicionado à tela inicial como PWA, com ícone, abrindo em tela cheia. O app SHALL guardar em cache só os arquivos do próprio site e nunca respostas da API. Depois de uma publicação nova, SHALL passar a usar a versão nova sem ação do usuário (RNF03, RNF05).

#### Scenario: Abrir pelo ícone
- **WHEN** o usuário adiciona o app à tela inicial e o abre pelo ícone
- **THEN** o app abre em tela cheia, sem a barra de endereço

#### Scenario: API nunca vem do cache
- **WHEN** o app faz qualquer chamada à API
- **THEN** a resposta vem do servidor, nunca de um cache do app

#### Scenario: Versão nova publicada
- **WHEN** uma versão nova do site é publicada e o usuário abre o app de novo
- **THEN** o app passa a rodar a versão nova sem que o usuário precise limpar dados

### Requirement: Aviso de servidor acordando
Ao abrir, o app SHALL chamar `GET /` da API e, enquanto não houver resposta, SHALL mostrar a tela "Acordando o servidor…" com a explicação de que a primeira vez do dia pode levar até 1 minuto. A tela SHALL sumir sozinha quando a API responder.

#### Scenario: Servidor dormindo
- **WHEN** o app abre e a API demora a responder
- **THEN** aparece a tela "Acordando o servidor…" com o spinner, e ela some quando `GET /` responde

#### Scenario: Servidor já acordado
- **WHEN** o app abre e `GET /` responde logo
- **THEN** o app segue para a tela inicial sem deixar a tela de espera visível por mais que um instante

### Requirement: Aviso de falta de conexão
Sem internet, o app SHALL mostrar a faixa "Sem conexão" sobre a tela atual, com o botão "Tentar de novo", e SHALL informar que é preciso estar conectado. O app não SHALL oferecer nenhuma função offline (RNF03, HU12).

#### Scenario: Conexão cai
- **WHEN** o aparelho perde a internet ou uma chamada à API falha por falta de rede
- **THEN** aparece a faixa "Sem conexão" com "Tentar de novo"

#### Scenario: Tentar de novo
- **WHEN** o usuário toca em "Tentar de novo" e a conexão voltou
- **THEN** a faixa some e a tela recarrega os dados

### Requirement: Mensagens de erro da API
Quando a API responder com erro no formato `{"detail": "..."}`, o app SHALL mostrar ao usuário o texto de `detail`, num aviso anunciado a leitores de tela.

#### Scenario: Erro com detalhe
- **WHEN** a API responde 400 com `{"detail": "Você já resgatou os pontos deste monumento anteriormente!"}`
- **THEN** o app mostra exatamente essa mensagem

### Requirement: Sessão por token
O app SHALL guardar o token de acesso no navegador e enviá-lo como `Authorization: Bearer <token>` nas rotas privadas. Se uma rota privada responder 401 ou 403, o app SHALL apagar o token e voltar à tela de login, avisando que a sessão expirou (RF01).

#### Scenario: Token expirado
- **WHEN** uma chamada privada responde 401
- **THEN** o token é apagado e o usuário vai para o login com o aviso "Sessão expirada"

#### Scenario: Tela privada sem login
- **WHEN** alguém sem token abre uma tela privada (por exemplo, `/album`)
- **THEN** o app leva à tela de login

### Requirement: Área de toque mínima
Todo elemento tocável SHALL ter área de toque de no mínimo 48 × 48 px, sem mudar o tamanho visual do desenho, e SHALL haver pelo menos 8 px entre áreas vizinhas.

#### Scenario: Botão de ícone pequeno
- **WHEN** o usuário toca até 8 px fora do círculo visível do botão "×" do cartão "Oxe"
- **THEN** o toque fecha o cartão

### Requirement: Movimento reduzido
Com a preferência do sistema `prefers-reduced-motion: reduce`, as animações SHALL seguir a coluna "Com reduced-motion" de `design/componentes.md`: animações em loop paradas ou ocultas e voos de câmera trocados por saltos.

#### Scenario: Preferência ligada
- **WHEN** o aparelho tem "reduzir movimento" ligado e o mapa mostra um pin adormecido
- **THEN** o "zzz" aparece parado, sem animação
