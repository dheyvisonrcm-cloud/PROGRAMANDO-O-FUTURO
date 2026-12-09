# RecGO · Componentes

Componentes que se repetem nas telas de `telas/`. Medidas em px no frame de referência (360 de largura). Os tokens citados estão em `tokens.css`.

Estados padrão de cada componente: **normal · pressionado · desabilitado · erro**. Também aparecem *carregando* e *foco* quando existem no design. "—" quer dizer que o estado não existe nas telas.

---

## 1. Botão principal
**Onde:** Entrar (01), Criar conta (02), Ver história (04 e cartão "Oxe"), Concluí o desafio e Resgatar selo (05, 06, 07), Quiz bônus (08), Próxima pergunta (09), Tentar de novo.

- **Anatomia:** rótulo de 18/700 em `--branco` sobre `--terracota`.
  - min-height `--altura-botao` (56) e largura total (margens de 20).
  - Raio `--raio-medio`; sombra `--sombra-dura`.
  - Ícone opcional de 20–22 à esquerda, com 8 de espaço.
- **Variantes:**
  - Padrão.
  - Com ícone ("Quiz bônus · +100 pontos").
  - Sobre `--noite` (07): sombra `0 3px 0 --terracota-sombra-escura`.
  - Compacto, de 40 de altura e raio 12 ("Ver história" no cartão "Oxe").

| Estado | Visual |
|---|---|
| Normal | Como acima |
| Pressionado | `translateY(2px)` e `--sombra-dura-pressionada` |
| Desabilitado | Fundo `--desativado-fundo`, texto `--azul-profundo`, sem sombra ("Chegue perto para concluir") |
| Carregando | Spinner branco de 20 + verbo no gerúndio ("Entrando…", "Criando conta…", "Confirmando no local…"); não responde ao toque |
| Erro | O botão não muda; a mensagem aparece acima, em `--erro` com o ícone `error` |

**Tokens:** `--terracota`, `--terracota-sombra`, `--branco`, `--texto-botao`, `--altura-botao`, `--raio-medio`, `--sombra-dura`.

## 2. Botão secundário
**Onde:** Entrar como visitante (01), Voltar ao mapa (08), Próxima camada (05, 06), Ativar localização, Permitir câmera.

- **Anatomia:** fundo transparente, borda `--borda-secundario` (2) em `--azul-profundo`, texto de 17/700.
  - min-height 54 (48 em linhas compactas); raio `--raio-medio`.
- **Variantes:**
  - Padrão.
  - **Tracejado de demo**: borda 2 dashed `--azul-janela`, texto `--azul-janela` e ícone `bolt` ("Teleportar · modo demo" em 04, "Simular leitura · modo demo" em 07).
  - Preenchido em `--azul-profundo` ("Ativar localização").

| Estado | Visual |
|---|---|
| Normal | Como acima |
| Pressionado | Fundo `rgba(2,73,91,.08)` |
| Desabilitado | Opacidade .4 |
| Carregando | Spinner `--azul-profundo` de 18 + "Entrando como visitante…" |
| Erro | — |

## 3. Link de texto
**Onde:** "Criar conta" (01), "Entrar" (02), "Reler a história" (12).

- 15/700 em `--azul-janela`, sublinhado, dentro de uma frase de 15/600.
- **Pressionado:** muda para `--azul-profundo`. **Desabilitado / erro:** —
- **Atenção:** a área de toque desenhada tem cerca de 20 de altura. No app, envolver o link numa área de 48 (ver "Áreas de toque" no fim).

## 4. Campo de texto
**Onde:** 01, 02 e 07 (código do QR).

- **Anatomia:** rótulo de 14/600 acima, com 8 de espaço.
  - Caixa de `--altura-campo` (52), fundo `--creme`, borda 1,5 `--borda-campo`, raio `--raio-pequeno`.
  - Ícone de 22 em `--azul-janela` à esquerda; valor de 16/400; placeholder `--placeholder`.
  - Ação opcional à direita: mostrar/ocultar senha, com `visibility` / `visibility-off`.
- **Variantes:** e-mail, senha (com olho), nome e código do QR (fonte `--fonte-mono` de 18/600, espaçamento .12em, máscara `XXXX-XXXX`).

