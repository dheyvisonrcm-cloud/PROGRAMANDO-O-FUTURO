# Tarefas: add-web-app

Cada bloco (seção numerada) vira uma branch saindo de `dev` e uma PR para a `dev`. A descrição da PR diz o que mudou, os RF/HU e como testar. Os blocos 1, 4 e 6 mexem em `backend/` ou `database/` e precisam da aprovação do autor do backend.

**Prioridade para a demo de 15/12:**
- **[NÚCLEO]**: essencial para a demo. São os blocos 1, 2 e 3 inteiros, as tarefas 4.1, 4.2, 4.3, 4.7, 4.8 e 4.11 e o fechamento (7.1).
- **[SE DER TEMPO]**: entra se o núcleo estiver pronto.

**Ordem de corte se atrasar** (cortar primeiro o item 1, depois o 2, e assim por diante):
1. bloco 6 (quiz bônus);
2. bloco 5 (missões, perfil e diário);
3. 4.12–4.13 (códigos curtos): a folha `banca.html` continua com os códigos antigos;
4. 4.5 (proximidade no servidor): o resgate não confere a distância, e o front continua exigindo o monumento acordado;
5. 4.6 (`excluir` em lista): a próxima camada pode repetir uma pílula já vista;
6. 4.9 (`monumentos` nas missões).

**Merge em `main`:**
- o bloco 1 vai para `main` assim que for aprovado, porque não depende de migração (tarefa 1.5);
- do bloco 4 em diante, `main` só recebe merge depois de a migração rodar no Neon (tarefa 4.11).

Antes de começar, confira que a tag `antes-do-mvp` existe (`git tag -l antes-do-mvp`). Em 08/12/2026, ela já existe.

**Teste do backend:**
1. Suba o servidor de teste com `python backend/servidor_sqlite.py`, que usa um SQLite temporário e não altera o `database.py`.
2. Em outro terminal, rode `python backend/testar_api.py http://localhost:8000`.

O Neon nunca é usado nos testes.

**Teste do front:**
- `npm run build` e `npm run lint` dentro de `web/`, sem erros;
- comparação com `design/prints/` em 360 × 640 e 412 × 915;
- teste no celular por `vite --host` com HTTPS ou pelo deploy.

## 1. Backend mínimo · branch `feat/cors-e-cidade`

- [x] 1.1 **[NÚCLEO]** Criar `backend/servidor_sqlite.py` conforme o D1 do design:
  - variáveis padrão de desenvolvimento;
  - troca de `database.engine` e `database.SessionLocal` por SQLite temporário antes de importar `main`;
  - cópia pelo ORM dos dados de `popular_mvp_postgres.sql`: 14 monumentos com os códigos antigos, cidade e coordenadas, 3 trilhas, 3 missões com os monumentos exigidos e brindes, mais 3 pílulas aprovadas de teste por monumento;
  - uvicorn em `localhost:8000`;
  - incluir `*.sqlite3` no `.gitignore`.

  Verificar: o servidor sobe sem `.env` do Neon e o `testar_api.py` atual passa inteiro contra ele, sem mudanças. (RNF01, RF01)
- [x] 1.2 **[NÚCLEO]** Ler as origens do CORS de `CORS_ORIGINS` (vírgulas, espaços ignorados), com padrão no site antigo e em `http://localhost:5173`. Documentar a variável num `backend/.env.example`, sem segredos.

  Verificar no servidor SQLite: `curl -i -H "Origin: http://localhost:5173" http://localhost:8000/` traz `access-control-allow-origin`; com `Origin: https://exemplo.com`, não traz. (RNF01, RF01)
- [x] 1.3 **[NÚCLEO]** Incluir `cidade` em `MonumentoMapa` (`schemas.py`).

  Verificar com uma checagem nova no `testar_api.py`: todo item de `GET /monumentos` tem `cidade` em `{"Olinda", "Recife"}` e nenhum tem `qrcode_hash`. (RF06, HU07)
- [x] 1.4 **[NÚCLEO]** Abrir a PR do bloco 1 com o passo a passo de teste local. Pedir ao autor do backend para configurar `CORS_ORIGINS` no Render da API, com o domínio do novo site quando existir.

  Verificar: a PR é aprovada e entra em `dev`. (RNF01)
