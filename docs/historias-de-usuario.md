# Histórias de Usuário — RecGO

**Versão:** 07/12/2026 (anterior: 03/12/2026)
**Escopo:** MVP do app web para celular (mobile-first), apresentado à banca em 15/12/2026
**Documentos relacionados:** `visao-do-produto.md`, `requisitos.md` (RF01 a RF13, RNF01 a RNF08)

## Como ler este documento

Cada história segue o formato **Como [persona], quero [ação], para [benefício]** e traz critérios de aceitação verificáveis. A história só está pronta quando todos os critérios são atendidos no app.

| Situação | Significado |
| --- | --- |
| Mantida | Já implementada; o comportamento não muda, só passa a existir no app |
| Alterada | Já implementada; muda no MVP (o que muda vem destacado) |
| Nova | Ainda não existe |

**Prioridade no MVP:** todas as histórias são **essenciais**, exceto a HU09 (trilhas), que ficou **fora do MVP** em 03/12/2026.

## Personas

- **Turista / explorador urbano (principal):** visitante que quer conhecer a história e a cultura de Recife e Olinda de forma interativa e autônoma, sem guia físico nem pesquisa prévia extensa.
- **Estudante (secundária):** aluno que usa o app em aulas de campo ou por conta própria para aprender sobre o patrimônio de forma gamificada.
- **Professor (secundária):** educador que usa o app como apoio em aulas de campo.
- **Morador local (secundária):** pessoa interessada em redescobrir o patrimônio da própria cidade.
- **Apresentador da equipe:** integrante do time que demonstra o app à banca.

## Visão geral

| Épico | Histórias |
| --- | --- |
| Acesso | HU01, HU15 |
| Exploração | HU07, HU16 |
| Resgate | HU02, HU03, HU04 |
| Conteúdo | HU08, HU17 |
| Progressão | HU05, HU06, HU09, HU10 |
| Memória da jornada | HU11, HU12 |
| Apoio | HU13, HU14, HU18 |

---

## Épico: Acesso

### HU01 – Cadastro e login · *Alterada* · RF01

Como turista, quero me cadastrar e entrar no aplicativo, para manter meu progresso, pontos e brindes salvos na minha conta.

**Critérios de aceitação**
- Posso criar uma conta informando nome, e-mail e uma senha de 6 a 72 caracteres.
- Se a senha for curta ou longa demais, vejo uma mensagem clara.
- Posso entrar com minhas credenciais e sou levado ao mapa.
- Minha sessão dura até 24 horas; depois disso, volto ao login.
- Com credenciais inválidas, vejo uma mensagem de erro clara.
- Minha senha é armazenada somente como hash (bcrypt).

**O que muda:** o cadastro e o login passam a acontecer no novo site em React, pensado para o celular. A sessão fica guardada no navegador.

### HU15 – Entrar sem cadastro · *Nova* · RF10

Como turista, quero entrar no app sem preencher cadastro, para começar a explorar na hora.

**Critérios de aceitação**
- Na tela inicial existe o botão "Entrar como visitante".
- Ao tocar nele, entro direto no mapa, sem preencher nenhum campo.
- Como visitante, posso resgatar monumentos, responder ao quiz e consultar meu diário, como um usuário cadastrado.

---

## Épico: Exploração

### HU07 – Explorar pelo mapa · *Alterada* · RF06

Como explorador urbano, quero ver um mapa com minha posição em tempo real e os pontos históricos ao meu redor, para decidir para onde ir sem depender de guia ou pesquisa prévia.

**Critérios de aceitação**
- O app pede permissão de localização e mostra minha posição com um marcador nas cores do RecGO.
- O marcador tem um cone que mostra para onde estou virado, quando o navegador fornece a bússola, e se move de forma suave, sem pulos, conforme eu ando.
- Vejo os 14 monumentos (7 de Olinda e 7 do Recife) como ícones no mapa.
- O mapa é visto de cima; posso inclinar a câmera com dois dedos, se quiser.
- Se eu arrastar o mapa para outra área, o botão "Centralizar em mim" traz a câmera de volta para minha posição.
- Os monumentos que já resgatei aparecem com um check verde.
- Se eu negar o GPS, ainda consigo navegar pelo mapa e ver os monumentos.

**O que muda:** o mapa passa a ter marcador com cone de direção e as cores do RecGO; o destaque de 200 m dá lugar aos estados da HU16; a alternância entre Mapa e Lista e o filtro "Perto de mim" saem do MVP, substituídos pelo botão "Centralizar em mim".