| Estado | Visual |
|---|---|
| Normal | Como acima |
| Foco | Borda 2 `--azul-janela` |
| Desabilitado | Opacidade .5 |
| Erro | Mensagem de 14/600 em `--erro` com ícone `error` abaixo do campo (ou acima do botão) |
| Dica de senha | "De 6 a 72 caracteres": `info` em `--azul-profundo` quando vazio, `check-circle` em `--verde` quando válido, `error` em `--erro` quando inválido |

## 5. Cabeçalho
- **Monumento (05, 06):** grade de 3 colunas.
  - Esquerda: "‹ Mapa" (chevron de 30 + texto de 24/800). Centro: "Detalhe do local" (15/600).
  - Direita: dois botões de 44, `bookmark` (salvar) e `favorite`. Ficam preenchidos quando ativos.
- **Simples (02, 07, 09, 13):** botão circular de 44 com `arrow-back` (ou `close` no quiz) em `--creme` + título de 24/800.
- **Sobre o mapa (03, 04):** pílula `--creme` com o logo (34 de altura) à esquerda e pílula `--azul-profundo` com "Nível 2" (selinho dourado) e "700 pts" à direita. Sombra `--sombra-flutuante`.
- **Abas (10, 11):** ícone de bússola + título de 24/800 + selinho de contagem ("4 de 14 selos").

## 6. Barra de abas
**Onde:** 03, 04, 10, 11 e 12.

- **Anatomia:** 4 abas iguais (Mapa `map`, Missões `flag`, Álbum `photo-album`, Perfil `person`).
  - Fundo `--creme`, borda superior 1 `--borda-suave`.
  - Altura `--altura-abas` (56) + margem segura inferior.
  - Cada aba: ícone de 26 dentro de um "arco" de 50 × 30 (raio 15 15 4 4) + rótulo `--texto-legenda`.

| Estado | Visual |
|---|---|
| Ativa | `--terracota`, ícone preenchido (`*-preenchido.svg`), arco com fundo `--aba-ativa-fundo` |
| Inativa | `--azul-profundo`, ícone vazado |
| Pressionada | Mesmo visual da ativa |
| Desabilitado / erro | — |

## 7. Barra de ação fixa
**Onde:** 01, 05, 06, 07, 08 e 09 (depois de responder).

- Presa na base da tela, fundo `--areia` (`--noite` em 07).
  - Borda superior 1 `--borda-suave` e sombra `--sombra-barra-fixa`.
  - Padding de 12 em cima, 20 nas laterais e margem segura + 10 embaixo.
- Contém 1 ou 2 botões empilhados, com 8–10 de espaço.
- **Regra:** com o teclado aberto, a barra some e o botão vai para logo abaixo do campo (ver o estado "QR com teclado" no README).

## 8. Cartão / bandeja
- **Cartão de conteúdo:** fundo `--creme`, raio `--raio-card`, padding 16. Usado na pílula de lore (05, 06), nas missões (11) e nos pontos (08, 12).
- **Bandeja da Prévia (04):** sobe por baixo sobre o mapa, raio `--raio-card` só em cima, alça de 40 × 5 e sombra `--sombra-bandeja`.
  - Tem a foto em arco simples (contorno 2,5 `--dourado`), a tag de cidade, o nome (24/800) e a distância ("a 820 m de você", `near-me`, `--azul-janela`).
  - Embaixo: uma linha de descrição, o aviso de estado, o botão principal e o botão de demo.

## 9. Cartão "Oxe"
**Onde:** 03, quando um monumento acorda.

- **Anatomia:** fundo `--creme`, borda 2 `--dourado`, raio `--raio-card`, sombra `--sombra-cartao`.
  - Selo de 78 à esquerda; título "Oxe, você chegou!" (17/800 `--terracota`); "{monumento} acordou." (14/600).
  - Botão principal compacto "Ver história" e botão `close` de 32 no canto. O tamanho visual fica; a área de toque sobe para 48 (ver "Áreas de toque").
- **Comportamento:** entra com a animação `pop` e vibração [80, 40, 120] ms. Fechar esconde o cartão até o próximo monumento acordar.
- **Estados:** normal, e o pressionado de cada botão. Sem erro nem desabilitado.

## 10. Card "Visse?"
**Onde:** 12 (Perfil).

- **Anatomia:** fundo `--azul-profundo`, texto `--creme`, raio `--raio-card`, padding 16.
  - Sombrinha de frevo (4 cores `--frevo-*`) + "Visse?" (17/800) + monumento e camada à direita (12/700).
  - Trecho da última história salva (15/400, com reticências) + link "Reler a história →" em `--dourado`.
