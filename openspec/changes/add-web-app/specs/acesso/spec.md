# Spec Delta

## Purpose

Permite que a pessoa entre no RecGO com conta própria ou como visitante e mantenha o progresso vinculado a uma identidade que vem sempre do token, nunca do corpo da requisição.

## ADDED Requirements

### Requirement: Cadastro pelo app
O app SHALL permitir criar conta com nome, e-mail e senha de 6 a 72 caracteres, mostrando a dica "De 6 a 72 caracteres" com o estado válido ou inválido enquanto a pessoa digita. Depois do cadastro, o app SHALL entrar automaticamente e levar ao mapa (RF01, HU01).

#### Scenario: Cadastro válido
- **WHEN** a pessoa preenche nome, e-mail novo e senha de 8 caracteres e toca em "Criar conta"
- **THEN** a conta é criada, o app entra com ela e mostra o mapa

#### Scenario: Senha curta
- **WHEN** a senha tem 5 caracteres
- **THEN** a dica da senha fica em estado de erro e o botão "Criar conta" não envia o formulário

#### Scenario: E-mail já cadastrado
- **WHEN** a API responde 400 "E-mail já cadastrado no sistema."
- **THEN** o app mostra essa mensagem acima do botão

### Requirement: Login com e-mail e senha
O app SHALL permitir entrar com e-mail e senha e, com sucesso, SHALL levar ao mapa. Credenciais inválidas SHALL mostrar a mensagem da API. O campo de senha SHALL ter o botão de mostrar e ocultar (RF01, HU01).

#### Scenario: Login válido
- **WHEN** a pessoa entra com credenciais corretas
- **THEN** o token é guardado e o app mostra o mapa

#### Scenario: Credenciais inválidas
- **WHEN** a API responde 401 "E-mail ou senha incorretos."
- **THEN** o app mostra essa mensagem e continua na tela de login

### Requirement: Entrada como visitante
A API SHALL oferecer uma rota pública que cria um usuário marcado como visitante, de nome "Visitante", com um e-mail interno gerado a partir de um UUID e uma senha aleatória que ninguém vê. A rota SHALL devolver um token no mesmo formato do login (RF10, HU15).

#### Scenario: Criar visitante
- **WHEN** o app chama a rota de visitante
- **THEN** a API cria o usuário com `visitante = TRUE` e responde com `access_token` e os dados do usuário

#### Scenario: E-mail interno repetido
- **WHEN** o e-mail interno gerado já existe
- **THEN** a API gera outro e tenta de novo, sem devolver erro ao app

### Requirement: Botão "Entrar como visitante"
A tela de login SHALL ter o botão "Entrar como visitante", que entra sem preencher nenhum campo e leva ao mapa. O visitante SHALL poder resgatar, responder ao quiz e consultar o diário como um usuário cadastrado (RF10, HU15).

#### Scenario: Entrar sem cadastro
- **WHEN** a pessoa toca em "Entrar como visitante"
- **THEN** o botão mostra "Entrando como visitante…" e, em seguida, o app mostra o mapa

#### Scenario: Visitante usa o app
- **WHEN** um visitante resgata um monumento
- **THEN** o resgate funciona como para um usuário cadastrado

### Requirement: Validade da sessão
A sessão SHALL durar até 24 horas. Ao expirar, o usuário SHALL voltar ao login; um visitante que volta depois disso entra como um visitante novo (RF01, RF10).

#### Scenario: Sessão de 25 horas
- **WHEN** o usuário abre o app 25 horas depois de entrar
- **THEN** a primeira chamada privada é recusada e o app volta ao login com o aviso "Sessão expirada"

### Requirement: Sair
O perfil SHALL ter o botão "Sair", que apaga o token do navegador e volta ao login.

#### Scenario: Sair do app
- **WHEN** o usuário toca em "Sair"
- **THEN** o token é apagado e o app mostra a tela de login