- [x] 1.5 **[NÚCLEO]** Logo depois da aprovação, abrir a PR de `dev` para `main` com o bloco 1, sem esperar migração, e antes de qualquer PR do bloco 4 entrar em `dev`. O autor do backend aprova e a API é publicada.

  Verificar:
  - antes do merge, `git log main..dev` não mostra commits dos blocos 4 ou 6;
  - depois da publicação, `GET /monumentos` da API publicada traz `cidade`;
  - uma chamada com `Origin: http://localhost:5173` recebe `access-control-allow-origin`. (RNF01, RF06)

## 2. Base do `web/` · branch `feat/web-base`

- [x] 2.1 **[NÚCLEO]** Criar o projeto com `npm create vite@9.4.0 web -- --template react-ts`.
  - Instalar as versões do `CLAUDE.md`: `react-router`, `maplibre-gl`, `qr-scanner`, `vite-plugin-pwa`, `@vitejs/plugin-basic-ssl` (dev) e `vite-plugin-svgr`.
  - Criar `.nvmrc` (22) e `engines`, deixar `strict` ativo e versionar o `package-lock.json`.
  - Se houver conflito de versão, parar e avisar, sem `--legacy-peer-deps`.

  Verificar: `npm ci && npm run build && npm run lint` passam. (RNF01, RNF05)
- [ ] 2.2 **[NÚCLEO]** Montar a base visual:
  - copiar `design/tokens.css` para `web/src/estilos/tokens.css`, sem a seção "A SUBSTITUIR";
  - CSS global com Plus Jakarta Sans, fundo `--areia`, `env(safe-area-inset-*)`, regra de área de toque de 48 e `prefers-reduced-motion`;
  - copiar para `web/public/` as fotos, os selos, os rodapés, o logo e a ilustração do login, e para `web/src/assets/icones/` os ícones, com o svgr configurado.

  Verificar: uma página de teste mostra um ícone pintado por `currentColor`, a fonte certa e `/monumentos/1.jpg`. (RNF08, RNF05)
- [ ] 2.3 **[NÚCLEO]** Criar os componentes básicos de `design/componentes.md` §1–4, 6, 7 e 11:
  - Botão principal e secundário, com os estados normal, pressionado, desabilitado e carregando, e as variantes compacto e tracejado de demo;
  - Link de texto;
  - Campo de texto, com as variantes senha com olho e código com máscara;
  - Barra de abas, Barra de ação fixa e Aviso de estado.

  Verificar: uma tela de amostra temporária mostra todos os estados, comparados com `design/telas/01-login.html` e `05-monumento-olinda.html`, e as áreas de toque medem pelo menos 48 no DevTools. A amostra é apagada antes da PR. (RNF08, RNF05)
- [ ] 2.4 **[NÚCLEO]** Criar `src/api.ts`:
  - `fetch` com `VITE_API_URL`;
  - token em `localStorage`, enviado como `Authorization: Bearer`;
  - erro com `detail` virando uma exceção com a mensagem da API;
  - 401/403 em rota privada: limpar o token e avisar o app (evento);
  - falha de rede virando um erro "sem conexão";
  - funções tipadas para todas as rotas do D3 do design.
  - Criar também `web/.env.example`.

  Verificar contra o servidor SQLite: login errado mostra "E-mail ou senha incorretos." no console de teste. (RF01, HU01)
- [ ] 2.5 **[NÚCLEO]** Criar o contexto `sessao`:
  - token, perfil de `/usuarios/me`, conquistas de `/diario` e `demo_mode` de `GET /`;
  - `entrar`, `sair` e `recarregar`;
  - guarda das rotas privadas.
  - Montar as rotas do D7 com telas provisórias e a Barra de abas nas 4 telas principais.

  Verificar: sem token, `/album` vai para `/login`; com token inválido, a primeira chamada leva ao login com "Sessão expirada". (RF01, HU01)
- [ ] 2.6 **[NÚCLEO]** Criar a tela "Acordando o servidor…" (componentes §20), que chama `GET /` ao abrir, e a faixa "Sem conexão" (§19), com "Tentar de novo"/"Tentando…", ligada a `online`/`offline` e às falhas de rede do `api.ts`.

  Verificar:
  - com o servidor desligado, a tela de espera aparece e some quando ele sobe;
  - com o DevTools em "Offline", a faixa aparece. (RNF03, HU12)