### HU16 – Ver o monumento acordar quando chego perto · *Nova* · RF06, RF11

Como turista, quero perceber quando cheguei perto de um monumento, para saber que posso resgatá-lo.

**Critérios de aceitação**
- Em volta do meu marcador há um anel transparente que representa 80 m em escala real, com uma onda que pulsa até a borda.
- Monumentos fora do anel aparecem adormecidos: posso ver as informações deles, mas não resgatá-los.
- Quando um monumento entra no anel, ele acorda: ganha destaque visual e o celular vibra, onde o navegador permitir.
- Com o monumento acordado, o desafio de observação fica disponível; o botão de leitura do QR só aparece depois que toco em "Concluí o desafio".

---

## Épico: Resgate

### HU02 – Ler o QR Code no monumento · *Alterada* · RF02

Como turista, quero escanear o QR Code de um monumento com a câmera do celular, para registrar minha visita de forma rápida e prática.

**Critérios de aceitação**
- Com o monumento acordado e o desafio de observação concluído, toco em "Escanear QR" e o app abre a câmera, pedindo permissão se for preciso.
- Ao ler um QR Code válido, o app envia o resgate daquele monumento.
- Se a câmera falhar ou a permissão for negada, vejo uma mensagem explicando o problema e a opção de digitar o código (HU03).

**O que muda:** a leitura continua pela câmera no navegador, agora no novo site, e só fica disponível com o monumento acordado. Como no site, o QR vem depois do desafio de observação.

### HU03 – Digitar o código manualmente · *Alterada* · RF02

Como turista, quero digitar o código do monumento, para registrar minha visita mesmo quando a câmera não funciona ou o QR Code está danificado.

**Critérios de aceitação**
- Embaixo de cada QR Code há um código curto, de 8 caracteres fáceis de ler (como `K7P2-QX9M`).
- Existe um campo para digitar esse código.
- O código digitado passa pela mesma validação da leitura pela câmera, inclusive a de proximidade.

**O que muda:** o código digitável deixa de ser o nome do monumento (como `OLI_CATEDRAL_SE`) e passa a ser um código curto aleatório.

### HU04 – Resgatar sem fraude · *Alterada* · RF03, RF11

Como turista, quero que cada monumento só dê pontos uma vez e apenas para quem está no local, para que a pontuação seja justa.

**Critérios de aceitação**
- O sistema só aceita códigos que existem no cadastro de monumentos; os códigos são aleatórios e não podem ser adivinhados pelo nome.
- O resgate só é aceito se eu estiver perto **daquele** monumento: até 80 m, mais a margem de erro informada pelo GPS, com no máximo 50 m de folga.
- Se eu estiver longe demais, o resgate é recusado e vejo uma mensagem explicando o motivo.
- Minha posição é enviada só no momento do resgate e não fica armazenada.
- Se eu tentar resgatar o mesmo monumento de novo, o sistema recusa e informa que já foi resgatado.
- Duas requisições simultâneas do mesmo resgate não duplicam os pontos: a repetida é recusada.

**O que muda:** entram a checagem de proximidade e os códigos aleatórios.

---

## Épico: Conteúdo

### HU08 – Receber pílulas de lore · *Alterada* · RF07

Como turista, quero ler uma pílula de lore curta e envolvente ao abrir um ponto histórico, para aprender a história do local de forma leve, sem textões.

**Critérios de aceitação**
- Vejo uma pílula curta (cerca de 50 palavras) sobre o monumento, com um desafio de observação de uma frase.
- A primeira pílula que vejo é uma das 3 variantes aprovadas do monumento, sorteada.
- Ao tocar em "Próxima camada", vejo as outras variantes em sequência, e só volto a uma pílula repetida depois de ter visto todas.
- A tela mostra em que camada estou e quantas existem (por exemplo, "camada 2 de 3").
- Posso ler as pílulas mesmo com o monumento adormecido, sem estar no local.
- Se o conteúdo não carregar, vejo uma mensagem amigável e posso tentar de novo.

**O que muda:** antes, "Próxima camada" sorteava evitando só a pílula atual, e o turista podia ver 1 → 2 → 1 sem nunca chegar à 3. Agora todas aparecem antes de repetir, o que importa porque as respostas do quiz (HU17) vêm dessas pílulas.

