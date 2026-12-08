# RecGO

App web de turismo e exploração cultural de **Recife e Olinda**, no estilo Pokémon GO: o visitante vê os monumentos no mapa, caminha até eles, lê pílulas de história, faz um desafio de observação, escaneia o QR Code do local e ganha pontos, selos e missões. Projeto do programa do CESAR; **MVP apresentado à banca em 15/12/2026**.

## Documentos (leia antes de implementar)

- `docs/visao-do-produto.md`: a necessidade e o produto.
- `docs/requisitos.md`: RF01 a RF13 e RNF01 a RNF08. **É a fonte da verdade do escopo.**
- `docs/historias-de-usuario.md`: HU01 a HU18, com critérios de aceitação.
- `docs/modelo-de-banco.md`: tabelas, diagrama e o SQL de migração do MVP.
- `design/README.md`: as 13 telas de referência, o fluxo, os monumentos reais e as decisões em aberto do design.
- `design/componentes.md`: componentes, estados, medidas e animações.

Não invente funcionalidades fora dos requisitos. Se algo não estiver nos documentos, pergunte antes.

O `README.md` da raiz está desatualizado e descreve a versão anterior. Em caso de conflito, vale este arquivo e a pasta `docs/`. Não use o README como referência do front-end.

## Estrutura do repositório

| Pasta | O que é |
| --- | --- |
| `backend/` | API FastAPI (Python) publicada no Render |
| `database/` | Scripts SQL (PostgreSQL no Neon) |
| `frontend/` | Front antigo em HTML. **Não editar**: fica como plano B da demo |
| `web/` | **Novo front-end em React** (a criar) |
| `design/` | Handoff do Claude Design: telas, prints, assets, `tokens.css`, `componentes.md` |
| `docs/` | Documentos do produto |
| `openspec/` | Especificações e changes (SDD com OpenSpec) |

## Stack do novo front-end (`web/`)

- Vite + React + TypeScript (strict).
- React Router para as telas.
- MapLibre GL JS com o estilo do OpenFreeMap (sem chave e sem custo). Nada de Google Maps.
- GPS: `navigator.geolocation.watchPosition`. Bússola (cone de direção) só quando o navegador fornecer.
- Leitura de QR: `qr-scanner`, com o campo do código curto digitado como alternativa.
- Chamadas à API: `fetch` num módulo `src/api.ts`. Token JWT no `localStorage`, enviado como `Authorization: Bearer <token>`.
- Estado do usuário logado: um `useContext`. Sem Redux, sem TanStack Query, sem biblioteca de componentes.
- Estilo: CSS com as variáveis de `design/tokens.css`. Fonte Plus Jakarta Sans.
- PWA com `vite-plugin-pwa` (ícone e tela cheia), **sem modo offline** (RNF03). Configuração obrigatória:
  - `registerType: 'autoUpdate'`, para o celular pegar a versão nova logo depois de cada deploy;
  - só os arquivos do site (HTML, JS, CSS, imagens) podem ir para o cache; **nenhuma chamada à API** (`VITE_API_URL`) pode ser guardada pelo service worker;
  - sem página offline; sem internet, o app mostra o aviso de conexão (RNF03).
- Endereço da API em `VITE_API_URL`. API publicada: https://programando-o-futuro-6zpg.onrender.com
- Deploy: Render Static Site, em HTTPS (exigido para GPS e câmera). Configuração obrigatória no painel do Render:
  - **Build command:** `npm ci && npm run build`; **Publish directory:** `dist` (com Root Directory `web`).
  - **Redirects/Rewrites:** origem `/*`, destino `/index.html`, ação **Rewrite**. Sem isso, atualizar a página ou abrir um link direto (por exemplo `/mapa`) dá "Not Found".
  - **Environment:** `VITE_API_URL` com o endereço da API.

### Versões (conferidas no npm em 07/12/2026)

