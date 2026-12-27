// Confere se cada serviço público de sincronização está no ar: node testes/servicos.js
// Um aparelho cria uma sala, outro recebe ao vivo, um terceiro entra depois,
// e um quarto entra quando todos já saíram.
const fs = require('fs'), path = require('path'), vm = require('vm');
const ler = f => fs.readFileSync(path.join(__dirname, '..', 'gatilho', f), 'utf8');
const servidores = vm.runInNewContext(ler('config.js') + ';CONFIG.servidores', {});
const pausa = ms => new Promise(r => setTimeout(r, ms));
function aparelho(url, codigo, topico) {
  const mundo = { WebSocket, TextEncoder, TextDecoder, setTimeout, clearTimeout, setInterval, clearInterval, console, Uint8Array, document: { hidden: false, addEventListener() {}, removeEventListener() {} }, addEventListener() {}, removeEventListener() {} };
  const Sala = vm.runInNewContext(`${ler('config.js')};CONFIG.servidores=['${url}'];CONFIG.topico='${topico}';${ler('sala.js')};Sala`, mundo);
  const a = { estado: null, ligado: false };
  a.sala = Sala.entra(codigo, null, { estado: e => { a.estado = e; }, conexao: s => { a.ligado = s; }, vazia() {} });
  return a;
}
const ate = async (f, ms) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) return -1; await pausa(20); } return Date.now() - t; };
async function testa(url) {
  const topico = `glab-galera/teste/${Math.random().toString(36).slice(2)}/`, um = aparelho(url, 'TEST', topico), dois = aparelho(url, 'TEST', topico);
  const conecta = await ate(() => um.ligado && dois.ligado, 15000);
  if (conecta < 0) return `${url}: não conectou`;
  um.sala.publica({ fase: 'jogo', jogadas: [{ t: 'dica', texto: 'Ação', n: 2 }] });
  const vivo = await ate(() => dois.estado && dois.estado.jogadas[0].texto === 'Ação', 8000);
  await pausa(2000);
  const quatro = aparelho(url, 'TEST', topico), tarde = await ate(() => quatro.estado, 10000);
  um.sala.fecha(); dois.sala.fecha(); quatro.sala.fecha(); // ninguém na sala: só o serviço tem a partida
  await pausa(1000);
  const tres = aparelho(url, 'TEST', topico), depois = await ate(() => tres.estado, 15000);
  tres.sala.fecha();
  return `${url}: conectou em ${conecta} ms, ao vivo ${vivo < 0 ? 'FALHOU' : vivo + ' ms'}, quem chega depois ${tarde < 0 ? 'FALHOU' : tarde + ' ms'}, sala vazia guardada: ${depois < 0 ? 'não' : 'sim'}`;
}
Promise.all(servidores.map(testa)).then(r => {
  console.log(r.join('\n'));
  const bons = r.filter(x => !/FALHOU|não conectou/.test(x)).length;
  if (bons < r.length) console.log('::warning::Um dos serviços de sincronização falhou');
  process.exit(bons ? 0 : 1); // basta um para jogar
});
