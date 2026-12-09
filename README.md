> ⚠️ **Em atualização para o MVP de 15/12/2026.** Este README descreve a versão
> anterior do projeto. O novo front-end está em `web/` (React); a pasta
> `frontend/` é o site antigo, mantido só como plano B. Contexto atual,
> regras e documentação: veja `CLAUDE.md` e a pasta `docs/`.

# 🏛️ RecGo – Trilhas da História: Recife & Olinda

Guia turístico gamificado com IA para descobrir e vivenciar a história de Recife e Olinda. O visitante explora monumentos, escaneia QR Codes no local, aprende com pílulas curtas de lore, cumpre missões e coleciona selos digitais.

> **Status:** MVP completo, com banco, back-end e front-end publicados em produção.

**Links**

- Aplicação (front-end): https://programando-o-futuro-1.onrender.com/
- API (documentação interativa, Swagger UI): https://programando-o-futuro-6zpg.onrender.com/docs

> ⚠️ Os servidores gratuitos (Render e Neon) "dormem" quando ficam parados. A primeira requisição pode demorar alguns segundos. O app mostra um aviso enquanto o servidor acorda.

## 📌 Sobre o Projeto

O RecGo transforma passeios turísticos e educativos em uma jornada interativa no estilo mapa do tesouro. Ao visitar pontos históricos como o Alto da Sé, a Ladeira da Misericórdia e o Marco Zero, o usuário aprende sobre o patrimônio local enquanto ganha pontos, missões e selos digitais.

O conteúdo cobre **14 monumentos** (7 de Olinda e 7 do Recife), organizados em **3 trilhas temáticas** com **14 paradas**.

## 👥 Equipe

Projeto desenvolvido por estudantes do programa **Programando o Futuro**, iniciativa da **CESAR School** em parceria com o **Instituto Localiza**. O objetivo é aliar tecnologia, educação e valorização do patrimônio histórico de Pernambuco.

## 🚀 Funcionalidades

| Área | O que o usuário faz |
|---|---|
| 🔐 **Conta** | Cadastro e login com senha protegida (bcrypt) e sessão por token JWT de 24 horas. |
| 📲 **QR Code** | Escaneia o QR Code do monumento pela câmera do celular ou digita o código manualmente. |
| 🛡️ **Anti-fraude** | Cada monumento pontua uma única vez por usuário, inclusive com requisições simultâneas. |
| 🗺️ **Mapa interativo** | Vê os 14 monumentos no mapa (Leaflet + OpenStreetMap), com sua posição por GPS e destaque dos pontos a até 200 m. Alterna entre Mapa e Lista e usa o filtro "Perto de mim". |
| 📖 **Pílulas de lore** | Lê uma pílula curta (cerca de 50 palavras) com um desafio de observação de uma frase. São 3 variantes por monumento, sorteadas, com a opção "Próxima camada". |
| 🧭 **Trilhas** | Segue uma das 3 trilhas temáticas, acompanha o progresso e vê o próximo ponto a visitar. Trilhas não dão pontos. |
| 🎯 **Missões** | Cumpre 3 missões concluídas automaticamente no resgate do QR Code, de 200 pontos cada: *Guardião do Alto da Sé*, *Embaixador do Marco Zero* e *Explorador das Duas Cidades*. |
| 🎁 **Brindes digitais** | Recebe um selo ilustrado a cada monumento resgatado e consulta a galeria na aba Conquistas. |
| 📔 **Diário de exploração** | Favorita monumentos, salva pílulas e consulta o histórico de conquistas, trilhas e missões. Os dados são privados de cada usuário. |

## 🤖 Como a IA é usada

As pílulas de lore foram geradas **uma única vez** por um modelo de linguagem (Gemini), a partir de fatos históricos verificados, e depois **revisadas e aprovadas manualmente**. Durante a visita o app apenas lê do banco, então o modelo nunca é chamado em tempo real. Isso mantém o custo de IA proporcional ao número de monumentos, e não ao de visitas, e garante conteúdo revisado.

## 🧱 Arquitetura e Stack

Camadas desacopladas, comunicando-se por API RESTful.

