# G*alera

Hub de jogos para família e amigos, com o visual da G./LAB. O primeiro jogo é o Codenames, em português.

HTML, CSS e JS puros, sem build, sem conta e sem servidor. Para abrir no computador: `npx http-server` nesta pasta.

## Como o Codenames funciona

- Um aparelho é a mesa: tabuleiro, placar e um código de sala de 4 letras.
- O espião-mestre digita o código no próprio celular e vê a chave.
- O código e o número da rodada sorteiam sempre o mesmo tabuleiro e a mesma chave. Por isso não há servidor, e as jogadas da mesa não aparecem nos outros aparelhos.
- A partida aberta fica só no `localStorage` do aparelho, na chave `glab-jogos-codenames`.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `config.js` | Nome do hub, nomes das equipes e opções de tempo |
| `palavras.js` | Lista de palavras (fáceis e as demais) |
| `regras.js` | Sorteio e regras, sem nada de tela |
| `app.js` | Telas |
| `styles.css` | Visual. `--marca` é o laranja do G*alera; `--a` e `--b` são as cores das equipes |
| `sw.js` | Uso sem internet. Troque o nome do `CACHE` a cada versão, mantendo o começo `glab-galera-` |
| `icons/` | Ícone do app: `icon.svg` e os PNGs feitos a partir dele |
| `testes/regras.js` | Teste das regras: `node testes/regras.js` |

**Cuidado:** mudar `palavras.js` ou o sorteio em `regras.js` muda os tabuleiros. Todos os celulares precisam abrir a mesma versão.

## Publicação

Pelo GitHub Pages, a partir da branch `gh-pages`, no endereço https://apps-fgf.github.io/galera/. Mudanças entram na `main` e depois vão para a `gh-pages`.

## Incluir um jogo

Crie uma tela `<main id="nome-do-jogo" class="tela" hidden>` no `index.html` e acrescente uma linha na lista `JOGOS` do `app.js`.

## Marca

O G é sempre branco. Só o `*` e os acentos levam o laranja (`#FF7A2E`). A fonte é a Jost.