- [ ] 2.7 **[NÚCLEO]** Configurar o PWA conforme o D9:
  - `autoUpdate`;
  - cache só de arquivos do site;
  - nenhuma regra para a API nem para os tiles;
  - manifest com ícone e `standalone`.
  - Configurar também o `basic-ssl` só no `npm run dev -- --host`.

  Verificar:
  - `npm run build`, e `dist/sw.js` não contém o host de `VITE_API_URL`;
  - no DevTools > Application, o manifest é válido;
  - no celular, "Adicionar à tela inicial" abre em tela cheia. (RNF05, RNF03, HU13)
- [ ] 2.8 **[NÚCLEO]** Criar o Render Static Site, junto com quem tem acesso ao Render:
  - Root `web`;
  - `npm ci && npm run build`;
  - publicar `dist`;
  - rewrite de `/*` para `/index.html`;
  - variável `VITE_API_URL`.
  - Incluir o domínio em `CORS_ORIGINS` da API.

  Verificar: no celular, o site abre em HTTPS, e recarregar em `/mapa` não dá "Not Found". (RNF01, RNF05, HU13)

## 3. Telas do núcleo da demo · branch `feat/telas-nucleo`

Os contratos usados aqui estão no D3 do design. O botão de visitante e os botões de demo só funcionam de ponta a ponta depois do bloco 4. Este bloco e o bloco 4 podem andar em paralelo.

- [ ] 3.1 **[NÚCLEO]** Criar a tela de Login (01):
  - ilustração, e-mail, senha com olho e erro da API acima do botão;
  - "Entrar" (que vira "Entrando…");
  - link "Criar conta" e aviso "Sessão expirada" quando vier do 401;
  - **completar depois do bloco 4 (4.2):** "Entrar como visitante" (que vira "Entrando como visitante…"), chamando `POST /visitante`. Antes da 4.2, o botão fica no layout, mas a ligação com a API e o teste ficam para depois.

  Verificar contra o servidor SQLite: login válido leva ao mapa; login inválido mostra a mensagem; comparar com `prints/01-login.png`. Depois da 4.2: "Entrar como visitante" leva ao mapa com um usuário novo. (RF01, RF10, HU01, HU15)
- [ ] 3.2 **[NÚCLEO]** Criar a tela de Cadastro (02):
  - nome, e-mail e senha com a dica "De 6 a 72 caracteres" em três estados;
  - o botão não envia com a senha fora da faixa;
  - depois de `POST /cadastrar`, entrar com `POST /login` e ir ao mapa.

  Verificar: cadastro novo chega ao mapa, e-mail repetido mostra "E-mail já cadastrado no sistema."; comparar com `prints/02-cadastro.png`. (RF01, HU01)
- [ ] 3.3 **[NÚCLEO]** Criar o contexto `localizacao`:
  - `watchPosition` com alta precisão;
  - estados `ativo`, `negado` e `indisponivel`;
  - suavização de 600 ms;
  - bússola, com permissão do iOS num gesto;
  - posição simulada para o teleporte;
  - nada gravado no navegador.
  - Criar também as funções de `geo.ts` (haversine, nível, distância formatada).

  Verificar:
  - com a simulação de sensores do DevTools, a posição muda de forma suave;
  - "Location: blocked" leva ao estado `negado`;
  - `localStorage` só contém o token. (RF06, RNF04, HU07)
- [ ] 3.4 **[NÚCLEO]** Montar o mapa base:
  - `public/mapa-estilo.json` gerado uma vez a partir do positron, com as cores `--mapa-*` e sem prédios 3D;
  - MapLibre sem rotação e com inclinação;
  - `fitBounds` inicial nos monumentos;
  - cabeçalho sobre o mapa com o logo, "Nível N" e "X pts".

  Verificar no celular: o mapa abre com as cores do RecGO, não gira, inclina com dois dedos e o topo mostra o nível certo para os pontos. Comparar com `prints/03-mapa.png`. (RF06, RF04, RNF08, HU07)
