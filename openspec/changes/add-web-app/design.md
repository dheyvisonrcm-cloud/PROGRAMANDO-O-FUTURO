# Design: add-web-app

## Contexto

Motivação e escopo em `proposal.md`; comportamento em `specs/`. O que restringe a solução:

- **Backend atual (`backend/main.py`):**
  - CORS fixo no domínio do site antigo;
  - `GET /monumentos` sem `cidade` (a coluna existe no modelo);
  - resgate só com `qrcode_hash`, sem proximidade;
  - `GET /monumentos/{id}/narrativa` aceita só um `excluir`;
  - não existem visitante, modo demo nem as rotas do quiz bônus;
  - `geo.py` já tem a distância de Haversine.
- **`database.py` conecta no Postgres ao ser importado.** O `main.py` roda `create_all` na importação e o `int(DB_PORT)` quebra sem a variável. Não pode ser alterado, e quem vai implementar não tem acesso ao Neon.
- **Front:**
  - stack e versões fixadas no `CLAUDE.md`;
  - sem Redux, TanStack Query ou biblioteca de componentes;
  - sem framework de teste no stack: a verificação do front é `npm run build`, o linter e o teste no celular.
- **Prazo:** 7 dias. A ordem dos blocos 1 → 2 → 3 ∥ 4 → 5 → 6 põe a demo de pé primeiro.

## Objetivos e fora de escopo

**Objetivos:**
- contratos de API definidos antes, para os blocos 3 e 4 andarem em paralelo;
- todo backend testável localmente com SQLite;
- nenhuma quebra no site antigo, a não ser o resgate sem posição fora do modo demo (ver Riscos).

**Fora de escopo:**
- testes automatizados do front;
- agrupamento (cluster) de pins;
- animação do selo entrando na Recompensa (pendência 8 do design);
- unificar os três cabeçalhos num componente só (pendência 9);
- gravar o selo "Conhecedor" como brinde: ele é a linha de `usuario_quiz`.

## Decisões

### D1. Teste do backend com SQLite sem tocar em `database.py`
O arquivo novo `backend/servidor_sqlite.py` faz o seguinte, nesta ordem:
1. define `DB_PORT` e um `SECRET_KEY` de desenvolvimento quando faltam;
2. importa `database` e troca `database.engine` e `database.SessionLocal` por um engine SQLite num arquivo temporário (`check_same_thread=False`);
3. só então importa `main`. Como o `main` faz `from database import engine` e o `get_db` lê `SessionLocal` na chamada, o `create_all` e as sessões usam o SQLite;
4. grava pelo ORM uma cópia dos dados de `popular_mvp_postgres.sql`:
   - os 14 monumentos, com nome, cidade, coordenadas e os **mesmos códigos antigos** (`OLI_CATEDRAL_SE`…), que o `testar_api.py` já usa;
   - as 3 trilhas e as 3 missões com os monumentos exigidos;
   - os brindes;
   - 3 pílulas aprovadas por monumento, com texto curto de teste;
   - a partir do bloco 6, 3 perguntas RF12 aprovadas num monumento e 1 não aprovada;
5. sobe o uvicorn em `localhost:8000`.

Os testes ficam no `testar_api.py` existente, que usa `requests`, já presente em `requirements-dev.txt`, e ganha as verificações novas.

- *Alternativa descartada:* `TestClient` do FastAPI. Ele exige `httpx`, uma biblioteca nova.
- *Alternativa descartada:* uma variável `DATABASE_URL` no `database.py`, que foi proibida.
- *Depois da proximidade (bloco 4):* o `testar_api.py` envia, em cada resgate, as coordenadas do próprio monumento, fixas no script a partir do `popular_mvp_postgres.sql`. Depois da troca de códigos no Neon, o teste contra a API publicada precisa dos códigos novos, passados por arquivo local fora do Git.
- *Limite:* o SQLite não reproduz a concorrência do Postgres. A trava simultânea é coberta pelo `UNIQUE` e pelo `IntegrityError`, que já existem.

