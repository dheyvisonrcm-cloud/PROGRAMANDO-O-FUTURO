# Spec Delta

## Purpose

Garante que a API aceite chamadas do novo site React e do ambiente de desenvolvimento, e que as mudanças do backend possam ser testadas localmente sem acesso ao banco de produção.

## ADDED Requirements

### Requirement: Origens do CORS configuráveis
A API SHALL aceitar chamadas do navegador apenas das origens listadas na variável de ambiente `CORS_ORIGINS` (separadas por vírgula). Sem a variável, SHALL aceitar o domínio do site antigo e `http://localhost:5173` (RNF01).

#### Scenario: Origem configurada
- **WHEN** `CORS_ORIGINS` contém o domínio do novo site e o navegador faz uma chamada a partir desse domínio
- **THEN** a resposta traz o cabeçalho `Access-Control-Allow-Origin` com esse domínio

#### Scenario: Origem não listada
- **WHEN** o navegador faz uma chamada a partir de um domínio que não está em `CORS_ORIGINS`
- **THEN** a resposta não traz o cabeçalho `Access-Control-Allow-Origin`

#### Scenario: Variável ausente
- **WHEN** a API sobe sem `CORS_ORIGINS`
- **THEN** ela aceita o domínio do site antigo e `http://localhost:5173`

### Requirement: Cidade na listagem de monumentos
`GET /monumentos` SHALL incluir em cada item o campo `cidade` ("Olinda" ou "Recife") e SHALL continuar sem o código do QR (RF06, RNF04).

#### Scenario: Listagem com cidade
- **WHEN** o app chama `GET /monumentos`
- **THEN** cada monumento traz `id_monumento`, `nome_monumento`, `descricao_monumento`, `pontos`, `latitude`, `longitude` e `cidade`, e nenhum traz `qrcode_hash`

### Requirement: Teste local da API com banco temporário
O repositório SHALL oferecer um jeito de subir a API localmente com um banco SQLite temporário, com dados mínimos de exemplo. Isso SHALL funcionar sem alterar a configuração de banco de produção e sem credenciais do Neon.

#### Scenario: Subir a API de teste
- **WHEN** o desenvolvedor sobe o servidor de teste local
- **THEN** a API responde em `http://localhost:8000` usando um arquivo SQLite temporário, com monumentos das duas cidades, missões, pílulas e perguntas de quiz de exemplo

#### Scenario: Teste de fumaça contra o servidor local
- **WHEN** o teste de fumaça da API roda contra o servidor de teste local
- **THEN** todos os fluxos do MVP (cadastro, login, visitante, resgate, missões, quiz bônus e modo demo) são verificados sem tocar no banco de produção