- **Estados:** com história salva (como está) ou vazio. O estado vazio não está desenhado; ver as pendências.

## 11. Aviso de estado
**Onde:** 04, 05, 06, 07 e 01 (sessão expirada).

- Linha com ícone de 22 + texto de 14/600 (ou 700), padding 12 × 14, raio `--raio-pequeno`.

| Variante | Fundo | Borda | Texto / ícone |
|---|---|---|---|
| Dormindo | `--adormecido-fundo` | — | `--azul-profundo`, `bedtime` |
| Dormindo sem GPS | `--adormecido-fundo` | — | `--azul-profundo`, `location-off` |
| Acordado | `--acordado-fundo` | 1,5 `--dourado` | `--azul-profundo`; `wb-sunny` em `--terracota` |
| Resgatado | `--verde` | — | `--creme`, `verified` ("Este selo já está no seu álbum") |
| Sessão expirada | `--areia` | 2 `--azul-profundo` | `--azul-profundo`, `schedule` |
| Aviso sobre `--noite` | `--aviso-escuro-fundo` | 1,5 `--dourado` | `--creme`; `wb-sunny` em `--dourado` |
| Erro sobre `--noite` | `--erro-escuro-fundo` | 1,5 `--erro-claro` | `--erro-texto-claro`, `wrong-location` |

## 12. Selo e selinho
- **Selo colecionável:** azulejo quadrado na cor de fachada do monumento, com cantos em quarto de círculo `--creme` e a arte no miolo (`assets/selos/<id>.png`).
  - Tamanhos: 78 (cartão "Oxe"), 96 (Álbum, raio 14 → 12), 164 (Recompensa, com órbita do logo) e 184 (selo ampliado).
  - **Resgatado:** cor da fachada. **Bloqueado (Álbum):** contorno `--trilho-inativo`, listras `--bloqueado-listra-*`, cadeado `--cinza-pin` e nome em `--cinza-bloqueado`.
  - O cadeado existe **só** no selo do Álbum; não aparece em pins.
- **Selinho (rótulo):** pílula `--texto-legenda`, padding 4–5 × 10–11, nas variantes:
  - `--terracota` com texto branco: "Selo resgatado", "Quiz bônus · Marco Zero".
  - `--dourado` com texto `--azul-profundo`: "Nível 2", "Acerte 2 de 3 · +100 pontos", "+200 pontos".
  - `--azul-profundo` com texto `--creme`: "4 de 14 selos", "700 pts".
  - `--verde` com texto `--creme`: "Concluída", "Subiu de nível!".

## 13. Tag de cidade
Pílula `--terracota`, texto `--branco` de 12/700, "Recife" ou "Olinda". Fica acima do nome do monumento em 04, 05 e 06. Sem estados.

## 14. Indicador de camada
**Onde:** 05, 06 (pílulas) e 09 (perguntas).

- **Pílulas:** "CAMADA 1 DE 3" (legenda em caixa alta) + 3 traços de 22 × 6 (raio 3). Lido ou atual em `--terracota`, não lido em `--trilho-inativo`.
- **Quiz:** "Pergunta 1 de 3" + 3 traços de 28 × 6:
  - acertou: `--verde`
  - errou: `--terracota`
  - atual: `--azul-profundo`
  - futura: `--trilho-inativo`

## 15. Alternativa do quiz
**Onde:** 09.

- **Anatomia:** min-height 56, raio `--raio-medio`, borda 2.
  - Letra em círculo de 30 (A–D) + texto de 16/600 + ícone de 22 à direita.

| Estado | Visual |
|---|---|
| Normal | Fundo `--creme`, borda `--borda-campo` |
| Pressionado | Fundo `rgba(2,73,91,.06)` |
| Selecionada | Borda `--azul-profundo` e ícone `check` em `--azul-profundo`. Ainda não diz se está certa |
| Desabilitado | Depois da escolha, as 4 alternativas param de responder ao toque |
| Erro (na tela de resultado) | Fundo `--erro-fundo`, borda `--terracota`, texto `--erro-texto`, ícone `close` |
| Certa (na tela de resultado) | Fundo `--verde`, texto `--creme`, ícone `check` |

**Regra (RF12):** uma única resposta por pergunta, sem retorno na hora; depois da escolha aparece "Próxima pergunta". Na terceira, o botão vira "Ver resultado", e o app envia as 3 respostas juntas ao servidor (estado "Conferindo": spinner no botão).

