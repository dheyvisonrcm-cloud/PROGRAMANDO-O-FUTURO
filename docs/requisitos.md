# Requisitos do Sistema — RecGO

**Versão:** 07/12/2026 (anterior: 03/12/2026)
**Escopo:** MVP do app web para celular (mobile-first), apresentado à banca em 15/12/2026
**Documentos relacionados:** `visao-do-produto.md` (necessidade), histórias de usuário (HU01 a HU18), especificação SDD (OpenSpec)

**Legenda de situação**

| Situação | Significado |
| --- | --- |
| Mantido | Já implementado; nada muda no MVP |
| Alterado | Já implementado; muda no MVP |
| Novo | Ainda não existe |
| Fora do MVP | Existe ou está previsto, mas não entra no app do MVP |

---

## 1. Requisitos Funcionais (RFs)

### 1.1 Núcleo

**RF01 – Autenticação de Usuário** · *Alterado* · HU01
O sistema permite cadastro e login de usuários na tabela `usuario`, com senha de 6 a 72 caracteres armazenada somente como hash (bcrypt). O login emite um token JWT (HS256, validade de 24 horas), que o **app** guarda no navegador do celular e envia nas rotas privadas. A identidade do usuário vem sempre do token, nunca do corpo da requisição, e o perfil do titular é consultado em `/usuarios/me`.
*Muda:* o cliente passa a ser um novo site em React, mobile-first, no lugar do front-end web em HTML.

**RF02 – Leitura de QR Code e Entrada Manual** · *Alterado* · HU02, HU03
O app aciona a câmera do celular pelo navegador para ler o QR Code do monumento. Para quando a câmera falhar ou a permissão for negada, o código vem impresso embaixo do QR em formato curto, de 8 caracteres fáceis de ler (por exemplo, `K7P2-QX9M`), e o usuário pode digitá-lo. O botão de leitura só aparece depois que, com o monumento acordado (RF06), o usuário conclui o desafio de observação da pílula (RF07).
*Muda:* a leitura continua no navegador, agora no novo site em React; o código digitável passa a ser o código curto impresso. A ordem do site se mantém (desafio de observação antes do QR), agora só com o monumento acordado.

**RF03 – Validação e Trava Anti-Fraude** · *Alterado* · HU04
O sistema valida a existência do código do QR na tabela `monumentos` e registra o resgate na tabela `usuario_conquista`, aplicando a restrição de unicidade (`UNIQUE`) para impedir que o mesmo usuário pontue duas vezes no mesmo monumento, inclusive em requisições simultâneas (a repetida é recusada com erro 400). Os códigos dos QR são **aleatórios e curtos** (8 caracteres), difíceis de adivinhar e fáceis de digitar. Como o resgate também exige proximidade (RF11), adivinhar um código não basta para pontuar.
*Muda:* os códigos deixam de ser legíveis (como `OLI_CATEDRAL_SE`). A validação passa a incluir também a proximidade (RF11).

**RF04 – Acúmulo Transacional de Pontuação** · *Alterado* · HU05
Ao confirmar o resgate de uma conquista inédita, a API soma os pontos na coluna `pontos_totais` da tabela `usuario`, na mesma transação que registra a conquista, o brinde e as missões concluídas. Cada monumento vale **150 pontos**; cada missão, 200; o quiz bônus, 100 (RF12). O usuário sobe de nível a cada **500 pontos**.
*Muda:* cada monumento valia 10 pontos, e o nível subia a cada 100. O valor do monumento subiu para que a visita seja a maior parte da pontuação, e o quiz e as missões, complementos. O nível passa a subir a cada 500 pontos, para não pular a cada resgate (o máximo fica no nível 7).

**RF05 – Inventário de Brindes Digitais** · *Mantido* · HU06
O sistema associa o brinde do monumento resgatado (selo digital ilustrado) ao perfil do usuário na tabela `usuario_brindes` e exibe a galeria de recompensas logo após o resgate, com visualização ampliada do selo.

