// Regras do Gatilho, sem nada de tela.
// A semente da partida + a rodada sorteiam sempre o mesmo tabuleiro e a mesma chave em qualquer aparelho.
// Escrito sem recursos novos do JavaScript, para abrir no navegador de TVs antigas.
const Regras = (() => {
  const CONS = 'BDFGLMNPRSTV', VOG = 'AEIOU';
  const EVITAR = new Set('PUTA PUTO PIRU PIPI TETA RABO BOBA BOBO TARA FODA FODE NUDE NUDA PEDO NEGA NEGO TOLA TOLO FEDE GAGA RAPE MIJO NAZI'.split(' '));
  const limpa = s => [...new Set(s.trim().split(/\s+/))];
  const LISTAS = {};
  for (const c of Object.keys(PALAVRAS)) LISTAS[c] = limpa(PALAVRAS[c]);
  LISTAS.variadas = [...new Set(LISTAS.facil.concat(LISTAS.resto))];
  delete LISTAS.resto;

  function sorteio(texto) { // gerador com semente (FNV-1a + mulberry32)
    let h = 2166136261;
    for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => {
      h = (h + 0x6D2B79F5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function embaralha(lista, r) {
    const v = [...lista];
    for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; }
    return v;
  }
  const arruma = s => s.normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase().slice(0, 4);
  const valido = c => c.length === 4 && [...c].every((l, i) => (i % 2 ? VOG : CONS).includes(l));
  function novoCodigo() {
    const de = s => s[Math.floor(Math.random() * s.length)];
    let c;
    do c = de(CONS) + de(VOG) + de(CONS) + de(VOG); while (EVITAR.has(c));
    return c;
  }
  const rival = e => e === 'a' ? 'b' : 'a';

  // Tira n palavras diferentes a partir da posição p. Com várias categorias, cada uma entra com a mesma parte,
  // e as palavras de uma categoria só voltam depois que ela acaba.
  // "vistas" são as que já saíram na partida e não podem voltar enquanto houver outras.
  function palavras(semente, categorias, p, n, vistas) {
    const memo = {}, saem = [], total = new Set([].concat(...categorias.map(c => LISTAS[c]))).size;
    const evita = vistas && vistas.length + n <= total ? vistas : [];
    const serve = w => !saem.includes(w) && !evita.includes(w);
    const uma = (s, k) => {
      const c = categorias[k % categorias.length], l = LISTAS[c], q = Math.floor(k / categorias.length), nome = `${s}/${c}/${Math.floor(q / l.length)}`;
      if (!memo[nome]) memo[nome] = embaralha(l, sorteio(nome));
      return memo[nome][q % l.length];
    };
    for (let k = p; k < p + n; k++) { const w = uma(semente, k); if (serve(w)) saem.push(w); }
    for (let k = p; saem.length < n; k++) { const w = uma(semente + '+', k); if (serve(w)) saem.push(w); }
    return saem;
  }

  // Modos:
  //   duelo     25 palavras. A dica de número X dá X tiros. Quem passa guarda os tiros que sobraram; quem erra perde todos.
  //   texas     igual ao duelo, e as palavras fechadas trocam de lugar e de dono depois que os dois bandos jogam.
  //   tiroteio  5 palavras por rodada (2 de cada bando e 1 dinamite) e 2 tiros por bando. Ganha quem chegar à meta;
  //             os dois sempre completam a rodada, empate vai para mais uma, e quem começa alterna.
  // Em todos, quem acerta a dinamite perde na hora, e palavra do outro bando conta para ele.
  //
  // p: {modo, semente, rodada, categorias, meta}. A partida é a lista de jogadas; desfazer é tirar a última.
  // {t:'dica',texto,n} · {t:'abre',i} · {t:'passa'} · {t:'leva'} (próximas 5 palavras do tiroteio)
  function partida(p, jogadas) {
    const tiroteio = p.modo === 'tiroteio', base = `${p.semente}#${p.rodada}`;
    const primeiro = sorteio(base)() < .5 ? 'a' : 'b';
    const s = { vez: primeiro, volta: 1, cartas: [], ordem: [], dica: null, tiros: 0, usados: 0, banco: { a: 0, b: 0 }, pontos: { a: 0, b: 0 }, faltam: { a: 0, b: 0 }, trocas: 0, fimVolta: false, vencedor: null, motivo: '' };
    const da = (lista, donos) => {
      s.cartas = lista.map((palavra, i) => ({ palavra, dono: donos[i], aberta: false }));
      s.ordem = lista.map((_, i) => i);
      s.faltam = { a: donos.filter(d => d === 'a').length, b: donos.filter(d => d === 'b').length };
    };
    const vistas = [];
    const daCinco = () => {
      const lista = palavras(p.semente, p.categorias, (p.rodada - 1) * 50 + (s.volta - 1) * 5, 5, vistas);
      vistas.push(...lista);
      da(lista, embaralha(['a', 'a', 'b', 'b', 'x'], sorteio(`${base}~${s.volta}`)));
    };
    if (tiroteio) daCinco();
    else da(palavras(p.semente, p.categorias, (p.rodada - 1) * 25, 25), embaralha([...Array(9).fill(primeiro), ...Array(8).fill(rival(primeiro)), ...Array(7).fill('n'), 'x'], sorteio(base + '!')));

    function embaralhaMesa() { // as fechadas trocam de lugar e de dono, dinamite também; as quantidades de cada bando não mudam
      const r = sorteio(`${base}~${s.volta}`), fechadas = s.ordem.filter(i => !s.cartas[i].aberta);
      const lugares = embaralha(fechadas, r), donos = embaralha(fechadas.map(i => s.cartas[i].dono), r);
      s.ordem = s.ordem.map(i => s.cartas[i].aberta ? i : lugares.pop());
      for (const i of fechadas) s.cartas[i].dono = donos.pop();
    }
    function troca() {
      s.dica = null; s.tiros = 0; s.usados = 0; s.trocas++;
      s.vez = rival(s.vez);
      if (s.trocas % 2) return;
      if (tiroteio) {
        s.fimVolta = true;
        if (Math.max(s.pontos.a, s.pontos.b) >= p.meta && s.pontos.a !== s.pontos.b) { s.vencedor = s.pontos.a > s.pontos.b ? 'a' : 'b'; s.motivo = 'meta'; }
      } else {
        s.volta++;
        if (p.modo === 'texas') embaralhaMesa();
      }
    }
    for (const j of jogadas) {
      if (s.vencedor) break;
      if (s.fimVolta) {
        if (j.t === 'leva') { s.fimVolta = false; s.volta++; s.vez = s.volta % 2 ? primeiro : rival(primeiro); daCinco(); }
        continue;
      }
      if (j.t === 'dica' && !s.usados) { // antes do primeiro tiro dá para corrigir a dica
        const n = tiroteio ? Math.min(2, s.faltam[s.vez]) : j.n;
        s.dica = { texto: j.texto, n }; s.tiros = s.banco[s.vez] + n;
      } else if (j.t === 'passa') {
        if (s.dica && !tiroteio) s.banco[s.vez] = s.tiros;
        troca();
      } else if (j.t === 'abre' && s.dica && s.cartas[j.i] && !s.cartas[j.i].aberta) {
        const c = s.cartas[j.i];
        c.aberta = true; s.usados++; s.tiros--;
        if (c.dono === 'x') { s.vencedor = rival(s.vez); s.motivo = 'dinamite'; continue; }
        if (c.dono !== 'n') { s.faltam[c.dono]--; s.pontos[c.dono]++; }
        if (!tiroteio && c.dono !== 'n' && !s.faltam[c.dono]) { s.vencedor = c.dono; s.motivo = 'palavras'; continue; }
        if (c.dono !== s.vez || !s.tiros) { s.banco[s.vez] = 0; troca(); }
      }
    }
    return s;
  }
  return { LISTAS, arruma, valido, novoCodigo, partida, palavras };
})();
if (typeof module !== 'undefined') module.exports = Regras;
