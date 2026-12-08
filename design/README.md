# RecGO · Pacote de handoff

> **Revisado contra os requisitos em 07/12/2026.** Quando este README e o design divergirem de `docs/requisitos.md`, valem os requisitos. Correções feitas na revisão:
> - os monumentos, as missões e as perguntas do quiz nas telas eram fictícios; a lista real está em "Monumentos reais";
> - as fotos e os selos fictícios foram trocados pelos reais do projeto, nomeados pelo `id_monumento`;
> - o leitor de QR segue o `CLAUDE.md` (`qr-scanner`).
>
> **Decisões tomadas em 07/12/2026:**
> - **"Simular leitura · modo demo"** (07) fica: só aparece com o modo demo ligado e resgata pelo id do monumento, por uma rota que só existe com `DEMO_MODE` (RF13). **"Reiniciar demo" não entra.**
> - **Quiz:** uma única resposta por pergunta, sem retorno na hora; as 3 respostas vão juntas ao servidor no fim, que mostra quais foram acertadas sem revelar as corretas; quem não chega a 2 acertos refaz o quiz inteiro (RF12). **Nas telas, o retorno aparece logo após cada resposta: no app, ele vai para a tela de resultado.**
> - **Áreas de toque:** sobem para 48 sem mudar o visual (ver o fim de `componentes.md`).
> - **Cor dos selos:** todos em `--dourado`; as cores `--fachada-*` não vão para o app.

App de turismo e exploração cultural de Recife e Olinda, no estilo jogo 2D. Um mapa geolocalizado acorda os monumentos quando o usuário chega perto. O resgate é por QR Code e há pílulas de história, desafio de observação e quiz bônus.

Este pacote é **referência de design** para implementar o app em **React + Vite + TypeScript**. Nada aqui é código do app.

```
handoff/
├─ README.md          ← este arquivo
├─ componentes.md     ← componentes, variantes, estados, medidas, animações
├─ tokens.css         ← variáveis CSS (cores, tipo, espaçamento, raios, sombras, alturas)
├─ telas/             ← 13 telas em HTML autônomo (abrir no navegador)
│  └─ _runtime/       ← motor do protótipo (support.js, image-slot.js) — só para as telas abrirem
├─ prints/            ← PNG de cada tela, 720 × 1600 (2×)
└─ assets/
   ├─ marca/          recgo-logo.png
   ├─ ilustracoes/    login-cidade.png
   ├─ rodapes/        rodape-olinda.png, rodape-recife.png
   ├─ monumentos/     <id_monumento>.jpg  (14 fotos reais, 1 a 14)
   ├─ selos/          <id_monumento>.png  (14 selos ilustrados, 1 a 14)
   └─ icones/         <nome>.svg e <nome>-preenchido.svg (Material Symbols Rounded 500)
```

## Avisos importantes
- **Tamanho:** as telas foram desenhadas em **360 × 800 px** (Android). O app deve ocupar **100% da largura** do celular e se adaptar à altura. Valide em 360 × 640 (pior caso) e 412 × 915.
- **Áreas seguras:** a barra de status (32) e a barra de gestos (24) foram desenhadas só para dar contexto. No app, use `env(safe-area-inset-*)`.
- **O mapa das telas é ilustrativo.** No app será **MapLibre GL JS + OpenFreeMap** (estilo Positron recolorido com as cores `--mapa-*` de `tokens.css`).
  - Prédios sem 3D, só rótulos de lugares e de água, vista de cima.
  - Rotação desligada; inclinação com dois dedos.
- **As telas HTML** carregam a fonte, o React e o MapLibre da internet, por isso precisam de conexão para abrir. Os botões do protótipo funcionam, mas o código interno **não** é a base do app.
- **Prints:** as animações (zzz, anel e onda) aparecem num quadro qualquer do ciclo.

## Telas