### 1.2 Exploração e conteúdo

**RF06 – Mapa Interativo e Geolocalização** · *Alterado* · HU07, HU14
O app renderiza um mapa com os 14 monumentos (7 de Olinda e 7 do Recife) obtidos de `GET /monumentos` (sem o código do QR) e exibe um **marcador de posição** que acompanha o usuário pelo GPS do celular, lido pelo navegador. O mapa é visto de cima por padrão; o usuário pode inclinar a câmera com o gesto de dois dedos. O marcador segue as cores do RecGO, tem um cone que mostra a direção para onde o usuário está virado (quando o navegador fornece a bússola; no iPhone, depois de uma permissão extra; sem bússola, o marcador aparece sem o cone) e um **anel de proximidade**: um círculo transparente em escala real (raio de 80 m) com uma onda que pulsa do marcador até a borda. O marcador se move de forma suave entre as leituras do GPS. Cada monumento tem três estados:
- **Adormecido:** o usuário está fora do raio de proximidade. As informações do monumento podem ser consultadas, mas o resgate não fica disponível.
- **Acordado:** o usuário está dentro do raio. O monumento recebe destaque visual, o celular vibra onde o navegador permitir (Android; no iPhone fica só o destaque visual) e o desafio de observação fica disponível; o botão de leitura do QR vem depois do desafio (RF02).
- **Resgatado:** o usuário já resgatou aquele monumento. O pin mostra um check verde e as informações continuam disponíveis; o app sabe quais foram resgatados pelas conquistas de `GET /diario`.

O mapa tem o botão "Centralizar em mim", que traz a câmera de volta ao marcador quando o usuário arrasta o mapa. Se o GPS for negado, o mapa segue navegável, sem os estados de proximidade.
*Muda:* o mapa passa de Leaflet para MapLibre GL JS com mapas do OpenFreeMap; entram o marcador com cone de direção, o anel de proximidade e os estados adormecido, acordado e resgatado; o raio deixa de ser 200 m e passa a ser 80 m (valor inicial, ajustável depois de um teste em campo); a lista de monumentos e o filtro "Perto de mim" do front-end web ficam fora do MVP, substituídos pelo botão "Centralizar em mim".

**RF07 – Pílulas de Lore** · *Alterado* · HU08
Cada monumento tem 3 variantes de pílula de lore (cerca de 50 palavras e um desafio de observação de uma frase), geradas uma única vez por um modelo de linguagem (Gemini), a partir de fontes públicas, e aprovadas pela equipe. Na visita, o sistema apenas sorteia uma variante aprovada, com opção de ver outra. O modelo de linguagem nunca é chamado durante a visita.
*Muda:* "ver outra" passa a percorrer todas as variantes antes de repetir uma, indicando a camada atual (por exemplo, "camada 2 de 3"), porque as respostas do quiz (RF12) vêm dessas pílulas.

**RF08 – Missões** · *Alterado* · HU10
As 3 missões (Guardião do Alto da Sé, Embaixador do Marco Zero e Explorador das Duas Cidades) são concluídas automaticamente no resgate do QR Code, na mesma transação, e cada uma soma 200 pontos. O app mostra o progresso de cada missão.
*Muda:* as 3 trilhas temáticas ficam fora do MVP (decisão de 03/12/2026). As rotas de trilhas continuam no backend, mas o app não tem telas de trilhas.

**RF09 – Salvamento e Diário de Exploração** · *Mantido* · HU11, HU12
O usuário favorita pontos históricos (botão na tela do monumento), salva pílulas de lore (por referência, sem copiar o texto) e consulta o diário consolidado (`GET /diario`) com conquistas, favoritos, pílulas salvas, missões e pontos. Os dados são privados de cada usuário.

### 1.3 Novos requisitos do MVP