### D2. Configuração por variáveis de ambiente
| Variável | Padrão | Uso |
| --- | --- | --- |
| `CORS_ORIGINS` | `https://programando-o-futuro-1.onrender.com,http://localhost:5173` | Origens aceitas |
| `DEMO_MODE` | `false` | Liga o resgate pelo id e desliga a checagem de distância |
| `RAIO_METROS` | `80` | Raio de proximidade |
| `FOLGA_MAX_METROS` | `50` | Teto da folga pela precisão |

`GET /` passa a devolver `{"status", "mensagem", "demo_mode": bool}`, com acréscimo só de campo.

### D3. Contratos da API (acréscimos)
- `GET /monumentos`: inclui `cidade`.
- `GET /monumentos/{id}/narrativa?excluir=1&excluir=2`: `excluir` passa a ser uma lista. Uma chamada antiga, com um único `excluir`, continua funcionando igual. Se todas as pílulas forem excluídas, sorteia entre todas.
- `POST /visitante`: sem corpo; devolve `TokenResponse`.
- `POST /conquistas/resgatar`:
  - corpo `{qrcode_hash, latitude?, longitude?, precisao?}`. Fora do modo demo, sem latitude e longitude, a API responde 400 "Ative a localização para resgatar.";
  - fora do raio, responde 400 com uma mensagem que diz a distância aproximada;
  - a resposta ganha `id_monumento`.
- `POST /demo/resgatar/{id_monumento}`: só com `DEMO_MODE`; senão, 404. Reaproveita a mesma função interna de resgate.
- `GET /missoes`: cada item ganha `monumentos: int[]`.
- `GET /monumentos/{id}/quiz-bonus` (login):
  - resposta `{id_monumento, ja_conhecedor, perguntas: [{id_quiz, pergunta, opcoes: [{letra, texto}×4]}]}`, na ordem da variante da pílula;
  - 403 sem resgate; 404 sem 3 perguntas aprovadas.
- `POST /monumentos/{id}/quiz-bonus/responder` (login):
  - corpo `{respostas: [{id_quiz, resposta: "A".."D"}×3]}`;
  - resposta `{resultado: [{id_quiz, correta}], acertos, aprovado, pontos_ganhos, total_pontos_atual}`.
- `GET /diario`: ganha `conhecedor: int[]` (ids de monumento).
- Rotas antigas do quiz: incluem D quando existir; `RespostaQuiz` aceita `^[ABCD]$`.

A lógica do resgate sai de dentro da rota para uma função `_registrar_resgate(db, usuario, monumento)`, usada pela rota normal e pela demo. Assim pontos, brinde e missões ficam numa transação só, sem duplicar código.

### D4. Proximidade
`distancia <= RAIO_METROS + min(max(precisao or 0, 0), FOLGA_MAX_METROS)`. A posição só existe como variável local da requisição e não é registrada em log.

No front, o "acordado" usa só o raio de 80 m, sem folga. A folga vale só no servidor, para o app nunca prometer um resgate que o servidor recusaria; o servidor é mais tolerante.

### D5. Códigos curtos por último
O script `database/trocar_codigos.py`:
- gera os códigos com `secrets` e o alfabeto do modelo de banco;
- atualiza `monumentos.qrcode_hash`;
- escreve a correspondência num CSV fora do Git (`database/codigos_banca.csv`, no `.gitignore`).

A normalização do código (`upper`, sem `-` e sem espaços) entra no bloco 4 antes da troca e funciona também com os códigos antigos. Por exemplo, `OLI_CATEDRAL_SE` continua igual, porque só hífen e espaço são removidos. O script roda no Neon por quem tem acesso e é o último passo do bloco 4; depois vem a edição manual do `banca.html` e o `git rm --cached`.

### D6. Migração do banco
- `database/migracao_mvp_postgres.sql`: copiado do `docs/modelo-de-banco.md`.
- `models.py` ganha as colunas e a tabela correspondentes, para o `create_all` do SQLite e do Neon ficarem iguais.

Ordem no Neon, feita pelo autor do backend:
1. migração (blocos 4 e 6 juntos, num arquivo só);
2. troca de códigos, no fim do bloco 4;
3. `quiz.sql`, no bloco 6, que localiza as pílulas por `id_monumento` e `variante`;
4. aprovação das perguntas.