### HU17 – Responder ao quiz do monumento · *Nova* · RF12

Como turista, quero responder a perguntas sobre o lugar que acabei de visitar, para testar o que aprendi e ganhar pontos extras.

**Critérios de aceitação**
- Depois de um resgate confirmado em um dos 6 monumentos das missões, aparece o desafio "Mostre que você conhece este lugar".
- O desafio tem 3 perguntas de múltipla escolha, com 4 alternativas cada, uma tirada de cada uma das 3 pílulas daquele monumento.
- Só aparecem perguntas aprovadas pela equipe.
- Se eu acertar pelo menos 2 das 3 perguntas, ganho 100 pontos extras e o selo "Conhecedor" daquele monumento, uma única vez.
- Cada pergunta aceita uma única resposta; respondo as 3 e, no fim, vejo quais acertei e quais errei, sem que as respostas certas sejam reveladas.
- Se eu acertar menos de 2, posso refazer o quiz inteiro.
- Errar o quiz nunca tira a conquista do monumento que eu já resgatei.

---

## Épico: Progressão

### HU05 – Acumular pontos · *Alterada* · RF04

Como turista, quero ver meus pontos aumentarem a cada monumento visitado e a cada missão concluída, para sentir progresso e me motivar a explorar mais lugares.

**Critérios de aceitação**
- Ao confirmar uma conquista inédita, ganho 150 pontos pelo monumento e meus pontos totais são atualizados.
- A conquista, os pontos, o brinde e as missões concluídas são gravados juntos: ou acontece tudo, ou nada.
- Subo de nível a cada 500 pontos.
- O novo total, o nível e a barra de progresso aparecem na tela de recompensa.

**O que muda:** cada monumento passa de 10 para 150 pontos, para que a visita valha mais que o quiz (100) e se aproxime das missões (200). O nível passa a subir a cada 500 pontos (antes, a cada 100), para não pular a cada resgate.

### HU06 – Ver minha galeria de brindes · *Mantida* · RF05

Como turista, quero receber e ver selos digitais ao resgatar monumentos, para ter uma lembrança colecionável da minha jornada.

**Critérios de aceitação**
- O selo do monumento é associado ao meu perfil.
- A tela de recompensa mostra o selo conquistado logo após o resgate.
- Posso consultar todos os meus selos e ampliá-los com um toque.

### HU09 – Seguir trilhas históricas temáticas · *Fora do MVP* · RF08

Como explorador urbano, quero seguir uma trilha temática com uma sequência de monumentos, para explorar a cidade com um roteiro organizado e um objetivo claro.

**Situação:** cortada do MVP em 03/12/2026. O backend continua com as rotas de trilhas, para uma próxima versão.

### HU10 – Completar missões visitando os lugares · *Mantida* · RF08

Como turista, quero cumprir missões ao registrar minhas visitas, para transformar a exploração num desafio divertido e educativo.

**Critérios de aceitação**
- A missão é concluída automaticamente quando a regra é satisfeita no resgate de um monumento.
- Guardião do Alto da Sé e Embaixador do Marco Zero exigem resgatar 3 monumentos específicos; Explorador das Duas Cidades exige resgatar um monumento de Olinda e um do Recife no mesmo dia.
- Cada missão concluída soma 200 pontos e aparece na tela de recompensa.
- Cada missão só pode ser concluída uma vez por usuário.
- Posso ver o progresso das missões.

---

## Épico: Memória da jornada

### HU11 – Salvar favoritos e pílulas · *Mantida* · RF09

Como turista, quero favoritar pontos turísticos e salvar as pílulas de que gostei, para reler o conteúdo depois.

**Critérios de aceitação**
- Na tela do monumento, posso favoritar e desfavoritar o ponto histórico.
- Posso salvar uma pílula, sem que ela fique duplicada na minha lista.
- Os itens salvos ficam vinculados à minha conta e só eu os vejo.

### HU12 – Consultar meu diário de exploração · *Mantida* · RF09, RNF03

Como turista, quero ver o histórico das minhas conquistas e missões, para relembrar a viagem como um diário de bordo.

**Critérios de aceitação**
- Posso ver as conquistas e missões que concluí.
- Posso consultar meus favoritos e minhas pílulas salvas.
- Se eu estiver sem internet, o app informa claramente que é preciso estar conectado.

---

## Épico: Apoio

### HU13 – Usar o app em aula de campo · *Alterada* · RF02, RF07, RF08