**RF10 – Entrada como Visitante** · *Novo* · HU15
O app oferece o botão "Entrar como visitante", que permite usar o app sem preencher cadastro. O sistema cria um usuário marcado como visitante, com e-mail interno e senha aleatória gerados automaticamente (que a pessoa nunca vê), e devolve um token de acesso, com o qual o visitante resgata monumentos, responde ao quiz e consulta o diário como um usuário cadastrado.

**RF11 – Validação de Presença por Proximidade** · *Novo* · HU04, HU16
No resgate, o app envia ao servidor o código do QR junto com a posição atual do usuário (latitude e longitude). O servidor calcula a distância entre o usuário e **o monumento daquele QR** e recusa o resgate se o usuário estiver fora do limite, informando o motivo.
- **Raio:** 80 m, valor inicial ajustável depois de um teste em campo.
- **Folga pelo erro do GPS:** o app envia também a precisão da leitura, e o servidor aceita o resgate até raio + precisão, com no máximo 50 m de folga (limite máximo de 130 m).
- **Privacidade:** a posição é usada apenas para calcular a distância e **não é armazenada** no banco.

**RF12 – Quiz Bônus** · *Novo* · HU17
Depois de um resgate confirmado, o app apresenta 3 perguntas de múltipla escolha, com 4 alternativas cada, sobre o monumento, uma tirada de cada uma das 3 pílulas de lore dele.
- As perguntas são geradas uma única vez por IA, a partir das pílulas do monumento, e só entram no app depois de aprovadas pela equipe, com um campo `aprovada` no banco, no mesmo modelo das pílulas. A IA não é chamada durante a visita.
- O servidor envia as perguntas **sem** a resposta correta e faz a correção.
- Quem acerta pelo menos 2 das 3 perguntas ganha **100 pontos** extras e o selo "Conhecedor" daquele monumento, uma única vez por usuário e monumento (trava de unicidade).
- Cada pergunta aceita uma única resposta. O app envia as 3 respostas juntas, no fim, e o servidor corrige tudo de uma vez: devolve quais perguntas foram acertadas e o total, sem revelar as alternativas corretas. Assim ninguém consegue testar alternativas até acertar.
- Quem acerta menos de 2 pode refazer o quiz inteiro, quantas vezes quiser.
- O quiz **nunca** bloqueia nem desfaz a conquista do monumento.
- No MVP, o quiz cobre os 6 monumentos exigidos pelas missões (Catedral da Sé, Mirante da Sé, Mercado do Alto da Sé, Praça do Marco Zero, Rosa dos Ventos e Marco Escultórico).

**RF13 – Modo Demonstração** · *Novo* · HU18
Para a apresentação, o app oferece o botão "Teleportar" em cada monumento, que move o marcador até ele e o faz acordar, e o botão "Simular leitura" na tela de escanear QR, que faz o resgate do monumento atual sem usar a câmera. Os dois só aparecem com o modo demo ligado. Como o app não conhece o código do QR (RF03), o "Simular leitura" usa uma rota de resgate pelo id do monumento que só existe com o modo demo ativo no servidor. No servidor da apresentação, uma configuração de modo demo desliga a checagem de distância do RF11. Fora do modo demo, o RF11 vale normalmente.

---

## 2. Requisitos Não Funcionais (RNFs)

**RNF01 – Arquitetura Desacoplada e Nuvem** · *Alterado*
O backend (FastAPI no Render), o banco relacional (PostgreSQL no Neon, região São Paulo) e o **site React (Vite + TypeScript), mobile-first**, operam de forma desacoplada via API RESTful. O site é publicado como site estático, também no Render, e a API aceita chamadas do domínio dele (CORS). A conexão com o banco é montada de forma segura e renovada automaticamente após inatividade. O front-end web em HTML atual fica como plano B para a demonstração.
*Muda:* o cliente principal passa a ser o novo site React.

**RNF02 – Desempenho e Leveza de Mídia** · *Mantido*
O sistema prioriza conteúdo textual curto e elementos visuais leves (mapas, ícones, selos ilustrados e uma foto por monumento), sem armazenar nem transmitir vídeos pesados.