| Arquivo | Tela | O que faz | Para onde cada botão leva |
|---|---|---|---|
| `01-login` | Login | Entrar com e-mail e senha ou como visitante | **Entrar** → 03 · **Entrar como visitante** → 03 · **Criar conta** → 02 · olho → mostra a senha |
| `02-cadastro` | Cadastro | Criar conta (nome, e-mail, senha de 6 a 72) | **←** → 01 · **Criar conta** → 03 · **Entrar** → 01 |
| `03-mapa` | Mapa | Mostra o usuário, o anel de 80 m e os 14 pins. Quando um monumento acorda, aparece o cartão "Oxe" | **Pin** → 04 · **Ver história** (cartão "Oxe") → 05/06 · **×** fecha o cartão · **Centralizar em mim** · abas → 03/11/10/12 |
| `04-previa` | Prévia do monumento | Bandeja sobre o mapa com foto, cidade, nome, distância e estado (dormindo ou acordado) | **Ver história** → 05/06 · **Teleportar · modo demo** → leva o usuário até o monumento (acorda) · tocar no mapa → fecha (03) |
| `05-monumento-olinda` | Monumento (Olinda) | Arco com foto, as 3 pílulas de história, desafio de observação (só acordado) e rodapé de Olinda | **‹ Mapa** → 03 · **salvar** e **favoritar** (alternam) · **Próxima camada** · **Concluí o desafio** → 07 (desativado se dormindo) |
| `06-monumento-recife` | Monumento (Recife) | Igual à 05, com o rodapé do Recife | Igual à 05 |
| `07-escanear-qr` | Escanear QR | Câmera com moldura ou código de 8 caracteres; o servidor confirma a proximidade (80 m + a precisão do GPS, até 130 m; RF11) | **←** → 05/06 · **Simular leitura · modo demo** (só com o modo demo) → 08 · **Resgatar selo** → 08 (ou erro) |
| `08-recompensa` | Recompensa | Selo ganho, +150 pontos, total, nível e missão concluída (+200) | **Quiz bônus · +100 pontos** → 09 (só se o monumento tiver quiz) · **Voltar ao mapa** → 03 |
| `09-quiz-bonus` | Quiz bônus | 3 perguntas, uma resposta cada; as 3 vão juntas ao servidor no fim; resultado mostra acertos e erros sem revelar as certas; 2 acertos valem +100; menos de 2, refaz o quiz | **×** → 08/03 · alternativa → feedback · **Próxima pergunta** · no fim → 03 |
| `10-album` | Álbum | Grade com os 14 selos, resgatados e bloqueados | **Selo** → selo ampliado (modal) · abas |
| `11-missoes` | Missões | 3 missões com progresso e monumentos | Monumento da lista → 05/06 · abas |
| `12-perfil` | Perfil | Círculo com as iniciais (avatar está fora do MVP), nome, nível, pontos, card "Visse?" e Diário | **Reler a história** → 05/06 · **Diário de exploração** → 13 · **Sair** → 01 · abas |
| `13-diario` | Diário de exploração | Abas Histórias, Favoritos e Conquistas | **←** → 12 · abas internas · item → 05/06 |

**Estados de erro e de sistema** (abrem pelo painel do protótipo original, não há arquivo próprio): servidor acordando, sem internet, GPS negado, câmera negada, QR fora do raio, QR já resgatado, QR com teclado aberto e sessão expirada. Estão descritos em `componentes.md` (§11, §19, §20).

## Fluxo principal
```
03 Mapa ──pin──▶ 04 Prévia ──Ver história──▶ 05/06 Monumento
                                              │  pílulas 1 → 2 → 3 (Próxima camada)
                                              │  desafio de observação (só acordado, < 80 m)
                                              ▼  Concluí o desafio
                                        07 Escanear QR ──▶ 08 Recompensa ──▶ 09 Quiz bônus
                                                               │            (só nos 6 monumentos das missões)
                                                               └── Voltar ao mapa ──▶ 03
```
- **Acordar:** o monumento acorda quando o usuário está a ≤ 80 m. O pin fica acordado, aparece o cartão "Oxe" e o aparelho vibra.
- **Ler a história:** dá para ler as pílulas dormindo; resgatar o selo, só acordado.
- **Quiz bônus:** só existe nos 6 monumentos das missões: Igreja da Sé (1), Mirante da Sé (2), Mercado do Alto da Sé (3), Praça do Marco Zero (6), Rosa dos Ventos (7) e Marco Escultórico (8).
- **Pontos:** resgate +150 · quiz +100 (2 de 3, uma resposta por pergunta) · missão concluída +200 · sobe de nível a cada 500.
- **Modo demo (banca):** "Teleportar" na Prévia move o usuário até o monumento; "Simular leitura" no QR resgata sem câmera. Os dois só aparecem com o modo demo ligado.