- [ ] 3.5 **[NÚCLEO]** Criar os pins dos monumentos (componentes §16):
  - foto, ponta, os três estados com `z-index` e `aria-label`;
  - regra do D4: acordado é o mais próximo não resgatado a até 80 m; resgatado vem das conquistas;
  - animações `zzz` e `anel-acordado` com versão reduced-motion.

  Verificar no servidor SQLite, com a posição simulada:
  - a 300 m, o pin fica adormecido;
  - a 50 m, acordado;
  - depois de resgatar, check verde;
  - com dois monumentos dentro de 80 m, só o mais próximo acorda. (RF06, HU07, HU16)
- [ ] 3.6 **[NÚCLEO]** Criar o marcador do usuário (§17), com o cone de 60° só quando houver direção, o anel de 80 m em GeoJSON e a onda em CSS. Criar o botão "Centralizar em mim" (§18), que no iOS também pede a permissão da bússola. Criar o cartão "Localização desligada" com "Ativar localização".

  Verificar:
  - no zoom, o anel acompanha a escala;
  - arrastar e tocar em "Centralizar" volta ao marcador;
  - com o GPS bloqueado, todos os pins ficam adormecidos e o cartão aparece. (RF06, HU07, HU16)
- [ ] 3.7 **[NÚCLEO]** Criar o cartão "Oxe" (§9): entra com `pop`, vibra `[80,40,120]` onde houver suporte, mostra "Ver história" e "×" (área de 48) e, depois de fechado, só volta quando outro monumento acordar.

  Verificar: com a posição simulada, entrar no raio mostra o cartão; fechar e sair e voltar ao mesmo monumento não o reabre; chegar a outro monumento reabre. (RF06, HU16)
- [ ] 3.8 **[NÚCLEO]** Criar a bandeja da Prévia (04) em `/mapa?m=<id>`:
  - foto, cidade, nome, distância ("a 820 m de você") ou o aviso "Dormindo sem GPS";
  - aviso de estado e "Ver história";
  - "Teleportar · modo demo" só com `demo_mode`, movendo a posição simulada com `flyTo`;
  - fecha ao tocar no mapa;
  - animação `subir`.

  Verificar: tocar num pin abre a prévia certa e tocar fora fecha; com `DEMO_MODE=true` no servidor SQLite, "Teleportar" acorda o monumento; com `false`, o botão não aparece. Comparar com `prints/04-previa.png`. (RF06, RF13, HU07, HU18)
- [ ] 3.9 **[NÚCLEO]** Criar a tela do Monumento (05/06): cabeçalho "‹ Mapa", arco com a foto, tag de cidade, nome, rodapé por cidade e a pílula atual com "Camada X de Y". "Próxima camada" envia `excluir` com todas as já vistas e recomeça depois de ver todas. O erro de conteúdo mostra "Tentar de novo".

  Verificar no servidor SQLite: 3 toques mostram as 3 variantes sem repetir. Com o backend antigo, só não repete a atual, o que é esperado até a tarefa 4.6. Comparar com `prints/05` e `06`. (RF07, HU08, HU14)
- [ ] 3.10 **[NÚCLEO]** Na tela do Monumento:
  - desafio de observação;
  - "Concluí o desafio", habilitado só com o monumento acordado, senão "Chegue perto para concluir";
  - aviso "Este selo já está no seu álbum" quando resgatado;
  - favoritar (POST/DELETE) e salvar pílula, com os ícones preenchidos conforme o diário.

  Verificar:
  - dormindo, o botão fica desabilitado; acordado, leva a `/monumento/:id/escanear`;
  - favoritar duas vezes alterna;
  - salvar a mesma pílula de novo não duplica no `GET /diario`. (RF02, RF07, RF09, HU11, HU16)
- [ ] 3.11 **[NÚCLEO]** Criar a tela Escanear QR (07):
  - fundo `--noite`, câmera traseira com `qr-scanner`, moldura e linha `scan` com `translateY`;
  - campo de código com a máscara `XXXX-XXXX`;
  - com o teclado aberto, o botão fica abaixo do campo (`visualViewport`);
  - aviso de câmera negada;
  - ao ler, pausa e envia o resgate com latitude, longitude e precisão; "Confirmando no local…";
  - erros da API no aviso escuro.

  Verificar no celular contra o servidor SQLite: um QR gerado com o código de teste resgata; câmera negada mostra o aviso e o campo; código inválido mostra a mensagem da API. Comparar com `prints/07-escanear-qr.png`. (RF02, RF03, RF11, HU02, HU03, HU04)
