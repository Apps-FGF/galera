// Regras do Codenames, sem nada de tela.
// Sem servidor: o código da sala + a rodada sorteiam sempre o mesmo tabuleiro e a mesma chave em qualquer celular.
const Regras = (() => {
  const CLASSICO = 'BDFGLM', FACIL = 'NPRSTV', CONS = CLASSICO + FACIL, VOG = 'AEIOU';
  const EVITAR = new Set('PUTA PUTO PIRU PIPI TETA RABO BOBA BOBO TARA FODA FODE NUDE NUDA PEDO NEGA NEGO TOLA TOLO FEDE GAGA RAPE MIJO NAZI'.split(' '));
  const limpa = s => [...new Set(s.trim().split(/\s+/))];
  const LISTAS = { facil: limpa(PALAVRAS.facil) };
  LISTAS.classico = [...new Set([...LISTAS.facil, ...limpa(PALAVRAS.resto)])];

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
  const pacote = c => FACIL.includes(c[0]) ? 'facil' : 'classico';
  function novoCodigo(tipo) {
    const de = s => s[Math.floor(Math.random() * s.length)];
    let c;
    do c = de(tipo === 'facil' ? FACIL : CLASSICO) + de(VOG) + de(CONS) + de(VOG); while (EVITAR.has(c));
    return c;
  }
  // 9 da equipe que começa, 8 da outra, 7 neutras e 1 assassino
  function tabuleiro(codigo, rodada) {
    const lista = LISTAS[pacote(codigo)], porVolta = Math.floor(lista.length / 25);
    const volta = Math.floor((rodada - 1) / porVolta), pos = (rodada - 1) % porVolta;
    // a lista só é embaralhada de novo quando acaba: palavras não se repetem entre rodadas
    const palavras = embaralha(lista, sorteio(codigo + '/' + volta)).slice(pos * 25, pos * 25 + 25);
    const r = sorteio(codigo + '#' + rodada), comeca = r() < .5 ? 'a' : 'b', outra = comeca === 'a' ? 'b' : 'a';
    const chave = embaralha([...Array(9).fill(comeca), ...Array(8).fill(outra), ...Array(7).fill('n'), 'x'], r);
    return { palavras, chave, comeca };
  }
  // A partida é a lista de jogadas; desfazer é tirar a última.
  // {t:'dica',texto,n} (n = 0: sem limite) · {t:'abre',i} · {t:'passa'}
  function situacao(tab, jogadas) {
    const s = { vez: tab.comeca, abertas: new Set(), dica: null, palpites: 0, vencedor: null, motivo: '', trocas: 0, faltam: { a: 0, b: 0 } };
    for (const c of tab.chave) if (c in s.faltam) s.faltam[c]++;
    const rival = e => e === 'a' ? 'b' : 'a';
    const troca = () => { s.vez = rival(s.vez); s.dica = null; s.palpites = 0; s.trocas++; };
    for (const j of jogadas) {
      if (s.vencedor) break;
      if (j.t === 'dica') { s.dica = { texto: j.texto, n: j.n }; s.palpites = 0; }
      else if (j.t === 'passa') troca();
      else if (j.t === 'abre' && !s.abertas.has(j.i)) {
        const c = tab.chave[j.i];
        s.abertas.add(j.i); s.palpites++;
        if (c === 'x') { s.vencedor = rival(s.vez); s.motivo = 'assassino'; }
        else {
          if (c in s.faltam && --s.faltam[c] === 0) { s.vencedor = c; s.motivo = 'palavras'; }
          else if (c !== s.vez || (s.dica && s.dica.n && s.palpites > s.dica.n)) troca();
        }
      }
    }
    return s;
  }
  return { LISTAS, arruma, valido, pacote, novoCodigo, tabuleiro, situacao, EVITAR };
})();
if (typeof module !== 'undefined') module.exports = Regras;