Crie o projeto com `npm create vite@9.4.0 web -- --template react-ts` e instale com estas versões. O `package-lock.json` vai para o Git, para todos usarem as mesmas. Não atualize versão maior (o primeiro número) sem combinar.

| Pacote | Versão | Observação |
| --- | --- | --- |
| Node.js | 22 LTS (22.12 ou maior) | O Vite 8 exige Node 20.19+ ou 22.12+. Fixar em `.nvmrc` e em `engines` |
| vite | ^8.4.0 | Vem no template |
| react / react-dom | ^19.3.1 | Vem no template |
| typescript | ~7.0.2 | Vem no template |
| @vitejs/plugin-react | ^6.3.0 | Vem no template |
| oxlint | ^1.94.0 | Linter do template |
| react-router | ^8.5.3 | Pacote único `react-router` (não usar `react-router-dom`) |
| maplibre-gl | ^6.21.0 | Importar também `maplibre-gl/dist/maplibre-gl.css` |
| qr-scanner | ^1.4.2 | |
| vite-plugin-pwa | ^2.0.0 | Compatível com o Vite 8 |
| @vitejs/plugin-basic-ssl | ^2.3.0 | Só em desenvolvimento, para testar GPS e câmera no celular |
| vite-plugin-svgr | ^5.2.0 | Para importar os ícones de `design/assets/icones/` como componentes |

Se alguma versão der conflito na instalação, pare e avise. Não force com `--legacy-peer-deps` sem combinar.

**Backend (Python 3.13, `PYTHON_VERSION=3.13` no Render):** versões fixas em `backend/requirements.txt`, conferidas em 08/12/2026 com instalação limpa e teste das rotas. Ferramentas de teste (`requests`) ficam em `backend/requirements-dev.txt`, que não vai para o Render.

| Pacote | Versão |
| --- | --- |
| fastapi | 0.165.2 |
| uvicorn | 0.56.0 |
| sqlalchemy | 2.1.10 |
| psycopg2-binary | 2.9.13 |
| pydantic[email] | 2.14.4 |
| email-validator | 2.4.0 |
| python-dotenv | 1.2.4 |
| bcrypt | 5.1.0 |
| pyjwt | 2.15.1 |

Não atualize bibliotecas do backend nesta fase. Biblioteca nova (por exemplo `slowapi`, para limite de tentativas) entra com versão fixa e testada localmente.

## Regras

- Interface toda em português do Brasil.
- Mobile-first: o app roda no navegador do celular (Android e iPhone), sem instalação.
- Todo elemento tocável tem área mínima de 48 × 48 sem mudar o tamanho visual (ver `design/componentes.md`).
- Erros da API vêm como `{"detail": "..."}`: mostre essa mensagem ao usuário.
- 401 ou 403 numa rota privada: limpar o token e voltar ao login.
- O Render gratuito leva cerca de 50 s para acordar: chame `GET /` ao abrir o site e mostre "Acordando o servidor..." enquanto isso.
- A posição do usuário só é enviada ao servidor no resgate (RF11) e nunca é guardada no front além do necessário.
- Nunca colocar segredos no front-end nem no repositório (o `.env` não é versionado).
- Valores do jogo: monumento 150 pontos, missão 200, quiz 100 (2 de 3 acertos, uma resposta por pergunta; refaz o quiz se não atingir), nível = pontos ÷ 500 + 1, raio de 80 m.

## Ajustes de backend que o front precisa (fazer primeiro)