- [ ] 3.12 **[NÚCLEO]** Na tela Escanear QR:
  - levar todo resgate aceito à Recompensa, com os dados pelo `state`;
  - **completar depois do bloco 4 (4.8):** "Simular leitura · modo demo", só com `demo_mode`, chamando `POST /demo/resgatar/{id}`.

  Verificar: um resgate por QR ou por código leva à Recompensa. Depois da 4.8, no servidor SQLite com `DEMO_MODE=true`: "Simular leitura" leva à Recompensa; com `false`, o botão não aparece. (RF13, HU18)
- [ ] 3.13 **[NÚCLEO]** Criar a tela de Recompensa (08):
  - selo de 164 do `id_monumento` da resposta;
  - "+150 pontos", total, "Nível N" com a barra até o próximo e "Subiu de nível!";
  - missões concluídas (+200);
  - "Quiz bônus · +100 pontos" só se `GET /monumentos/{id}/quiz-bonus` responder 200;
  - "Voltar ao mapa", que recarrega perfil e conquistas;
  - sem `state`, redireciona ao mapa.

  Verificar: um resgate de 450 para 600 mostra "Subiu de nível!"; recarregar a página leva ao mapa; o conteúdo rola sem ficar escondido em 360 × 640. Comparar com `prints/08-recompensa.png`. (RF04, RF05, RF08, HU05, HU06, HU10)
- [ ] 3.14 **[NÚCLEO]** Criar a tela do Álbum (10): cabeçalho com "X de 14 selos" e grade de 14 selos, resgatados com arte e bloqueados com listras e cadeado. Tocar num resgatado abre o selo ampliado (184) com `pop` suave, que fecha com "×" ou tocando fora; `aria-label` em cada selo.

  Verificar: com 2 resgates no servidor SQLite, mostra "2 de 14 selos", 2 com arte e 12 bloqueados; o bloqueado não abre. Comparar com `prints/10-album.png`. (RF05, HU06)
- [ ] 3.15 **[NÚCLEO]** Verificar de ponta a ponta no celular, contra a API publicada ou o servidor SQLite com `--host`, o fluxo login → mapa → prévia → monumento → desafio → QR → recompensa → álbum, em 360 × 640 e 412 × 915. Corrigir o que divergir dos prints. (RF01, RF02, RF06, RF07, HU07, HU16)

**Ponto de checagem:** até 11/12, o ciclo login → mapa → monumento → QR → recompensa → álbum funciona de ponta a ponta.

## 4. Backend do jogo · branch `feat/backend-jogo`

- [ ] 4.1 **[NÚCLEO]** Criar `database/migracao_mvp_postgres.sql` com o script de `docs/modelo-de-banco.md` §5. O script já inclui `UPDATE monumentos SET pontos = 150`. Incluir em `models.py` a coluna `Usuario.visitante` e o padrão 150 em `Monumento.pontos`.
  - No servidor SQLite, os mesmos 14 monumentos da tarefa 1.1 passam a valer 150. Eles vêm do `popular_mvp_postgres.sql`, que usa 10 pontos.

  Atualizar a conta do `testar_api.py`:
  - o teste resgata 6 dos 14 monumentos e conclui as 3 missões;
  - antes era 6 × 10 + 3 × 200 = 660;
  - agora é 6 × 150 + 3 × 200 = 1500.

  Verificar: o servidor SQLite cria a coluna, os 14 monumentos têm 150 pontos, um resgate soma 150 e o teste passa com 1500. Revisar o SQL linha a linha contra o modelo. (RF04, RF10, HU05)
- [ ] 4.2 **[NÚCLEO]** Criar `POST /visitante`: e-mail `visitante-<uuid4hex>@recgo.local`, nome "Visitante", senha aleatória com hash, `visitante=TRUE` e nova tentativa se houver `IntegrityError`. Devolve `TokenResponse`.

  Verificar no `testar_api.py`: dois visitantes seguidos recebem tokens diferentes, `/usuarios/me` funciona e o visitante resgata um monumento. (RF10, HU15)
- [ ] 4.3 **[NÚCLEO]** Extrair a lógica do resgate para `_registrar_resgate(db, usuario, monumento)`, que cuida da conquista, dos pontos, do brinde, das missões e do commit com `IntegrityError` dentro de uma transação. Incluir `id_monumento` em `ResgateResponse`.

  Verificar no `testar_api.py`: os testes de resgate, duplicidade e missões continuam passando e a resposta traz `id_monumento`. (RF03, RF04, RF05, RF08, HU04, HU05)
