# G*alera

Hub de jogos para família e amigos, com o visual da G./LAB: https://apps-fgf.github.io/galera/

HTML, CSS e JS puros, sem build e sem conta. Cada jogo mora na própria pasta e tem a própria identidade.

## Gatilho (`gatilho/`)

Jogo de palavras no velho oeste, inspirado no Codenames. Dois bandos, as Cascavéis e os Coiotes. Cada um tem um **Xerife**, e os outros são os **Pistoleiros**. Quem acerta a dinamite perde na hora, em todos os modos.

| Modo | Como é |
| --- | --- |
| Duelo | 25 palavras (9, 8, 7 de moradores e 1 dinamite). A dica de número X dá X tiros. Quem passa guarda os tiros que sobraram; quem erra perde a vez e todos os tiros |
| Tiroteio | O tabuleiro de 25 não muda. A cada rodada, 5 das palavras ainda fechadas são sorteadas em segredo (2, 2 e 1 dinamite), com 2 tiros por bando. Ganha quem chegar à meta (8). Os dois sempre completam a rodada, empate vai para mais uma, e quem começa alterna. Com menos de 5 fechadas, ganha quem tem mais acertos; empate abre outro tabuleiro |
| Texas | O Duelo, e depois que os dois bandos jogam as palavras fechadas trocam de lugar e de dono |

Só a versão presencial existe. A remota (chat, avatares) aparece como "em breve".

- **Assistir** (`gatilho/#tv`): TV ou celular. Mostra só o tabuleiro, ao vivo, sem o segredo e sem poder mexer.
- **Xerife** (`gatilho/#xerife`): vê de quem é cada palavra, dá as dicas e marca as palavras.

Os aparelhos se encontram por um código de 4 letras ou pelo QR code da TV.

### Sincronização

Cada mudança manda a partida inteira para serviços MQTT públicos e gratuitos (lista em `gatilho/config.js`), que guardam a última e repassam aos outros aparelhos. O jogo usa todos ao mesmo tempo, então basta um no ar. Vale sempre a versão mais nova. Sem internet, o Xerife continua jogando, e os outros recebem tudo quando a conexão volta.

Os serviços são públicos: quem souber o código pode entrar na sala. Só passam por eles o código, as jogadas e as dicas, nenhum dado pessoal.

### Arquivos

| Arquivo | O que tem |
| --- | --- |
| `config.js` | Nomes dos bandos e dos modos, meta do Tiroteio, tempos e serviços de sincronização |
| `palavras.js` | Palavras por tema, separadas em fáceis e difíceis. O jogador escolhe só Fácil ou Difícil (o catálogo inteiro) |
| `regras.js` | Sorteio e regras, sem nada de tela |
| `sala.js` | Sincronização |
| `app.js`, `estilo.css`, `cena.svg` | Telas, visual e a cena do duelo |
| `qrcode.js` | [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), licença MIT |

O código evita recursos novos de JavaScript e CSS para abrir no navegador de TVs antigas (testado no Chromium 68). Mudar `palavras.js` ou o sorteio em `regras.js` muda os tabuleiros: todos os aparelhos precisam abrir a mesma versão.

## Incluir um jogo

Crie uma pasta com o jogo e acrescente uma linha em `JOGOS`, no `config.js` da raiz. Inclua os arquivos na lista do `sw.js`.

## Publicação

Pelo GitHub Pages, a partir da branch `gh-pages`. Mudanças entram na `main` e depois vão para a `gh-pages`. Troque o nome do `CACHE` no `sw.js` a cada versão, mantendo o começo `glab-galera-`.

Testes: `node testes/regras.js` e `node testes/servicos.js` (precisa de internet). Os dois rodam no GitHub a cada mudança na `main`.

## Marca

No hub, o G é sempre branco e só o `*` e os acentos levam o laranja (`#FF7A2E`), com a fonte Jost. No Gatilho, as fontes são Rye e Zilla Slab. As três têm licença SIL Open Font License.
