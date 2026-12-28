// Confere as regras do Gatilho: node testes/regras.js
const fs = require('fs'), path = require('path'), vm = require('vm'), A = require('assert');
const ler = f => fs.readFileSync(path.join(__dirname, '..', 'gatilho', f), 'utf8');
const mundo = {}, R = vm.runInNewContext(`${ler('config.js')};${ler('palavras.js')};${ler('regras.js')};this.C=CONFIG;Regras`, mundo), C = mundo.C;
const rival = e => e === 'a' ? 'b' : 'a', dica = n => ({ t: 'dica', texto: 'x', n }), abre = i => ({ t: 'abre', i }), passa = { t: 'passa' }, leva = { t: 'leva' };
const de = (s, d) => s.cartas.map((c, i) => c.dono === d && !c.aberta ? i : -1).filter(i => i >= 0);

for (const n of C.niveis) {
  const l = R.LISTAS[n.id];
  A(l.length >= 100, n.id); A.equal(l.filter(w => w.length > 9).length, 0, n.id + ' tem palavra longa: ' + l.filter(w => w.length > 9));
  console.log(n.nome, l.length);
}
const donos = { a: 0, b: 0, x: 0, n: 0 };
for (let k = 0; k < 400; k++) {
  const semente = 's' + k, P = { modo: 'duelo', semente, rodada: 1 + k % 30, nivel: k % 3 ? 'dificil' : 'facil', meta: 6 };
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
  // tiroteio: tabuleiro fixo; a cada rodada, 5 das fechadas têm dono
  const Q = Object.assign({}, P, { modo: 'tiroteio' }), q = j => R.partida(Q, j), lista = x => x.cartas.map(c => c.palavra).join();
  let j = [], s = q(j); const primeiro = s.vez, mesa = lista(s), segredos = new Set();
  for (let volta = 1; volta <= 3; volta++) {
    A.deepEqual(['a', 'b', 'x', 'n'].map(d => de(s, d).length), [2, 2, 1, 20 - (volta - 1) * 4]); segredos.add(['a', 'b', 'x'].map(d => de(s, d)).join('/'));
    A.equal(lista(s), mesa); A.deepEqual([...s.ordem], [...Array(25).keys()], 'posição não muda');
    A.equal(s.vez, volta % 2 ? primeiro : rival(primeiro));
    for (let x = 0; x < 2; x++) { const e = s.vez; j.push(dica(1)); A.equal(q(j).tiros, 2); for (const i of de(s, e)) j.push(abre(i)); s = q(j); A.equal(s.cartas.filter(c => c.aberta && c.dono === e).length, volta * 2); }
    A(s.fimVolta); A.equal(s.pontos.a, volta * 2); A.equal(s.pontos.b, volta * 2); A.equal(s.vencedor, null, 'empate não ganha');
    A.equal(q(j.concat(dica(1))).dica, null); j.push(leva); s = q(j);
  }
  A.equal(segredos.size, 3);
  const e = s.vez, quase = j.concat(dica(2), ...de(s, e).map(abre)), z4 = q(quase); A.equal(z4.pontos[e], 8); A.equal(z4.vencedor, null, 'o outro bando completa a rodada');
  A.equal(q(quase.concat(passa)).vencedor, e); A.equal(q(quase.concat(passa)).motivo, 'meta');
  A.equal(q(quase.concat(dica(2), abre(de(z4, 'x')[0]))).vencedor, e);
  // erro em morador passa a vez, não dá ponto, e a palavra volta na rodada seguinte
  const mo = de(s, 'n')[0], er = j.concat(dica(2), abre(mo)); A.equal(q(er).vez, rival(e)); A.equal(q(er).pontos.a + q(er).pontos.b, 12);
  A(q(er.concat(passa)).cartas[mo].aberta); const volta5 = q(er.concat(passa, leva)); A(!volta5.cartas[mo].aberta); A.equal(volta5.cartas.filter(c => c.aberta).length, 12);
  // as não acertadas podem cair de novo, para qualquer dono; as acertadas nunca
  j = []; s = q(j); const certa = de(s, s.vez)[0], sobra = de(s, s.vez)[1]; j.push(dica(2), abre(certa), passa, passa, leva);
  for (let k = 0; k < 10; k++) { s = q(j); A(s.cartas[certa].aberta); A.equal(s.cartas[certa].dono, primeiro); A.equal(['a', 'b', 'x'].reduce((t, d) => t + de(s, d).length, 0), 5); donos[s.cartas[sobra].dono]++; j.push(passa, passa, leva); }
  // empates acima da meta: até 10 a 10 cabe no mesmo tabuleiro; depois de 12 a 12, abre outro
  const alta = Object.assign({}, Q, { meta: 99 }); let f = [], ga = R.partida(alta, f);
  for (let volta = 1; volta <= 6; volta++) { A.equal(ga.mesa, 1); for (let x = 0; x < 2; x++) { f.push(dica(2), ...de(ga, ga.vez).map(abre)); ga = R.partida(alta, f); } f.push(leva); ga = R.partida(alta, f); }
  A.equal(ga.mesa, 2); A.equal(ga.pontos.a, 12); A.equal(ga.cartas.filter(c => mesa.split(',').includes(c.palavra)).length, 0);
}
// a palavra que sobrou cai em cada dono na proporção do sorteio: 2, 2 e 1 em 24
const tot = donos.a + donos.b + donos.x + donos.n;
for (const d of ['a', 'b', 'x']) A(Math.abs(donos[d] / tot - (d === 'x' ? 1 : 2) / 24) < .02, `${d} ${donos[d]}/${tot}`);
console.log('volta ao sorteio', donos);
const u = new Set(); for (let r = 1; r <= 8; r++) R.partida({ modo: 'duelo', semente: 'u', rodada: r, nivel: 'dificil' }, []).cartas.forEach(c => u.add(c.palavra));
A.equal(u.size, 200, 'palavras não repetem entre partidas');
let a = 0; const pos = Array(25).fill(0);
for (let k = 0; k < 4000; k++) { const s = R.partida({ modo: 'duelo', semente: 'k' + k, rodada: 1, nivel: 'facil' }, []); if (s.vez === 'a') a++; pos[de(s, 'x')[0]]++; A(R.valido(R.novoCodigo())); }
A(a > 1800 && a < 2200, 'começo justo ' + a); A(Math.min(...pos) > 100, 'dinamite espalhada');
console.log('regras ok');