- [ ] 4.4 **[SE DER TEMPO]** Normalizar o código recebido (maiúsculas, sem `-` e sem espaços) antes de buscar o monumento.

  Verificar no `testar_api.py`: um código de teste enviado com hífen e em minúsculas resgata; um código inexistente dá 404. (RF03, HU03, HU04)
- [ ] 4.5 **[SE DER TEMPO]** Implementar a proximidade (D4) com `RAIO_METROS` e `FOLGA_MAX_METROS`:
  - campos opcionais `latitude`, `longitude` e `precisao` em `ResgateQRCode`;
  - sem posição fora do demo, 400 "Ative a localização para resgatar.";
  - fora do limite, 400 com a distância aproximada;
  - a posição não é gravada nem registrada em log.

  No `testar_api.py`, os resgates passam a enviar as coordenadas do próprio monumento.

  Verificar no `testar_api.py` os casos da spec: 60 m com precisão 15 aceita; 110/40 aceita; 140/200 recusa; sem posição recusa. Fazer `grep` para confirmar que nenhum modelo tem latitude de usuário. (RF11, RNF04, HU04, HU16)
- [ ] 4.6 **[SE DER TEMPO]** Fazer `GET /monumentos/{id}/narrativa` aceitar `excluir` repetido (lista) e sortear entre as não excluídas, ou entre todas se não sobrar nenhuma.

  Verificar no `testar_api.py`:
  - `?excluir=a&excluir=b` devolve a terceira;
  - `?excluir=a` sozinho continua funcionando;
  - excluindo as 3, devolve alguma. (RF07, HU08)
- [ ] 4.7 **[NÚCLEO]** Implementar o modo demo:
  - `DEMO_MODE` lido do ambiente;
  - `GET /` com `demo_mode`;
  - com demo ligado, o resgate dispensa a checagem de distância (só vale se a 4.5 for feita).

  Verificar no `testar_api.py`, com o servidor nos dois modos, que `GET /` reflete a variável. Se a 4.5 for feita: com demo ligado, o resgate a 500 m é aceito; com demo desligado, é recusado. (RF13, RF11, HU18)
- [ ] 4.8 **[NÚCLEO]** Criar `POST /demo/resgatar/{id_monumento}` (login): 404 sem `DEMO_MODE`; com ele, usa `_registrar_resgate`.

  Verificar no `testar_api.py`: com demo desligado, 404; com demo ligado, resgata, e repetir dá 400. (RF13, HU18)
- [ ] 4.9 **[SE DER TEMPO]** Incluir `monumentos: list[int]` em `MissaoResponse` e no `listar_missoes_com_progresso`, com os exigidos nas missões `todos_monumentos` e lista vazia nas outras.

  Verificar no `testar_api.py`: a missão do Alto da Sé de teste traz os ids certos; "Explorador" traz `[]`. (RF08, HU10)
- [ ] 4.10 **[SE DER TEMPO]** Atualizar o `testar_api.py` com os testes das tarefas 4.2–4.9:
  - aceitar por argumento a URL e o modo demo esperado;
  - aceitar um arquivo local, fora do Git, com os códigos novos, para depois da troca;
  - documentar no topo como rodar contra o servidor SQLite.

  Verificar: o teste roda inteiro, sem falhas, nos dois modos do servidor SQLite. (RF03, RF10, RF11, RF13)
- [ ] 4.11 **[NÚCLEO]** Abrir a PR do bloco 4 para `dev`, depois de confirmar que o bloco 1 já está em `main` (tarefa 1.5). Entregar ao autor do backend, para fazer **antes** do merge de `dev` em `main`:
  - rodar `migracao_mvp_postgres.sql` no Neon;
  - configurar `DEMO_MODE` no Render, e também `RAIO_METROS` e `FOLGA_MAX_METROS` se a 4.5 tiver sido feita.

  Só depois disso abrir a PR de `dev` para `main`.

  Verificar: depois da migração e da publicação, `python backend/testar_api.py <URL da API>` passa contra a API publicada. (RF04, RF10, RF11, RF13)