**RNF03 – Disponibilidade e Conectividade** · *Mantido*
O app exige conexão com a internet em todas as funções e não oferece modo offline. Sem conexão, ou com o servidor ainda acordando, o app mostra um aviso claro.

**RNF04 – Integridade e Segurança de Dados** · *Alterado*
O banco garante transações atômicas (ACID) e travas de unicidade contra fraudes de pontuação. Senhas usam hash bcrypt, rotas privadas exigem token JWT, as listagens públicas não expõem o código do QR e a correção do quiz é feita no servidor. A posição do usuário só é enviada ao servidor no momento do resgate, para validar a proximidade (RF11), e não é armazenada.
*Muda:* antes, a posição nunca saía do dispositivo.

**RNF05 – Usabilidade Mobile e Acesso pelo Navegador** · *Alterado*
O app é um site pensado primeiro para o celular, aberto no navegador (Android e iPhone) por link ou pelo QR Code do slide, sem instalação. É servido em HTTPS, exigido pelos navegadores para usar o GPS e a câmera, e pode ser adicionado à tela inicial como PWA, abrindo em tela cheia. Oferece exploração autônoma e intuitiva, com câmera para QR Code e mapa interativo.
*Muda:* a ideia de um app React Native distribuído como APK Android foi descartada em 03/12/2026, pelo prazo e pelo risco do build nativo; com isso, o iPhone também passa a ser atendido.

**RNF06 – Custo Zero** · *Novo*
Todos os serviços usados no MVP (mapas, hospedagem do site e da API e banco) devem ser gratuitos e não podem exigir cadastro de cartão de crédito.

**RNF07 – Idioma** · *Novo*
O MVP é em português. Inglês e espanhol ficam para versões futuras.

**RNF08 – Identidade Visual** · *Novo*
A interface segue uma direção 2D com cara de jogo, com referências à cultura e à arquitetura de Recife e Olinda, e evita a aparência de um mapa genérico.

---

## 3. Fora do escopo do MVP

| Item | Observação |
| --- | --- |
| App nativo (APK Android ou lojas) | Substituído pelo site mobile-first (RNF05) |
| Trilhas temáticas | Cortadas em 03/12/2026; o backend continua com as rotas (RF08) |
| Avatar (2D ou 3D), prédios 3D, mapa todo ilustrado | Custo de arte acima do prazo; o avatar 2D foi descartado em favor do marcador de posição |
| Realidade aumentada | Inviável no prazo |
| Multiplayer | Exige tempo real e infraestrutura nova |
| Inglês e espanhol | Ver RNF07 |
| Parcerias, recompensas reais, compartilhamento de conquistas | Dependem de acordos externos |
| Detecção avançada de GPS falso | Evolução posterior |
| Lista de monumentos e filtro "Perto de mim" | Substituídos no MVP pelo mapa com o marcador e pelo botão "Centralizar em mim"; a lista é candidata à próxima versão por ser mais acessível a quem usa leitor de tela |

## 4. Decisões que fecharam as pendências (01 e 03/12/2026)

| Tema | Decisão | Requisitos |
| --- | --- | --- |
| Raio de proximidade | 80 m, ajustável depois de teste em campo | RF06, RF11 |
| Erro do GPS | Folga de raio + precisão informada, até 50 m | RF11 |
| Posição no servidor | Usada só para calcular a distância; não é armazenada | RF11, RNF04 |
| Digitação manual | Mantida, com código curto de 8 caracteres impresso embaixo do QR | RF02, RF03 |
| Favoritos | Mantidos no app | RF09 |
| Lista e "Perto de mim" | Fora do MVP; entra o botão "Centralizar em mim" | RF06 |
| Pontuação | Monumento: 150 pontos (antes 10); missão: 200; quiz: 100, com aprovação a partir de 2 acertos em 3 perguntas; nível a cada 500 pontos (antes 100) | RF04, RF12 |
| Revisão de conteúdo | As pílulas são revisadas pelos integrantes da equipe; as perguntas do quiz são geradas por IA e aprovadas pela equipe | RF07, RF12 |
| Plataforma (03/12) | Site React mobile-first (Vite + TypeScript, MapLibre GL JS, PWA) no lugar do app React Native com APK | RF01, RF02, RF06, RNF01, RNF05, RNF06 |
| Trilhas (03/12) | Fora do MVP; ficam só as missões | RF08 |