- **Front-end:** aplicação web mobile-first de arquivo único (HTML, CSS e JavaScript), com Leaflet + OpenStreetMap (mapa) e html5-qrcode (câmera). Site estático no Render.
- **Back-end:** Python, FastAPI, SQLAlchemy, autenticação JWT (PyJWT, HS256) e bcrypt. Hospedado no Render.
- **Banco de dados:** PostgreSQL no Neon (AWS São Paulo), com 14 tabelas. Conexão `postgresql+psycopg2` com `sslmode=require` e renovação automática (`pool_pre_ping`).

## 🔒 Segurança

- Senhas armazenadas somente como hash bcrypt (6 a 72 caracteres).
- Rotas privadas exigem `Authorization: Bearer <token>`. A identidade vem sempre do token, nunca do corpo da requisição.
- Listagens públicas **nunca** expõem o `qrcode_hash`.
- Transações atômicas e travas `UNIQUE` no banco contra pontuação duplicada.
- A posição do usuário é usada apenas no dispositivo e **não é enviada ao servidor**.
- CORS restrito ao endereço do front-end oficial, sem credenciais.
- Credenciais ficam em variáveis de ambiente, fora do repositório.

## 📂 Estrutura do repositório

| Pasta / arquivo | Conteúdo |
|---|---|
| `openspec/` | Especificação Spec-Driven Development: contexto (`config.yaml`), specs e mudanças. |
| `docs/` | Requisitos (RFs e RNFs), histórias de usuário, modelo de banco e especificação SDD em PDF. |
| `*.sql` | `schema_postgres.sql`, `popular_mvp_postgres.sql`, `brindes.sql` e `narrativas.sql`. |
| `testar_api.py` | Suíte automatizada de 36 verificações contra a API. |

> Ajuste a tabela acima se os nomes das suas pastas forem diferentes.

## 🛠️ Como rodar

### Banco de dados

No SQL Editor do Neon, execute os scripts nesta ordem:

1. `schema_postgres.sql` (cria as 14 tabelas; rodar uma única vez)
2. `popular_mvp_postgres.sql` (14 monumentos, 3 trilhas e 3 missões)
3. `brindes.sql` (14 brindes; assume monumentos com ids de 1 a 14)
4. `narrativas.sql` (42 pílulas aprovadas)

### Back-end

```bash
pip install -r requirements.txt
# crie um .env com SECRET_KEY e as credenciais do banco (nunca faça commit dele)
uvicorn main:app --reload
```

A documentação interativa fica em `/docs`.

### Testes

```bash
python testar_api.py
```

## 🧪 Principais rotas da API

| Rota | Descrição |
|---|---|
| `POST /usuarios`, `POST /login` | Cadastro e login (emite o JWT). |
| `GET /usuarios/me` | Perfil do usuário autenticado. |
| `GET /monumentos` | Monumentos com coordenadas, sem `qrcode_hash`. |
| `GET /monumentos/{id}/narrativa` | Pílula de lore sorteada (`?excluir=` para ver outra). |
| `POST /conquistas/resgatar` | Resgate por QR Code: pontos, brinde e missões na mesma transação. |
| `GET /trilhas`, `GET /trilhas/{id}`, `POST /trilhas/{id}/iniciar`, `GET /trilhas/{id}/progresso` | Trilhas e progresso. |
| `GET /missoes` | Missões e andamento. |
| `POST` e `DELETE /favoritos/{id}`, `GET /favoritos` | Favoritos. |
| `POST /narrativas/{id}/salvar`, `GET /narrativas/salvas` | Pílulas salvas. |
| `GET /diario` | Diário consolidado. |

> Confira os caminhos exatos de cadastro em `/docs`, caso difiram.

## ⚠️ Limitações conhecidas do MVP

- Exige internet em todas as funções, sem modo offline.
- Os códigos de QR são legíveis, por se tratar de uma demonstração. Em uso real, serão trocados por códigos aleatórios.
- Sem refresh token: após 24 horas o usuário volta ao login.
- Apagar uma variante de pílula apaga também as pílulas salvas pelos usuários a partir dela.

## 🌱 Próximos passos

- Mais variantes de pílula por monumento (4 a 5).
- Trilhas com recompensa.
- Códigos de QR aleatórios.