- [ ] 4.12 **[SE DER TEMPO]** Criar `database/trocar_codigos.py` (D5): códigos de 8 caracteres com `secrets` e o alfabeto sem `0`, `O`, `1`, `I` e `L`, sem repetição, gravados em `qrcode_hash`, e CSV de correspondência num arquivo do `.gitignore`.

  Verificar contra o SQLite de teste: 14 códigos únicos, todos válidos no alfabeto, e o resgate com um código novo funciona. (RF03, HU04)
- [ ] 4.13 **[SE DER TEMPO]** **Último passo do RF03**, depois de todos os scripts de carga:
  1. o autor do backend roda `trocar_codigos.py` no Neon;
  2. editar `banca.html` à mão, trocando os 14 códigos antigos pelos novos no formato `XXXX-XXXX`, na mesma ordem e com os mesmos nomes;
  3. `git rm --cached banca.html` e incluí-lo no `.gitignore`.

  Verificar: escanear 1 QR da folha pelo app e confirmar o resgate; `git ls-files banca.html` não lista o arquivo. (RF03, HU02, HU04)

## 5. Telas extras · branch `feat/telas-extras`

- [ ] 5.1 **[SE DER TEMPO]** Criar a tela de Missões (11): as 3 missões com título, descrição, "+200 pontos", barra e "X de Y", o selinho "Concluída" e a lista dos monumentos exigidos (de `monumentos`), com check nos resgatados e toque levando a `/monumento/:id`.

  Verificar no servidor SQLite: com 2 de 3 resgatados, mostra "2 de 3" e os checks certos; o toque abre o monumento. Comparar com `prints/11-missoes.png`. (RF08, HU10)
- [ ] 5.2 **[SE DER TEMPO]** Criar a tela de Perfil (12): iniciais, nome, "Nível N", pontos e barra até o próximo nível; card "Visse?" com a última história salva e "Reler a história", ou o estado vazio com convite; "Diário de exploração"; "Sair".

  Verificar: com e sem história salva, o card muda; "Sair" apaga o token e vai ao login. Comparar com `prints/12-perfil.png`. (RF04, RF09, RF01, HU05, HU11)
- [ ] 5.3 **[SE DER TEMPO]** Criar a tela do Diário (13): abas Histórias, Favoritos e Conquistas (com cidade, data e missões concluídas), estados vazios e toque no item levando a `/monumento/:id`.

  Verificar no servidor SQLite: cada aba lista os itens de `GET /diario`; a aba vazia mostra a mensagem. Comparar com `prints/13-diario.png`. (RF09, HU11, HU12)
- [ ] 5.4 **[SE DER TEMPO]** Verificar no celular a navegação pelas 4 abas e o caminho Perfil → Diário → Monumento → voltar, em 360 × 640, com leitor de tela anunciando abas e itens. (RF08, RF09, HU10, HU12)

## 6. Quiz bônus · branch `feat/quiz-bonus`

- [ ] 6.1 **[SE DER TEMPO]** Incluir em `QuizMonumento` `opcao_d`, `id_narrativa_monumento` (FK, UNIQUE) e `aprovada`, e criar o modelo `UsuarioQuiz` com UNIQUE (usuário, monumento) e CHECK de acertos 2–3, iguais ao SQL de migração. Nos dados do servidor SQLite, criar 3 perguntas aprovadas num monumento e 1 não aprovada noutro.

  Verificar: o servidor SQLite sobe com as tabelas e os dados. (RF12, HU17)
- [ ] 6.2 **[SE DER TEMPO]** Nas rotas antigas, incluir a alternativa D quando existir e aceitar `^[ABCD]$` em `RespostaQuiz`, sem outra mudança.

  Verificar no `testar_api.py`: uma pergunta antiga, sem D, devolve 3 opções; uma com D devolve 4 e aceita "D". (RF12)
- [ ] 6.3 **[SE DER TEMPO]** Criar `GET /monumentos/{id}/quiz-bonus` (D3):
  - exige login e resgate (403 sem ele);
  - só perguntas com pílula e `aprovada`, na ordem da variante;
  - 404 se não houver 3;
  - nunca envia `resposta_correta` nem `dica`;
  - traz `ja_conhecedor`.

  Verificar no `testar_api.py`: sem resgate dá 403; o monumento sem quiz aprovado dá 404; o JSON não contém `resposta_correta` nem `dica`. (RF12, HU17)