**Indicador de perguntas:** durante o quiz, os traços só mostram atual (`--azul-profundo`), respondida (`--terracota-escuro` ou `--azul-janela`) e futura (`--trilho-inativo`); verde e terracota de acerto e erro aparecem só no resultado.

**Tela de resultado:** lista as 3 perguntas com "Acertou" ou "Errou" em cada uma, sem mostrar a alternativa correta. Retornos: "Arretado! Acertou." (certa) e "Visse? Não foi dessa vez." (errada).

**Resultado no fim do quiz:** com 2 ou 3 acertos, "+100 pontos" e o selo "Conhecedor"; com menos de 2, "Visse? Quase. Tenta de novo." e os botões "Refazer quiz" e "Voltar ao mapa".

## 16. Pin do mapa (com foto)
**Onde:** 03 e 04. No app é um marcador HTML do MapLibre (`new maplibregl.Marker({ element, anchor: 'bottom' })`).

- **Anatomia comum:**
  - Círculo com a foto do monumento (`assets/monumentos/<id>.jpg`, `object-fit: cover`, recorte centralizado) e borda `--borda-pin` (3).
  - Ponta triangular de 16 × 15 embaixo, na cor da borda, apontando para o local. O marcador ancora na ponta.
  - Sombra `--sombra-pin` (filter). Toque abre a Prévia.
- **Nenhum estado usa cadeado.**

| Estado | Quando | Tamanho | Foto | Borda | Extra |
|---|---|---|---|---|---|
| **Adormecido** | Fora dos 80 m e não resgatado | 52 | Preto e branco (`grayscale(1) contrast(1.05)`), esmaecida | `--cinza-pin` | Balãozinho de pensamento com "zzz" animado |
| **Acordado** | Não resgatado a menos de 80 m (no máximo 1 por vez) | 60 | Colorida | `--dourado` | Halo dourado fixo (`--halo-acordado`) + anel pulsando |
| **Resgatado** | Selo já no álbum (vale mesmo dentro dos 80 m) | 52 | Colorida | `--terracota` | Selo de canto de 22: círculo `--verde`, borda 2 `--creme`, ícone `check` de 14 preenchido em `--creme`, a −4 do topo e −5 da direita |

- **Balão de pensamento (adormecido):** fica no canto superior direito do pin.
  - Duas bolinhas, de 6 e 9 px, levam do pin até um balão de 38 × 32 (raio 16).
  - Fundo `--creme`, contorno `0 0 0 1.5px rgba(2,73,91,.25)` (box-shadow fixo).
  - Dentro: 3 letras "z" em `--azul-profundo`, Plus Jakarta Sans 700, com 8, 10 e 12 px.
  - Todo o balão tem `pointer-events: none` e `aria-hidden`.
- **Sem GPS:** todos os pins ficam adormecidos.
- **Empilhamento (z-index):** acordado 5 › resgatado 2 › adormecido 1.
- **Acessibilidade:** `role="button"` e `aria-label` "{nome}, adormecido" / "{nome}, acordado" / "{nome}, resgatado".

## 17. Marcador de posição do usuário
**Onde:** 03 e 04.

- Ponto `--terracota` de 22 com borda 3,5 `--branco` e sombra `0 1px 8px rgba(0,0,0,.35)`.
- **Cone de direção:** 60°, em `--azul-janela` de 42% a 12%, esmaecendo num raio de 75 px. Gira com a bússola do aparelho; sem leitura de direção, o cone fica escondido.
- **Anel de 80 m:** círculo em escala real (camada GeoJSON), preenchimento `--anel-fundo` e linha de 2 `--anel-linha`. Uma **onda** sai do marcador até a borda do anel.
- **Sem GPS:** marcador, cone, anel e onda desaparecem; aparece o cartão "Localização desligada" com o botão "Ativar localização".

## 18. Botão "Centralizar em mim"
**Onde:** 03. Quadrado de 50, raio `--raio-medio`, fundo `--creme`, ícone `my-location` de 26 e sombra `--sombra-flutuante`. Fica a 20 da direita e acima do cartão "Oxe" quando ele aparece.

## 19. Faixa "Sem conexão"
**Onde:** estado "Sem internet", sobre qualquer tela.

