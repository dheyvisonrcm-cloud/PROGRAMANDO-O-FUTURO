# Proposta: add-web-app

## Por quê

O MVP do RecGO é apresentado à banca em 15/12/2026 e o cliente principal deixou de ser o front antigo em HTML (`frontend/`, que vira plano B) para ser um site React mobile-first (RNF01, RNF05). Hoje esse site não existe, e a API ainda não tem o que ele precisa: CORS para o novo domínio, a cidade dos monumentos, o visitante, a checagem de proximidade, os códigos curtos, o modo demo e o quiz bônus.

## O que muda

Organizado em 6 blocos. Cada bloco vira uma branch saindo de `dev` e uma PR para a `dev`; os blocos 1, 4 e 6 mexem em `backend/` ou `database/` e precisam da aprovação do autor do backend.

Quando cada bloco pode ir para `main`:
- o bloco 1 vai assim que for aprovado;
- do bloco 4 em diante, só depois de a migração rodar no Neon.

1. **Backend mínimo** (`feat/cors-e-cidade`)
   - CORS lido da variável de ambiente `CORS_ORIGINS` (lista separada por vírgula), com o site antigo e `http://localhost:5173` como padrão.
   - Campo `cidade` em `GET /monumentos`.
   - Servidor de teste local com SQLite temporário (`backend/servidor_sqlite.py`), sem alterar `database.py`, usado para testar todas as mudanças de backend deste change.
   - **Não depende de migração no Neon.** Depois de aprovado em `dev`, vai logo para `main` (PR de `dev` para `main`), para a API publicada aceitar o site novo.
2. **Base do `web/`** (`feat/web-base`)
   - Projeto Vite + React + TypeScript com as versões do `CLAUDE.md`, `tokens.css`, fonte, ícones como componentes, rotas, `src/api.ts`, contexto do usuário.
   - Tela "Acordando o servidor…", faixa "Sem conexão", PWA (`autoUpdate`, sem cache de API, sem modo offline) e deploy no Render Static Site.
3. **Telas do núcleo da demo** (`feat/telas-nucleo`): login, cadastro e visitante, mapa (MapLibre + OpenFreeMap, GPS, anel de 80 m, estados adormecido, acordado e resgatado, cartão "Oxe", "Centralizar em mim"), prévia, monumento (pílulas, camadas, desafio, favoritar e salvar), escanear QR (câmera e código digitado), recompensa e álbum.
4. **Backend do jogo** (`feat/backend-jogo`)
   - `POST /visitante` (RF10).
   - Resgate com latitude, longitude e precisão e checagem de 80 m + até 50 m de folga (RF11).
   - 150 pontos por monumento (RF04).
   - "Ver outra" sem repetir antes de ver todas (RF07).
   - `GET /` informando o modo demo, rota de resgate pelo id só com `DEMO_MODE` (RF13).
   - Lista de monumentos de cada missão em `GET /missoes` (RF08).
   - Script SQL de migração e, **por último**, a troca dos códigos por códigos curtos aleatórios (RF03), com a atualização manual do `banca.html` e a retirada dele do Git.
5. **Telas extras** (`feat/telas-extras`): missões, perfil (com o card "Visse?") e diário de exploração.
6. **Quiz bônus** (`feat/quiz-bonus`)
   - Adaptação de `quiz_monumento` (`opcao_d`, `id_narrativa_monumento`, `aprovada`), sem quebrar as rotas antigas.
   - Tabela `usuario_quiz` e rotas `GET /monumentos/{id}/quiz-bonus` e `POST /monumentos/{id}/quiz-bonus/responder`.
   - As 18 perguntas (`database/quiz.sql`, aprovadas pela equipe) e a tela do quiz.

Mudanças de contrato na API, todas compatíveis com o site antigo:
- os campos novos nas respostas são só acréscimos;
- `latitude`, `longitude` e `precisao` no resgate são opcionais no formato, mas, fora do modo demo, o servidor recusa o resgate sem posição. Isso afeta o site antigo, que não envia posição: ele continua funcionando como plano B na apresentação, onde o servidor roda com `DEMO_MODE`.

Fora deste change, por estarem fora do MVP: trilhas, lista e filtro "Perto de mim", avatar, modo offline, inglês e espanhol e "Reiniciar demo".

## Capacidades

### Capacidades novas

- `web-plataforma`: base do site (PWA, servidor acordando, sem conexão, sessão e tratamento de erros da API, área de toque e idioma).
- `acesso`: cadastro, login, entrada como visitante e expiração da sessão (RF01, RF10).
- `mapa-exploracao`: mapa, marcador do usuário, anel de proximidade, estados dos monumentos, prévia e centralizar (RF06).
- `conteudo-monumento`: pílulas de lore com camadas, desafio de observação, favoritar e salvar pílulas (RF07, RF09).
- `resgate-monumento`: leitura do QR, código digitado, validação anti-fraude, proximidade, pontos e recompensa (RF02, RF03, RF04, RF05, RF11).
- `progressao-jogador`: álbum de selos, missões, perfil, nível e diário (RF05, RF08, RF09).
- `quiz-bonus`: quiz de 3 perguntas com correção no servidor, bônus e selo "Conhecedor" (RF12).
- `modo-demo`: teleportar e simular leitura, só com o modo demo ligado no servidor (RF13).
- `api-acesso-web`: CORS configurável e testes locais da API com SQLite (RNF01).

### Capacidades alteradas

Nenhuma: `openspec/specs/` ainda está vazio.

## Impacto

- **Código novo:** `web/` inteiro e `backend/servidor_sqlite.py`.
- **Código alterado:**
  - `backend/main.py`, `schemas.py`, `models.py` e `testar_api.py`;
  - `database/`: `migracao_mvp_postgres.sql`, `quiz.sql` e o script de troca de códigos;
  - `banca.html`, que sai do Git e vai para o `.gitignore`.
- **Sem mudança:** `frontend/`, `database.py` e as versões das bibliotecas do backend.
- **Dependências:** as do front, fixadas no `CLAUDE.md`. No backend, nenhuma biblioteca nova.
- **Operação (fora do repositório, feita por quem tem acesso):**
  - rodar a migração e o `quiz.sql` no Neon e trocar os códigos;
  - configurar `CORS_ORIGINS`, `DEMO_MODE`, `RAIO_METROS` e `FOLGA_MAX_METROS` no Render da API;
  - criar o Render Static Site do `web/`, com a regra de rewrite e `VITE_API_URL`.
- **Risco de prazo:** 7 dias até a banca. Os blocos 1 a 4 são o caminho crítico da demo; os blocos 5 e 6 vêm depois.
