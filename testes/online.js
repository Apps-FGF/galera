// Confere a versão online em cada serviço público: node testes/online.js [endereço]
// Três jogadores ao vivo, conversa geral e só do bando, partida, e um quarto que chega depois.
const fs = require('fs'), path = require('path'), vm = require('vm'), A = require('assert');
const ler = f => fs.readFileSync(path.join(__dirname, '..', 'gatilho', f), 'utf8');
const servidores = process.argv[2] ? [process.argv[2]] : vm.runInNewContext(ler('config.js') + ';CONFIG.servidores', {});
const pausa = ms => new Promise(r => setTimeout(r, ms));
const ate = async (nome, f) => { const t = Date.now(); while (!f()) { if (Date.now() - t > 20000) throw new Error('não chegou: ' + nome); await pausa(30); } return Date.now() - t; };
async function aparelho(url, codigo) {
  const mundo = { WebSocket, TextEncoder, TextDecoder, crypto, btoa, atob, setTimeout, clearTimeout, setInterval, clearInterval, console, document: { hidden: false, addEventListener() {}, removeEventListener() {} }, addEventListener() {}, removeEventListener() {} };
  const O = vm.runInThisContext(`(w => { const {${Object.keys(mundo)}} = w; ${ler('config.js')};CONFIG.servidores=['${url}'];CONFIG.online.topico='glab-galera/teste-online/';${ler('sala.js')};${ler('online.js')};return Online; })`)(mundo);
  const id = await O.novaIdentidade(), a = { O, id };
  a.sala = await O.entra(codigo, id, null, { mudou() {}, conexao() {}, vazia() {} });
  return a;
}
async function testa(url) {
  const codigo = 'T' + Math.random().toString(36).slice(2), l = await Promise.all([1, 2, 3].map(() => aparelho(url, codigo))), [a, b, c] = l.map(x => x.sala);
  const tem = (s, t) => s.mensagens().some(m => m.texto === t);
  try {
    await ate('conexão', () => l.every(x => x.sala.ligado()));
    a.publica(l[0].O.novoEstado(a.eu));
    a.apresenta({ nome: 'Um', avatar: 0, time: 'a' }); b.apresenta({ nome: 'Dois', avatar: 1, time: 'a' }); c.apresenta({ nome: 'Três', avatar: 2, time: 'b' });
    await ate('fichas', () => l.every(x => x.sala.estado() && x.sala.jogadores().length === 3));
    a.fala('oi, gente'); a.fala('só nós', true);
    const ms = await ate('conversa', () => tem(b, 'só nós') && tem(b, 'oi, gente') && tem(c, 'oi, gente'));
    await pausa(500); A(!tem(c, 'só nós'));
    const cifrada = c.docs()['c-' + a.eu].d.m[1]; A(cifrada.b === 'a' && !cifrada.p[c.eu], 'o outro bando não recebe a chave');
    a.publica({ fase: 'jogo' }); await ate('início', () => b.estado().fase === 'jogo');
    b.publica({ jogadas: [{ t: 'dica', texto: 'Ação', n: 2 }] }); await ate('jogada', () => [a, c].every(s => s.estado().jogadas.length === 1));
    const d = await aparelho(url, codigo); l.push(d); d.sala.apresenta({ nome: 'Quatro', avatar: 3, time: 'b' });
    await ate('quem chega depois', () => l.every(x => x.sala.jogadores().length === 4) && d.sala.jogadores().length === 4 && d.sala.estado().jogadas.length === 1 && tem(d.sala, 'oi, gente'));
    for (const x of l) { await x.sala.sai(); await ate('despedida', () => l.every(y => y.sala.ficha(x.id.id).saiu)); }
    return `${url}: ok, conversa em ${ms} ms`;
  } catch (e) { return `${url}: FALHOU, ${e.message}`; } finally { await pausa(300); for (const x of l) x.sala.fecha(); }
}
Promise.all(servidores.map(testa)).then(r => {
  console.log(r.join('\n'));
  const bons = r.filter(x => !/FALHOU/.test(x)).length;
  if (bons < r.length) console.log('::warning::Um dos serviços falhou na versão online');
  process.exit(bons ? 0 : 1); // basta um para jogar
});