**O que pode ir para `main` e quando:**
- **Bloco 1** (CORS e `cidade`): não depende de migração. A coluna `cidade` já existe no Neon e o CORS é só configuração. Vai para `main` assim que for aprovado em `dev`, para a API publicada aceitar o site novo.
- **Do bloco 4 em diante:** o código não pode ir para `main` antes de a migração rodar, porque `visitante` e as colunas novas não existiriam no Neon.
- **Cuidado com a ordem em `dev`:** o `main` só recebe merge de `dev` (regra do `CLAUDE.md`). Por isso, o merge de `dev` em `main` do bloco 1 precisa acontecer antes de qualquer PR do bloco 4 entrar em `dev`. Os blocos 2 e 3 mexem só em `web/` e não mudam a API; podem estar em `dev` nesse merge sem risco.

### D7. Estrutura do `web/`
```
web/src/
  api.ts                 fetch + Bearer + erro {detail} + 401/403
  sessao.tsx             contexto: token, perfil (/usuarios/me), conquistas (/diario), demo_mode
  localizacao.tsx        contexto: watchPosition, bússola, posição simulada (teleporte)
  geo.ts                 haversine, nível, formatação de distância e código
  estilos/tokens.css     cópia de design/tokens.css (sem a seção "A SUBSTITUIR")
  componentes/           Botao, Campo, Aviso, BarraAbas, BarraAcao, Selo, Pin, Cabecalho, FaixaSemConexao, TelaAcordando
  telas/                 Login, Cadastro, Mapa (+ Previa), Monumento, EscanearQR, Recompensa, QuizBonus, Album, Missoes, Perfil, Diario
web/public/
  monumentos/<id>.jpg, selos/<id>.png, rodapes/, marca/, mapa-estilo.json
```
- **Rotas:** `/login`, `/cadastro`, `/mapa` (com `?m=<id>` para a Prévia), `/monumento/:id`, `/monumento/:id/escanear`, `/monumento/:id/recompensa`, `/monumento/:id/quiz`, `/album`, `/missoes`, `/perfil`, `/diario`. As privadas ficam dentro de um guarda que redireciona para `/login`.
- **Estado:** dois contextos (`sessao` e `localizacao`). O `CLAUDE.md` pede "um `useContext`" para o usuário. A localização fica separada porque atualiza a cada leitura do GPS e não deve redesenhar as telas que não usam posição.
- **Imagens por id** em `public/`, porque o id vem da API em tempo de execução.
- **Ícones** via `vite-plugin-svgr`, a partir de cópias de `design/assets/icones/`.
- **Recompensa:** os dados vão pelo `state` do React Router. Sem state, por exemplo ao recarregar, a tela redireciona ao mapa (spec "Recarregar a recompensa").

### D8. Mapa
- **Estilo:** `positron` do OpenFreeMap baixado uma vez e recolorido com as cores `--mapa-*` em `public/mapa-estilo.json`. Sem camada de prédios 3D; `dragRotate` e `touchZoomRotate.disableRotation()`; `maxPitch` padrão.
- **Pins e marcador:** `Marker` HTML (pins com `anchor: 'bottom'`).
- **Anel de 80 m:** fonte GeoJSON com um polígono de 64 pontos, atualizada só quando a posição muda; a onda é feita em CSS no marcador.
- **Suavização:** interpolação de 600 ms com `requestAnimationFrame` entre a posição anterior e a nova.
- **Bússola:** `deviceorientationabsolute` ou `webkitCompassHeading`. No iOS, `DeviceOrientationEvent.requestPermission()` é pedido no primeiro toque em "Centralizar em mim", que é um gesto do usuário.
- **Pins sobrepostos** (pendência 6): o enquadramento inicial é feito com `fitBounds` nos monumentos de cada cidade. O pin acordado tem `z-index` maior. Não há cluster.

### D9. PWA
`vite-plugin-pwa` com:
- `registerType: 'autoUpdate'`;
- `workbox.globPatterns` só de `js, css, html, svg, png, jpg, webp, json, woff2`;
- fotos (`monumentos/`) e selos (`selos/`) fora do precache (`globIgnores`), para não pesar nos dados móveis na primeira visita;
- `navigateFallback: 'index.html'`, que só serve para o site e não é página offline;
- nenhum `runtimeCaching` para a origem de `VITE_API_URL`, nem para os tiles do OpenFreeMap;
- manifest com `display: 'standalone'`, ícone do logo e `theme_color` `--terracota`.