## Dados de exemplo (devem vir da API)
Tudo o que está escrito nas telas é exemplo, menos os rótulos de interface:

| Dado | Exemplo nas telas | Origem no app |
|---|---|---|
| Usuário | "Marina Souza", iniciais "MS", marina@email.com | Sessão / perfil |
| Pontos e nível | 700 pts, Nível 2, "300 pontos para o nível 3" | Pontos de `GET /usuarios/me`; nível calculado no app (pontos ÷ 500 + 1) |
| Selos resgatados | 4 de 14 (os nomes nas telas são fictícios) | Conquistas de `GET /diario` e brindes de `GET /usuarios/me` |
| Monumentos | 14 (os nomes nas telas são fictícios; os reais estão abaixo) | `GET /monumentos` |
| Pílulas de lore | 3 camadas por monumento | Catálogo |
| Desafio de observação | 1 por monumento | Catálogo |
| Quiz | 3 perguntas × 6 monumentos (as perguntas nas telas são fictícias; as reais saem das pílulas e são aprovadas pela equipe) | Rotas do quiz (RF12) |
| Missões | Guardião do Alto da Sé (Igreja da Sé, Mirante e Mercado), Embaixador do Marco Zero (Praça do Marco Zero, Rosa dos Ventos e Marco Escultórico), Explorador das Duas Cidades (1 de Olinda + 1 do Recife no mesmo dia), +200 cada. As telas mostram 2 monumentos por missão: está errado, o app segue a API | `GET /missoes` (já traz progresso e total) |
| Histórias salvas e favoritos | Alto da Sé (camada 1), Sobrado Mourisco | Progresso do usuário |
| Distância | "a 820 m de você" | Calculada no aparelho (GPS) |
| Código do QR | K7P2-QX9M | Placa física / validação no servidor |

**Monumentos reais** (os nomes das telas e dos arquivos originais do protótipo eram fictícios). O id é o `id_monumento` do banco e o nome dos arquivos em `assets/`:

| id | Monumento | Cidade |
|---|---|---|
| 1 | Catedral de São Salvador do Mundo (Igreja da Sé) | Olinda |
| 2 | Água do Alto da Sé (Mirante da Sé) | Olinda |
| 3 | Mercado do Alto da Sé | Olinda |
| 4 | Observatório Astronômico do Alto da Sé | Olinda |
| 5 | Casa de Alceu Valença | Olinda |
| 6 | Praça Rio Branco (Praça do Marco Zero) | Recife |
| 7 | Rosa dos Ventos (obra de Cícero Dias) | Recife |
| 8 | Marco Zero de Pernambuco (Marco Escultórico) | Recife |
| 9 | Paço do Frevo | Recife |
| 10 | Museu Cais do Sertão | Recife |
| 11 | Igreja de Nossa Senhora da Misericórdia | Olinda |
| 12 | Casario Colonial da Ladeira da Misericórdia | Olinda |
| 13 | Ponte Maurício de Nassau | Recife |
| 14 | Caixa Cultural Recife | Recife |

Confirme os ids no banco (`GET /monumentos`) antes de ligar as imagens: esta tabela segue a ordem do script `popular_mvp_postgres.sql`.

## Assets: o que é final e o que é placeholder

| Arquivo | Situação |
|---|---|
| `marca/recgo-logo.png` | **Final** (logo enviado pela equipe) |
| `ilustracoes/login-cidade.png` | **Final** (ilustração enviada pela equipe) |
| `rodapes/rodape-olinda.png` | **Final** (ilustração enviada pela equipe) |
| `rodapes/rodape-recife.png` | **Final**, mas em **PNG**: não existe versão SVG (ver pendências) |
| `monumentos/<id_monumento>.jpg` | **Final.** Fotos reais dos 14 monumentos, do projeto original (direitos de uso e crédito ainda a confirmar) |
| `selos/<id_monumento>.png` | **Final.** Selos ilustrados dos 14 monumentos, do projeto original. Nas telas eles aparecem como "selo" listrado: no app, use estes arquivos |
| `_prototipo/monumentos/` e `_prototipo/selos/` | Imagens fictícias usadas só pelos HTML de `telas/` (nomes como `marco-zero.jpg`). **Não usar no app** |
| `icones/*.svg` | **Final.** Material Symbols Rounded, peso 500, `fill="currentColor"`. `*-preenchido.svg` é a versão cheia (aba ativa, favorito, salvo) |
| Foto do arco (05, 06) e da Prévia (04) | **PLACEHOLDER.** Nas telas aparece "Foto real: {monumento}". Usar a mesma foto de `monumentos/<id>.jpg` |