Como professor, quero que meus alunos usem o app durante uma visita pela cidade, para complementar a aula com uma atividade gamificada de educação patrimonial.

**Critérios de aceitação**
- Cada aluno pode usar sua própria conta e acompanhar seu progresso.
- As missões podem ser feitas em grupo, cada um no seu celular.
- O app abre no navegador do celular, Android ou iPhone, por link ou QR Code, sem instalação.

**O que muda:** o app continua no navegador, agora pensado para o celular; as trilhas saem do MVP.

### HU14 – Redescobrir minha cidade · *Mantida* · RF06, RF07

Como morador local, quero explorar monumentos e bairros históricos da minha própria cidade, para conhecer melhor o patrimônio pelo qual passo todos os dias.

**Critérios de aceitação**
- Posso usar o app em qualquer ponto coberto pelos monumentos, sem ser turista.
- Posso ver outras variantes de pílula mesmo em locais que já conheço.

### HU18 – Demonstrar o app para a banca · *Nova* · RF13

Como apresentador da equipe, quero simular a chegada aos monumentos sem sair da sala, para que a banca veja o ciclo completo do app na apresentação.

**Critérios de aceitação**
- Cada monumento tem o botão "Teleportar", que move meu marcador até ele e o faz acordar.
- Na tela de escanear QR, o botão "Simular leitura" faz o resgate sem usar a câmera.
- Os dois botões só aparecem com o modo demo ligado.
- No servidor da apresentação, o modo demo desliga a checagem de distância, e o resgate pelos QR Codes do slide funciona de qualquer lugar.
- Fora do modo demo, a checagem de distância (HU04) vale normalmente.

---

## Rastreabilidade

| História | Requisitos | Situação | Prioridade |
| --- | --- | --- | --- |
| HU01 | RF01 | Alterada | Essencial |
| HU02 | RF02 | Alterada | Essencial |
| HU03 | RF02 | Alterada | Essencial |
| HU04 | RF03, RF11 | Alterada | Essencial |
| HU05 | RF04 | Alterada | Essencial |
| HU06 | RF05 | Mantida | Essencial |
| HU07 | RF06 | Alterada | Essencial |
| HU08 | RF07 | Alterada | Essencial |
| HU09 | RF08 | Fora do MVP | — |
| HU10 | RF08 | Mantida | Essencial |
| HU11 | RF09 | Mantida | Essencial |
| HU12 | RF09, RNF03 | Mantida | Essencial |
| HU13 | RF02, RF07, RF08 | Alterada | Essencial |
| HU14 | RF06, RF07 | Mantida | Essencial |
| HU15 | RF10 | Nova | Essencial |
| HU16 | RF06, RF11 | Nova | Essencial |
| HU17 | RF12 | Nova | Essencial |
| HU18 | RF13 | Nova | Essencial |

## Alterações de 03/12/2026 e 07/12/2026

- **HU17 (07/12):** uma resposta por pergunta; refaz o quiz inteiro se não atingir 2 acertos.
- **HU18 (07/12):** entra o "Simular leitura", só no modo demo.
- **HU07 (07/12):** monumentos já resgatados aparecem com check verde.
- **HU01, HU02, HU07, HU13, HU16:** o app passa a ser um site React mobile-first, aberto no navegador, no lugar do app React Native com APK. Vibração e cone de direção dependem do navegador.
- **HU09:** trilhas fora do MVP; HU12 e HU13 deixam de citar trilhas.

## Alterações em relação à versão de 28/11/2026

- **Novas:** HU15 (entrar sem cadastro), HU16 (monumento acorda), HU17 (quiz), HU18 (demonstração para a banca), e a persona "apresentador da equipe".
- **HU01, HU13:** o app passaria a ser instalado no Android (revertido em 03/12: continua no navegador).
- **HU02, HU03, HU04:** leitura do QR pelo app, código curto aleatório para digitação e checagem de proximidade no resgate.
- **HU07:** marcador com cone de direção, mapa visto de cima e botão "Centralizar em mim"; saem a lista e o filtro "Perto de mim".
- **HU05:** cada monumento passa de 10 para 150 pontos; o nível passa a subir a cada 500 pontos.
- **HU08:** "Próxima camada" percorre todas as variantes antes de repetir e mostra "camada X de 3".
- **HU09:** marcada como cortável.
- **HU14:** o critério passa a citar os monumentos, e não as trilhas, já que as trilhas são cortáveis.