Verificação: `dist/sw.js` não contém o host da API.

### D10. Leitura de QR
`qr-scanner` com `preferredCamera: 'environment'`. O conteúdo lido é o próprio código; a normalização é feita no servidor. Ao ler, o scanner pausa até a resposta, para não mandar o mesmo resgate duas vezes.

### D11. Perguntas do quiz (`database/quiz.sql`)
São 18 perguntas, 3 por monumento das missões (ids 1, 2, 3, 6, 7 e 8), uma por pílula de `narrativas.sql`. São inseridas com `aprovada = FALSE`; a equipe aprova com um `UPDATE` depois de revisar. Seguindo o RF12, as perguntas são geradas por IA a partir das pílulas e passam por revisão humana obrigatória.

## Riscos e compromissos

- **[Site antigo sem posição]** Fora do modo demo, o resgate do plano B é recusado. → Na banca, o servidor roda com `DEMO_MODE=true`, e o plano B funciona. Em produção sem demo, o site antigo deixa de resgatar, o que o RF11 exige.
- **[Ordem do Neon]** Código dos blocos 4 e 6 em `main` antes da migração quebra a API no ar. → Do bloco 4 em diante, `main` só recebe o merge depois de a migração rodar (tarefa 4.11). O bloco 1 não tem essa restrição.
- **[Bloco 4 entrar em `dev` antes do merge do bloco 1 em `main`]** Nesse caso, o `dev` já teria código que depende da migração. → O merge do bloco 1 em `main` (tarefa 1.5) vem antes de qualquer PR do bloco 4 entrar em `dev`.
- **[Sem acesso ao Neon]** A migração, o `quiz.sql` e a troca de códigos dependem do autor do backend. → Essas tarefas estão marcadas como "operação" e são entregues como scripts prontos e testados no SQLite.
- **[GPS impreciso na demo]** → Teleporte e "Simular leitura".
- **[iPhone sem bússola até permissão]** → O cone fica escondido até o toque; o resto funciona.
- **[SQLite ≠ Postgres]** Tipos `Numeric` e `CHECK` se comportam um pouco diferente. → A migração SQL é revisada à parte e o teste de fumaça roda também contra a API publicada depois da migração.
- **[Prazo]** → Os blocos 5 e 6 podem ficar para depois sem quebrar a demo: o botão do quiz só aparece se a rota responder.

## Plano de implantação

1. Bloco 1:
   - merge em `dev` e, logo em seguida, PR de `dev` para `main`, antes de qualquer PR do bloco 4 entrar em `dev`;
   - o autor do backend configura `CORS_ORIGINS` no Render da API (com o domínio do novo site) e a API é publicada;
   - não depende de migração.
2. Bloco 2: criar o Render Static Site do `web/`:
   - Root Directory `web`;
   - `npm ci && npm run build`;
   - publicar `dist`;
   - rewrite de `/*` para `/index.html`;
   - variável `VITE_API_URL`.
3. Blocos 3 e 4: rodar a migração no Neon. Só depois disso fazer o merge de `dev` em `main` e publicar a API com `DEMO_MODE` conforme o ambiente. A partir daqui, todo merge em `main` exige a migração já feita.
4. Troca de códigos (último passo do bloco 4), `banca.html` e teste de 1 QR.
5. Bloco 6: rodar `quiz.sql`; a equipe aprova as perguntas. O `quiz.sql` localiza as pílulas por `id_monumento` e `variante`, e não pelo código do QR, por isso funciona antes ou depois da troca.
6. Véspera da banca: merge de `dev` em `main`, teste no celular e tag `v1.0-banca`.

**Volta atrás:** a tag `antes-do-mvp` e o `frontend/` intocado são o plano B. As mudanças de banco são só acréscimos; os códigos antigos ficam no CSV de correspondência, caso seja preciso voltar.

## Perguntas em aberto

- Domínio final do Render Static Site, que entra em `CORS_ORIGINS` sem mudar o código.
- Direitos de uso e crédito das fotos dos monumentos (pendência 2 do design), que não afetam o código.
