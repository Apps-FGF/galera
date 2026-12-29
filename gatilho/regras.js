// Regras do Gatilho, sem nada de tela.
// A semente da partida + a rodada sorteiam sempre o mesmo tabuleiro e a mesma chave em qualquer aparelho.
// Escrito sem recursos novos do JavaScript, para abrir no navegador de TVs antigas.
const Regras = (() => {
  const CONS = 'BDFGLMNPRSTV', VOG = 'AEIOU';
  const EVITAR = new Set('PUTA PUTO PIRU PIPI TETA RABO BOBA BOBO TARA FODA FODE NUDE NUDA PEDO NEGA NEGO TOLA TOLO FEDE GAGA RAPE MIJO NAZI'.split(' '));
  const limpa = s => [...new Set(s.trim().split(/\s+/))];
  const junta = nivel => [].concat(...Object.keys(PALAVRAS).map(t => limpa(PALAVRAS[t][nivel])));
  const LISTAS = { facil: [...new Set(junta('facil'))] };
  LISTAS.dificil = [...new Set(LISTAS.facil.concat(junta('dificil')))];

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
  const arruma = s => s.normalize('NFD').replace(/[^a-z]/gi, '').toUpperCase();
  const valido = (c, n) => c.length === (n || 4) && [...c].every((l, i) => (i % 2 ? VOG : CONS).includes(l));
  function novoCodigo(n) { // 4 letras no presencial, 6 no online
    const de = s => s[Math.floor(Math.random() * s.length)];
    let c;
    do { c = ''; while (c.length < (n || 4)) c += de(CONS) + de(VOG); } while (EVITAR.has(c.slice(0, 4)) || EVITAR.has(c.slice(-4)));
    return c;
  }
  const rival = e => e === 'a' ? 'b' : 'a';

  // Tira n palavras diferentes a partir da posição p da lista embaralhada. Elas só voltam depois que a lista acaba.
  // "vistas" são as que já saíram na partida e não podem voltar enquanto houver outras.
  function palavras(semente, nivel, p, n, vistas) {
    const l = LISTAS[nivel], memo = {}, saem = [], evita = vistas.length + n <= l.length ? vistas : [];
    for (let k = p; saem.length < n; k++) {
      const volta = Math.floor(k / l.length);
      if (!memo[volta]) memo[volta] = embaralha(l, sorteio(`${semente}/${volta}`));
      const w = memo[volta][k % l.length];
      if (!saem.includes(w) && !evita.includes(w)) saem.push(w);
    }
    return saem;
  }

  // Modos:
  //   duelo     25 palavras. A dica de número X dá X tiros. Quem passa guarda os tiros que sobraram; quem erra perde todos.
  //   texas     igual ao duelo, e as palavras fechadas trocam de lugar e de dono depois que os dois bandos jogam.
  //   tiroteio  tabuleiro fixo de 25. Cada rodada sorteia 5 palavras: 2 de cada bando e 1 dinamite; o resto é de moradores.
  //             Só as acertadas (de um dos bandos) saem do sorteio: as outras, até a de morador que levou tiro, podem voltar com qualquer dono.
  //             2 tiros por bando. Ganha quem chegar à meta; os dois sempre completam a rodada, empate vai para mais uma,
  //             e quem começa alterna. Só empates seguidos muito acima da meta deixam menos de 5 palavras; aí abre outro tabuleiro.
  // Em todos, quem acerta a dinamite perde na hora, e palavra do outro bando conta para ele.
  //
  // p: {modo, semente, rodada, nivel, meta}. A partida é a lista de jogadas; desfazer é tirar a última.
  // {t:'dica',texto,n} · {t:'abre',i} · {t:'passa'} · {t:'leva'} (próxima rodada do tiroteio)
  function partida(p, jogadas) {
    const tiroteio = p.modo === 'tiroteio', base = `${p.semente}#${p.rodada}`;
    const primeiro = sorteio(base)() < .5 ? 'a' : 'b';
    const s = { vez: primeiro, volta: 1, mesa: 0, cartas: [], ordem: [], dica: null, tiros: 0, usados: 0, banco: { a: 0, b: 0 }, pontos: { a: 0, b: 0 }, faltam: { a: 0, b: 0 }, trocas: 0, fimVolta: false, vencedor: null, motivo: '' };
    const vistas = [], fechadas = () => s.ordem.filter(i => !s.cartas[i].aberta);
    function mesa(donos) {
      const lista = palavras(p.semente, p.nivel, (p.rodada - 1) * 25 + s.mesa * 25, 25, vistas);
      vistas.push(...lista);
      s.mesa++;
      s.cartas = lista.map((palavra, i) => ({ palavra, dono: donos ? donos[i] : 'n', aberta: false }));
      s.ordem = lista.map((_, i) => i);
    }
    function sorteiaCinco() {
      for (const c of s.cartas) if (c.dono === 'n') c.aberta = false;
      if (fechadas().length < 5) mesa();
      const f = fechadas(), cinco = embaralha(f, sorteio(`${base}~${s.volta}`)).slice(0, 5);
      for (const i of f) s.cartas[i].dono = 'n';
      cinco.forEach((i, k) => { s.cartas[i].dono = 'aabbx'[k]; });
      s.faltam = { a: 2, b: 2 };
    }
    if (tiroteio) { mesa(); sorteiaCinco(); }
    else {
      mesa(embaralha([...Array(9).fill(primeiro), ...Array(8).fill(rival(primeiro)), ...Array(7).fill('n'), 'x'], sorteio(base + '!')));
      s.faltam[primeiro] = 9; s.faltam[rival(primeiro)] = 8;
    }

    function embaralhaMesa() { // as fechadas trocam de lugar e de dono, dinamite também; as quantidades de cada bando não mudam
      const r = sorteio(`${base}~${s.volta}`), f = fechadas();
      const lugares = embaralha(f, r), donos = embaralha(f.map(i => s.cartas[i].dono), r);
      s.ordem = s.ordem.map(i => s.cartas[i].aberta ? i : lugares.pop());
      for (const i of f) s.cartas[i].dono = donos.pop();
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
        if (j.t === 'leva') { s.fimVolta = false; s.volta++; s.vez = s.volta % 2 ? primeiro : rival(primeiro); sorteiaCinco(); }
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
  return { LISTAS, arruma, valido, novoCodigo, partida };
})();
if (typeof module !== 'undefined') module.exports = Regras;