- [ ] 6.4 **[SE DER TEMPO]** Criar `POST /monumentos/{id}/quiz-bonus/responder`:
  - exige exatamente as 3 perguntas, com A–D, senão 400;
  - correção no servidor;
  - com ≥ 2 acertos, grava `usuario_quiz` e +100 numa transação, tratando `IntegrityError` como "já conhecedor" (0 pontos);
  - resposta sem as alternativas corretas.

  Verificar no `testar_api.py`:
  - 1 acerto: nada gravado;
  - 2 acertos: +100;
  - repetir aprovado: 0 pontos;
  - envio incompleto: 400;
  - a conquista do monumento continua intacta. (RF12, HU17)
- [ ] 6.5 **[SE DER TEMPO]** Incluir `conhecedor: list[int]` em `GET /diario`.

  Verificar no `testar_api.py`: depois da aprovação, o id do monumento aparece em `conhecedor`. (RF12, HU17)
- [ ] 6.6 **[SE DER TEMPO]** Criar `database/quiz.sql` com as 18 perguntas (D11): 3 por monumento (ids 1, 2, 3, 6, 7 e 8), uma por pílula de `narrativas.sql`, 4 alternativas e `aprovada = FALSE`, localizando a pílula por `id_monumento` e `variante`. Incluir no fim o `UPDATE` de aprovação comentado.

  Verificar: o script roda sem erro num Postgres local ou é revisado linha a linha contra o modelo, e cada resposta correta sai do texto da pílula correspondente. (RF12, HU17)
- [ ] 6.7 **[SE DER TEMPO]** Criar a tela do Quiz (09) em `/monumento/:id/quiz`:
  - "Pergunta X de 3" com traços;
  - 4 alternativas; a escolhida fica marcada e as outras bloqueiam;
  - "Próxima pergunta" e, na terceira, "Ver resultado", que vira "Conferindo…" e envia as 3 juntas;
  - "×" volta à Recompensa ou ao mapa.

  Verificar no servidor SQLite: só uma escolha por pergunta, e o envio acontece uma única vez, no fim. Comparar com `prints/09-quiz-bonus.png`. (RF12, HU17)
- [ ] 6.8 **[SE DER TEMPO]** Criar o resultado do Quiz: as 3 perguntas com "Acertou"/"Errou" ("Arretado! Acertou." / "Visse? Não foi dessa vez.") sem revelar a certa. Com ≥ 2, "+100 pontos" e o selo "Conhecedor"; com menos, "Visse? Quase. Tenta de novo." com "Refazer quiz" e "Voltar ao mapa". Refazer recomeça sem marcações.

  Verificar: os três caminhos (aprovado, reprovado com refazer, já conhecedor com 0 pontos). (RF12, HU17)
- [ ] 6.9 **[SE DER TEMPO]** No selo ampliado do Álbum, mostrar a indicação "Conhecedor" nos monumentos de `conhecedor`.

  Verificar: depois de passar no quiz no servidor SQLite, o selo ampliado mostra "Conhecedor"; nos outros, não aparece. (RF12, HU17)
- [ ] 6.10 **[SE DER TEMPO]** Abrir a PR do bloco 6 e entregar ao autor do backend para fazer no Neon:
  1. rodar `quiz.sql`;
  2. a equipe revisa e aprova as perguntas com o `UPDATE`.

  Verificar contra a API publicada: o quiz de um dos 6 monumentos devolve 3 perguntas, e o `testar_api.py` passa. (RF12, HU17)

## 7. Fechamento para a banca

- [ ] 7.1 **[NÚCLEO]** Na véspera da banca:
  - merge de `dev` em `main`, depois de confirmar que a migração já rodou no Neon, e também a troca de códigos se a 4.13 tiver sido feita;
  - API publicada com `DEMO_MODE=true`;
  - teste no celular Android e no iPhone do fluxo completo, com os QR da folha `banca.html`, "Teleportar" e "Simular leitura", e o plano B (`frontend/`) resgatando;
  - criar a tag `v1.0-banca`.

  Verificar: o roteiro da demo é executado sem erros nos dois celulares. (RF13, HU18, RNF05)

## Acompanhamento do fluxo

- Arquivar a change (`openspec archive add-web-app`) depois de o bloco 7 estar concluído e as PRs aprovadas.