- **Anatomia:** cartão flutuante abaixo da barra de status, a 20 das bordas.
  - Fundo `--azul-profundo`, texto `--creme`, raio 18 (→ `--raio-card`).
  - Ícone `cloud-off` de 26, "Sem conexão" (15/800) e apoio de 13/600.
  - Botão `--creme` de 44 com "Tentar de novo".
- **Estados:** normal; tentando (o rótulo muda para "Tentando…").

## 20. Tela "Acordando o servidor"
Tela cheia `--areia`, centralizada:
- Logo de 220.
- Spinner de 56: anel `rgba(2,73,91,.15)` com arco `--terracota`, girando a 1 s por volta.
- "Acordando o servidor…" (24/800) e "Na primeira vez do dia isso pode levar até 1 minuto." (14/600).

Some sozinha quando a API responde.

---

## Animações

Todas animam **só `transform` e `opacity`**, exceto as marcadas com *. Com `prefers-reduced-motion: reduce`, a última coluna vale.

| Nome | O que mexe | Duração | Curva | Repetição | Com reduced-motion |
|---|---|---|---|---|---|
| `zzz` (pin adormecido) | Cada "z" sobe 12 px (com +3 px para a direita), cresce de .9 para 1.15 e vai de opacidade 1 a 0. As 3 letras saem com 0,6 s de atraso entre si | 2,4 s | ease-in-out | infinita | "zzz" **parado** e visível dentro do balão |
| `anel-acordado` (pin acordado) | Círculo dourado de 3 px, do tamanho do pin, vai de `scale(1)` a `scale(1.8)` e de opacidade .6 a 0 | 1,6 s | ease-out | infinita | Anel **oculto**; fica só a borda e o halo dourados (fixos) |
| `onda` (anel de 80 m) | Círculo do marcador até a borda do anel, opacidade .7 → 0 | 2,6 s | linear | infinita | Desligada; o anel fica estático |
| `pop` (cartão "Oxe") | Sobe 24 px e vai de `scale(.94)` a 1, opacidade 0 → 1 | 0,5 s | `--curva-pop` | 1× | Só opacidade, 0,2 s |
| `pop` suave (selo ampliado no Álbum) | `scale(.94)` → 1, opacidade 0 → 1 | 0,35 s | ease-out | 1× | Só opacidade |
| `subir` (bandeja da Prévia) | `translateY(100%)` → 0 | 0,35 s | ease-out | 1× | Aparece sem deslizar |
| `scan` (linha do QR)* | Linha dourada desce e sobe dentro da moldura | 2,4 s | ease-in-out | infinita | Linha parada no meio |
| `aviso` (toast) | Sobe 8 px e opacidade 0 → 1; fica 1,8 s e sai | 0,25 s | ease-out | 1× | Só opacidade |
| `giro` (spinners, "conferindo") | `rotate(360deg)` | 0,8–1 s | linear | infinita | Mantém (indica carregamento); opcionalmente troca por "…" |
| `voar` (Teleportar) | Câmera do mapa voa até o monumento | 1,6 s | padrão `flyTo` | 1× | `jumpTo`, sem voo |
| `centralizar` | Câmera do mapa ao centralizar ou abrir a Prévia | 0,7 s | padrão `easeTo` | 1× | `jumpTo` |
| Vibração | Monumento acorda | [80, 40, 120] ms | — | 1× | Mantém (não é movimento visual) |

\* No protótipo, `scan` anima `top`; no app, use `transform: translateY()`.

**Halo do pin acordado:** é **fixo** (box-shadow estático). Não animar `box-shadow` em loop.


## Áreas de toque (correção de 07/12/2026)
Todo elemento tocável tem área de toque de **no mínimo 48 × 48**, **sem mudar o tamanho visual** do desenho:
- Links de texto ("Criar conta", "Entrar"): `display: inline-flex; min-height: 48px; align-items: center; padding: 0 4px`. O texto continua do mesmo tamanho; só a área invisível em volta cresce.
- Botões de ícone menores que 48 ("×" do cartão "Oxe", mostrar senha): manter o círculo desenhado e ampliar a área com um pseudo-elemento: `position: relative` e `::before { content: ''; position: absolute; inset: -8px; }` (ou o necessário para chegar a 48).
- "Ver história" do cartão "Oxe" (40 de altura): `min-height: 48px` com o mesmo padding horizontal, ou a técnica do pseudo-elemento, se a altura visual precisar ficar em 40.
- Deixe pelo menos 8 px entre áreas de toque vizinhas.