1. **CORS**: incluir em `allow_origins` o domínio do novo site no Render e `http://localhost:5173`.
2. **`cidade` em `GET /monumentos`**: acrescentar o campo em `MonumentoMapa` (`schemas.py`).
**Quiz: adaptar o que já existe, sem quebrar o site antigo.** O backend já tem a tabela `quiz_monumento` (modelo `QuizMonumento`) e as rotas `GET /monumentos/{id}/quiz` e `POST /quiz/{id}/responder`, feitas para o site antigo (`frontend/`, plano B). O RF12 **reaproveita essa tabela**, como está em `docs/modelo-de-banco.md`:
- acrescente as colunas `opcao_d`, `id_narrativa_monumento` e `aprovada` no modelo e no SQL de migração;
- as rotas antigas continuam funcionando; a única mudança nelas é incluir a alternativa D quando existir;
- o RF12 ganha rotas próprias (por exemplo, `GET /monumentos/{id}/quiz-bonus` e `POST /monumentos/{id}/quiz-bonus/responder`), que exigem login e resgate confirmado, usam só perguntas com pílula e `aprovada = TRUE`, nunca enviam `resposta_correta` e corrigem as 3 respostas de uma vez;
- o bônus de 100 pontos e o selo "Conhecedor" ficam na tabela nova `usuario_quiz`.

3. Depois, as mudanças já especificadas nos requisitos: resgate com latitude, longitude e precisão (RF11), códigos curtos aleatórios (RF03), login como visitante (RF10), rotas do quiz, com a correção das 3 respostas de uma vez (RF12), `DEMO_MODE` com a rota de resgate pelo id do monumento para o "Simular leitura" (RF13) e 150 pontos por monumento (RF04).
4. **Folha de QR da banca (`banca.html`), último passo da troca de códigos do RF03.** A troca dos códigos no banco tem que ser a última etapa, porque os scripts de carga ainda procuram os monumentos pelo código antigo. Depois dela:
   - edite o `banca.html` à mão, trocando os 14 códigos antigos (`OLI_CATEDRAL_SE`...) pelos novos, no formato com hífen (`K7P2-QX9M`). Mantenha a ordem e os nomes dos monumentos;
   - tire o arquivo do Git e coloque-o no `.gitignore` (`git rm --cached banca.html`), porque os códigos são a prova de presença e não podem ficar no repositório. O arquivo continua na máquina de quem apresenta;
   - teste: escaneie 1 QR da folha pelo app e confira que o resgate funciona.

## Git

- **Branches:**
  - `main` é o que está no ar e só recebe merge de `dev`, depois de testado.
  - `dev` é a branch de integração.
  - Cada tarefa ganha uma branch própria, saindo de `dev`: `feat/<assunto>` para funcionalidade, `fix/<assunto>` para correção e `docs/<assunto>` para documentação. Exemplos: `feat/cors-e-cidade`, `feat/web-base`, `feat/tela-mapa`.
- **Pull requests:**
  - Toda mudança entra em `dev` por PR, uma por tarefa do OpenSpec. PRs pequenas, com um assunto só.
  - A descrição diz o que mudou, qual requisito atende (RF/HU) e como testar.
  - **PRs que mexem em `backend/` ou `database/` precisam da aprovação do autor do backend.**
- **Nunca:**
  - fazer commit direto em `main` ou `dev`;
  - usar `push --force` nessas duas branches;
  - editar `frontend/`, o plano B da demo.
- **Backend:** antes de abrir a PR, rode e teste localmente. O merge em `main` pode publicar a API automaticamente no Render, e a API no ar é a que a demo usa.
- **Mensagens de commit** em português, no imperativo e curtas. Exemplo: `Adiciona campo cidade em GET /monumentos`.
- **Antes da primeira mudança:** confirme que existe a tag `antes-do-mvp`. Se não existir, peça para criá-la.
- **Na véspera da banca:** merge de `dev` em `main`, testes no celular e tag `v1.0-banca`.

## Como trabalhar

- Fluxo SDD com OpenSpec: cada mudança vira uma change em `openspec/changes/`, implementada tarefa por tarefa.
- Uma tela por vez, sempre comparando com `design/telas/` e `design/prints/`.
- Os textos e nomes de monumentos das telas são de exemplo: o conteúdo real vem da API. Se o design e `docs/requisitos.md` divergirem, valem os requisitos.
- Depois de cada tela, rodar `npm run build` e conferir no celular pelo deploy ou por `vite --host` com HTTPS.