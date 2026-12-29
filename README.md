# G*alera

Hub de jogos para família e amigos, com o visual da G./LAB: https://apps-fgf.github.io/galera/

HTML, CSS e JS puros, sem build e sem conta. Cada jogo mora na própria pasta e tem a própria identidade.

## Gatilho (`gatilho/`)

Jogo de palavras no velho oeste, inspirado no Codenames. Dois bandos, as Cascavéis e os Coiotes. Cada um tem um **Xerife**, e os outros são os **Pistoleiros**. Quem acerta a dinamite perde na hora, em todos os modos.

| Modo | Como é |
| --- | --- |
| Duelo | 25 palavras (9, 8, 7 de moradores e 1 dinamite). A dica de número X dá X tiros. Quem passa guarda os tiros que sobraram; quem erra perde a vez e todos os tiros |
| Tiroteio | O tabuleiro de 25 não muda. A cada rodada, 5 palavras são sorteadas em segredo (2, 2 e 1 dinamite); só as acertadas saem do sorteio, as outras podem voltar com qualquer dono, com 2 tiros por bando. Ganha quem chegar à meta (8). Os dois sempre completam a rodada, empate vai para mais uma, e quem começa alterna. |
| Texas | O Duelo, e depois que os dois bandos jogam as palavras fechadas trocam de lugar e de dono |

Na versão **presencial**, a TV e os Xerifes dividem uma sala:

- **Assistir** (`gatilho/#tv`): TV ou celular. Mostra só o tabuleiro, ao vivo, sem o segredo e sem poder mexer.
- **Xerife** (`gatilho/#xerife`): vê de quem é cada palavra, dá as dicas e marca as palavras.

Os aparelhos se encontram por um código de 4 letras ou pelo QR code da TV.

Na versão **online** (`gatilho/#online`), cada um usa o próprio aparelho, de 4 a 8 jogadores, com nome, avatar e bando. O código tem 6 letras. Quem cria a sala escolhe os Xerifes, os Capitães e o modo, e pode desfazer jogadas ou tirar alguém. O Xerife da vez dá a dica, o Capitão da vez marca as palavras, e a conversa tem uma aba para todos e outra só do bando. Durante a partida, o Xerife só lê as duas. Se quem criou a sala cai, o primeiro jogador conectado assume.

### Sincronização presencial

Cada mudança manda a partida inteira para serviços MQTT públicos e gratuitos (lista em `gatilho/config.js`), que guardam a última e repassam aos outros aparelhos. O jogo usa todos ao mesmo tempo, então basta um no ar. Os serviços e o motivo de cada um ficam no `config.js`. Vale sempre a versão mais nova. Sem internet, o Xerife continua jogando, e os outros recebem tudo quando a conexão volta.

Os serviços são públicos: quem souber o código pode entrar na sala. Só passam por eles o código, as jogadas e as dicas, nenhum dado pessoal.

### Sincronização online

Usa os mesmos serviços, mas a sala é um conjunto de documentos (a partida, uma ficha e uma lista de mensagens por jogador), cada um com a sua versão; vale a maior. Detalhes no começo do `online.js`.

- Tudo sai do aparelho cifrado com uma chave tirada do código da sala, então o serviço público não lê nomes, conversa nem partida. Quem tem o código entra.
- A mensagem do bando leva outra cifra, com a chave particular de cada companheiro: os aparelhos do outro bando não conseguem abri-la.
- O segredo do tabuleiro **não** tem essa segunda proteção: todos os aparelhos da sala o recebem e só o do Xerife mostra. Quem souber programar e abrir as ferramentas do navegador consegue vê-lo. Foi escolha, para a partida não travar quando o celular do Xerife bloqueia a tela.
- O último a sair da sala apaga os documentos dos serviços. Se ninguém tocar em sair, eles ficam lá, cifrados.

### Arquivos

| Arquivo | O que tem |
| --- | --- |
| `config.js` | Nomes dos bandos e dos modos, meta do Tiroteio, tempos e serviços de sincronização |
| `palavras.js` | Palavras por tema, separadas em fáceis e difíceis. O jogador escolhe só Fácil ou Difícil (o catálogo inteiro) |
| `regras.js` | Sorteio e regras, sem nada de tela |
| `sala.js` | Sincronização |
| `online.js`, `telas-online.js`, `avatares.js` | Versão online: sala, cifra e conversa; telas; desenhos dos jogadores |
| `app.js`, `estilo.css`, `cena.svg` | Telas, visual e a cena do duelo |
| `qrcode.js` | [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), licença MIT |

O código evita recursos novos de JavaScript e CSS para abrir no navegador de TVs antigas (testado no Chromium 68). Mudar `palavras.js` ou o sorteio em `regras.js` muda os tabuleiros: todos os aparelhos precisam abrir a mesma versão.

## Incluir um jogo

Crie uma pasta com o jogo e acrescente uma linha em `JOGOS`, no `config.js` da raiz. Inclua os arquivos na lista do `sw.js`.

## Publicação

Pelo GitHub Pages, a partir da branch `gh-pages`. Mudanças entram na `main` e depois vão para a `gh-pages`. Troque o nome do `CACHE` no `sw.js` a cada versão, mantendo o começo `glab-galera-`.

Testes: `node testes/regras.js`, `node testes/servicos.js` e `node testes/online.js` (os dois últimos precisam de internet). Todos rodam no GitHub a cada mudança na `main`.

## Marca

No hub, o G é sempre branco e só o `*` e os acentos levam o laranja (`#FF7A2E`), com a fonte Jost. No Gatilho, as fontes são Rye e Zilla Slab. As três têm licença SIL Open Font License.