## Notas de implementação
- **Mapa:** use `maplibre-gl` + o estilo `https://tiles.openfreemap.org/styles/positron`, recolorido uma vez num JSON de estilo próprio (não em tempo real).
  - Pins e marcador do usuário como `Marker` HTML (`anchor: 'bottom'` nos pins).
  - O anel de 80 m é uma camada GeoJSON fixa. Faça a onda com CSS sobre o marcador, sem redesenhar o GeoJSON a cada quadro.
- **Localização:** `navigator.geolocation.watchPosition` com alta precisão. Bússola por `DeviceOrientationEvent`; no iOS, pedir permissão. Sem direção, esconda o cone.
- **Vibração:** `navigator.vibrate([80,40,120])` onde houver suporte.
- **Câmera e QR:** use a biblioteca `qr-scanner`, como define o `CLAUDE.md`. O código digitado é o caminho alternativo.
- **Teclado:** com um campo em foco, a barra de ação fixa some e o botão vai para logo abaixo do campo. Use `visualViewport` para detectar.
- **Fonte ampliada:** prefira `min-height` a alturas fixas e unidades `rem` para texto. O layout deve aguentar 130%.
- **Ícones:** importe os SVGs de `assets/icones/` como componentes (ex.: `vite-plugin-svgr`) e pinte com `currentColor`.
- **Sombra dura dos botões:** em CSS funciona direto (`--sombra-dura`).
- **Acessibilidade:**
  - `aria-label` em todo botão de ícone e em pins e selos; ícones decorativos com `aria-hidden`.
  - Mensagens de erro e de estado em `aria-live="polite"`.
  - Área de toque mínima de 48.
  - Respeitar `prefers-reduced-motion` (tabela em `componentes.md`).

## Pendências
1. **Rodapé do Recife em SVG:** o pedido era `rodape-recife.svg`, mas a ilustração só existe em PNG. Entregue como `rodape-recife.png`. Se for preciso vetor, a ilustração tem que ser redesenhada.
2. **Fotos reais dos monumentos:** resolvido; as 14 fotos do projeto original estão em `assets/monumentos/`. Falta confirmar direitos de uso e crédito.
3. **Arte dos selos:** resolvido; os 14 selos do projeto original estão em `assets/selos/`.
4. **Contraste abaixo do WCAG AA** (mantido por decisão da equipe):
   - branco sobre terracota: 4,2:1
   - terracota sobre areia: 3,6:1
   - azul-janela sobre areia: 4,3:1
   - dourado sobre verde: 3,4:1
   - placeholder: cerca de 2,6:1
5. **Alvos de toque menores que 48:** resolvido em 07/12. A área de toque sobe para 48 sem mudar o visual (ver "Áreas de toque" no fim de `componentes.md`).
6. **Pins sobrepostos:** no Recife Antigo os pins de 52 e 60 px ficam muito juntos e alguns se sobrepõem. Também podem cobrir a barra de status e as pílulas do topo (veja `prints/03-mapa.png`). Falta definir agrupamento (cluster) ou zoom mínimo.
7. **Card "Visse?" vazio:** o estado sem nenhuma história salva não está desenhado.
8. **Animação do selo entrando na Recompensa:** prevista, mas não desenhada; hoje a tela é estática.
9. **Cabeçalhos:** há três padrões (Monumento, simples e sobre o mapa); ainda não foram unificados num único componente.
10. **Tons e tamanhos soltos:** os listados no fim de `tokens.css` em "A SUBSTITUIR" aparecem nas telas, mas não devem ir para o app.
11. **Estados sem arquivo próprio:** os 8 estados de erro e de sistema estão no protótipo e descritos em `componentes.md`, mas não têm HTML nem print separados.
12. **Trilhas (RF08):** cortadas do MVP; não há tela.
13. **Recompensa em telas pequenas:** o conteúdo rola por baixo da barra fixa de dois botões. Confira em 360 × 640.