## 5. Rastreabilidade

| Requisito | Histórias de usuário | Situação |
| --- | --- | --- |
| RF01 | HU01 | Alterado |
| RF02 | HU02, HU03 | Alterado |
| RF03 | HU04 | Alterado |
| RF04 | HU05 | Alterado |
| RF05 | HU06 | Mantido |
| RF06 | HU07, HU14, HU16 | Alterado |
| RF07 | HU08 | Alterado |
| RF08 | HU10 (HU09 fora do MVP) | Alterado |
| RF09 | HU11, HU12 | Mantido |
| RF10 | HU15 | Novo |
| RF11 | HU04, HU16 | Novo |
| RF12 | HU17 | Novo |
| RF13 | HU18 | Novo |

## 6. Alterações em relação à versão de 01/12/2026

- **RF12 (07/12):** as perguntas ficam na tabela `quiz_monumento`, que o backend já tinha criado para o quiz do site antigo, adaptada com a 4ª alternativa, a ligação com a pílula e a aprovação (ver `modelo-de-banco.md`).
- **RF12 (07/12):** as 3 respostas vão juntas ao servidor no fim do quiz, para impedir testar alternativas uma a uma.
- **RF09 (07/12):** texto restaurado; tinha sido apagado por engano na versão de 03/12.
- **RF06 (07/12):** o estado "acordado" libera o desafio de observação, e o QR vem depois dele, como no RF02.
- **Rastreabilidade (07/12):** RF10 a RF13 ligados às histórias HU15 a HU18.
- **RF12 (07/12):** cada pergunta aceita uma única resposta; quem não atinge 2 acertos refaz o quiz inteiro.
- **RF13 (07/12):** entra o botão "Simular leitura", só no modo demo.
- **RF06 (07/12):** entra o terceiro estado do monumento no mapa, "resgatado", com check verde.
- **RF01, RF02, RF06, RNF01, RNF05, RNF06:** o cliente passa a ser um site React mobile-first, aberto no navegador do celular, no lugar do app React Native com APK. A vibração e o cone de direção passam a depender do que o navegador oferece.
- **RF08:** as trilhas saem do MVP; ficam as missões.

## 7. Alterações em relação à versão de 28/11/2026

- **RF01, RNF01, RNF05:** o cliente principal passaria a ser o app React Native, distribuído como APK Android (substituído em 03/12 pelo site React).
- **RF02:** leitura do QR pela câmera do app; o botão só aparece com o monumento acordado; código curto impresso para digitação manual.
- **RF03:** códigos de QR aleatórios e curtos.
- **RF06:** MapLibre com OpenFreeMap, marcador de posição com cone de direção e anel de proximidade, mapa visto de cima (inclinação opcional por gesto), estados adormecido e acordado, raio de 80 m; mapa com os 14 monumentos; botão "Centralizar em mim" no lugar da lista e do filtro "Perto de mim".
- **RF04:** cada monumento passa de 10 para 150 pontos; o nível passa a subir a cada 500 pontos.
- **RF07:** "ver outra" percorre todas as variantes antes de repetir.
- **RF10 a RF13:** novos (visitante, proximidade, quiz bônus, modo demonstração).
- **RNF04:** a posição do usuário passa a ir ao servidor no resgate, sem ser armazenada.
- **RNF06 a RNF08:** novos (custo zero, idioma, identidade visual).