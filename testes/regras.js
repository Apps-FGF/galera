// Confere as regras do Gatilho: node testes/regras.js
const fs = require('fs'), path = require('path'), vm = require('vm'), A = require('assert');
const ler = f => fs.readFileSync(path.join(__dirname, '..', 'gatilho', f), 'utf8');
const mundo = {}, R = vm.runInNewContext(`${ler('config.js')};${ler('palavras.js')};${ler('regras.js')};this.C=CONFIG;Regras`, mundo), C = mundo.C;
const rival = e => e === 'a' ? 'b' : 'a', dica = n => ({ t: 'dica', texto: 'x', n }), abre = i => ({ t: 'abre', i }), passa = { t: 'passa' }, leva = { t: 'leva' };
const de = (s, d) => s.cartas.map((c, i) => c.dono === d && !c.aberta ? i : -1).filter(i => i >= 0);

for (const c of C.categorias) {
  const l = R.LISTAS[c.id];
  A(l && l.length >= 40, c.id); A.equal(l.filter(w => w.length > 9).length, 0, c.id + ' tem palavra longa: ' + l.filter(w => w.length > 9));
  console.log(c.nome, l.length);
}
for (let k = 0; k < 400; k++) {
  const semente = 's' + k, P = { modo: 'duelo', semente, rodada: 1 + k % 30, categorias: k % 3 ? ['variadas'] : ['datas', 'universo', 'variadas'], meta: 6 };
  const J = (...j) => R.partida(P, j), z = J(), v = z.vez, o = rival(v), m = de(z, v);
  A.equal(new Set(z.cartas.map(c => c.palavra)).size, 25); A.deepEqual([m.length, de(z, o).length, de(z, 'n').length, de(z, 'x').length], [9, 8, 7, 1]);
  // duelo: X na dica são X tiros; sem dica não se atira
  A.equal(J(abre(m[0])).usados, 0);
  A.equal(J(dica(3)).tiros, 3); A.equal(J(dica(3), abre(m[0]), abre(m[1])).vez, v); A.equal(J(dica(3), abre(m[0]), abre(m[1]), abre(m[2])).vez, o);
  A.equal(J(dica(3), dica(2)).tiros, 2); A.equal(J(dica(3), abre(m[0]), dica(5)).tiros, 2);
  // guarda ao passar, soma na próxima, e o erro zera
  const g = [dica(3), abre(m[0]), passa]; A.equal(J(...g).banco[v], 2);
  A.equal(J(...g, passa, dica(2)).tiros, 4); A.equal(J(...g, passa, dica(2), passa).banco[v], 4); A.equal(J(...g, passa, passa).banco[v], 2);
  const erro = J(...g, passa, dica(2), abre(de(z, 'n')[0])); A.equal(erro.banco[v], 0); A.equal(erro.vez, o);
  A.equal(J(...g, dica(1), abre(de(z, 'n')[0])).banco[v], 2, 'erro de um não mexe no outro');
  A.equal(J(dica(1), abre(de(z, 'x')[0])).vencedor, o);
  A.equal(J(dica(9), ...m.map(abre)).vencedor, v); A.equal(J(dica(1), abre(de(z, o)[0])).faltam[o], 7);
  // texas: as fechadas trocam de lugar e de dono depois dos dois bandos; quantidades, palavras e abertas não mudam
  const T = (...j) => R.partida(Object.assign({}, P, { modo: 'texas' }), j), t1 = T(dica(2), abre(m[0]), passa), t2 = T(dica(2), abre(m[0]), passa, passa);
  A.equal(JSON.stringify(t1), JSON.stringify(J(dica(2), abre(m[0]), passa))); A.equal(t2.volta, 2); A.equal(t2.banco[v], 1);
  for (const d of 'abnx') A.equal(de(t2, d).length, de(t1, d).length);
  A.deepEqual(t2.cartas.map(c => c.palavra), t1.cartas.map(c => c.palavra)); A.equal(t2.cartas[m[0]].dono, v);
  A.notEqual(JSON.stringify(t1.cartas), JSON.stringify(t2.cartas)); A.notEqual(JSON.stringify(t1.ordem), JSON.stringify(t2.ordem));
  A.equal(t2.ordem.indexOf(m[0]), t1.ordem.indexOf(m[0])); A.equal(new Set(t2.ordem).size, 25);
  // tiroteio
  const Q = Object.assign({}, P, { modo: 'tiroteio' }), q = j => R.partida(Q, j);
  let j = [], s = q(j); const primeiro = s.vez, vistas = new Set();
  for (let volta = 1; volta <= 3; volta++) {
    A.deepEqual(['a', 'b', 'x'].map(d => de(s, d).length), [2, 2, 1]); s.cartas.forEach(c => vistas.add(c.palavra));
    A.equal(s.vez, volta % 2 ? primeiro : rival(primeiro));
    for (let x = 0; x < 2; x++) { const e = s.vez; j.push(dica(1)); A.equal(q(j).tiros, 2); for (const i of de(s, e)) j.push(abre(i)); s = q(j); }
    A(s.fimVolta); A.equal(s.pontos.a, volta * 2); A.equal(s.pontos.b, volta * 2); A.equal(s.vencedor, null, 'empate não ganha');
    A.equal(q(j.concat(dica(1))).dica, null); j.push(leva); s = q(j);
  }
  A.equal(vistas.size, 15);
  const e = s.vez; j.push(dica(2), ...de(s, e).map(abre)); s = q(j); A.equal(s.pontos[e], 8); A.equal(s.vencedor, null, 'o outro bando completa a rodada');
  A.equal(q(j.concat(passa)).vencedor, e);
  A.equal(q(j.concat(dica(2), abre(de(s, 'x')[0]))).vencedor, e);
}
{ // partida longa: 9 rodadas sem repetir, mesmo na menor lista
  const Q = { modo: 'tiroteio', semente: 'l', rodada: 7, categorias: ['datas'], meta: 99 }, j = [], v = new Set();
  for (let n = 1; n <= 9; n++) { R.partida(Q, j).cartas.forEach(c => v.add(c.palavra)); A.equal(v.size, n * 5); j.push(passa, passa, leva); }
  for (let n = 0; n < 9; n++) { A.equal(R.partida(Q, j).cartas.length, 5); j.push(passa, passa, leva); }
}
const u = new Set(); for (let r = 1; r <= 8; r++) R.partida({ modo: 'duelo', semente: 'u', rodada: r, categorias: ['variadas'] }, []).cartas.forEach(c => u.add(c.palavra));
A.equal(u.size, 200, 'palavras não repetem entre partidas');
let a = 0; const pos = Array(25).fill(0);
for (let k = 0; k < 4000; k++) { const s = R.partida({ modo: 'duelo', semente: 'k' + k, rodada: 1, categorias: ['facil'] }, []); if (s.vez === 'a') a++; pos[de(s, 'x')[0]]++; A(R.valido(R.novoCodigo())); }
A(a > 1800 && a < 2200, 'começo justo ' + a); A(Math.min(...pos) > 100, 'dinamite espalhada');
console.log('regras ok');
