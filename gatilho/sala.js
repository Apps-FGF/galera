// Sincronização da sala. Cada mudança manda a partida inteira. Quem chega depois recebe a última guardada no serviço
// ou pede (OLA) a quem já está na sala, porque nem todo serviço público guarda.
// Vale sempre a versão mais nova (v). Os serviços são públicos: tudo que chega é conferido antes de usar,
// e não se manda nenhum dado pessoal, só o código da sala, as jogadas e as dicas.
const Sala = (() => {
  const VALIDADE = 12 * 3600e3; // sala parada há mais de 12 h é tratada como vazia
  const OLA = 'ola';
  const eu = Math.random().toString(36).slice(2, 10);

  // Cliente MQTT 3.1.1 mínimo: conecta, assina um tópico (e o que estiver abaixo dele, com "ramos") e publica nele com QoS 0.
  function liga(url, topico, avisa, ramos) {
    const enc = new TextEncoder(), dec = new TextDecoder();
    let ws, buf = new Uint8Array(0), pronto = false, vivo = 0, espera = 1000, fim = false, religa, bate;
    const texto = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const pacote = (tipo, corpo) => {
      const t = [tipo]; let n = corpo.length;
      do { let d = n % 128; n = Math.floor(n / 128); if (n) d |= 128; t.push(d); } while (n);
      return new Uint8Array(t.concat(corpo));
    };
    const nn = Math.random().toString(36).slice(2, 5), LG = (...a) => console.log('DIAG', nn, Date.now() % 1e6, ...a); const manda = p => { LG('envia', ws && ws.readyState, p[0].toString(16), p.length); if (ws && ws.readyState === 1) ws.send(p); };
    function trata(tipo, c) { LG('recebe', tipo.toString(16), c.length, tipo >> 4 === 2 || tipo >> 4 === 9 ? [...c].join() : '');
      if (tipo >> 4 === 2) { if (c[1] === 0) manda(pacote(0x82, [0, 1, ...texto(topico + (ramos ? '/#' : '')), 0])); else ws.close(); }
      else if (tipo >> 4 === 9) { pronto = true; espera = 1000; avisa.pronto(true); }
      else if (tipo >> 4 === 3) {
        const n = c[0] * 256 + c[1], pos = 2 + n + (tipo & 6 ? 2 : 0);
        avisa.chegou(dec.decode(c.slice(pos)));
      }
    }
    function recebe(ev) {
      vivo = Date.now();
      const novo = new Uint8Array(ev.data), j = new Uint8Array(buf.length + novo.length);
      j.set(buf); j.set(novo, buf.length); buf = j;
      while (buf.length > 1) {
        let n = 0, m = 1, i = 1, d;
        do { if (i >= buf.length) return; if (i > 4) { ws.close(); return; } d = buf[i++]; n += (d & 127) * m; m *= 128; } while (d & 128);
        if (n > 65536) { ws.close(); return; }
        if (buf.length < i + n) return;
        const tipo = buf[0], corpo = buf.slice(i, i + n);
        buf = buf.slice(i + n);
        trata(tipo, corpo);
      }
    }
    function cai(e) { LG('CAI', e && e.type, e && e.code, e && e.reason, fim);
      clearInterval(bate); clearTimeout(religa);
      if (ws) { ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null; try { ws.close(); } catch (e) { /* já fechado */ } ws = null; }
      if (pronto) { pronto = false; avisa.pronto(false); }
      if (!fim) { religa = setTimeout(abre, espera); espera = Math.min(espera * 2, 15000); }
    }
    function abre() { LG('abre');
      buf = new Uint8Array(0); vivo = Date.now();
      try { ws = new WebSocket(url, 'mqtt'); } catch (e) { cai(); return; }
      ws.binaryType = 'arraybuffer';
      ws.onopen = () => manda(pacote(0x10, [...texto('MQTT'), 4, 2, 0, 60, ...texto('glab' + Math.random().toString(36).slice(2, 14))]));
      ws.onmessage = recebe;
      ws.onclose = ws.onerror = cai;
      bate = setInterval(() => { if (Date.now() - vivo > 25000) cai(); else if (pronto) manda(pacote(0xC0, [])); }, 10000);
    }
    abre();
    return {
      envia: (s, semGuardar, ramo) => { if (pronto) manda(pacote(semGuardar ? 0x30 : 0x31, [...texto(topico + (ramo ? '/' + ramo : '')), ...enc.encode(s)])); },
      confere: () => { if (fim) return; if (!ws || Date.now() - vivo > 12000) { espera = 1000; cai(); clearTimeout(religa); abre(); } },
      fecha: () => { fim = true; cai(); clearTimeout(religa); },
    };
  }

  const inteiro = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
  function limpa(e, codigo) { // devolve só o que é esperado, ou null
    if (!e || typeof e !== 'object' || e.codigo !== codigo || !Number.isFinite(e.v) || typeof e.por !== 'string') return null;
    if (e.v < Date.now() - VALIDADE || e.v > Date.now() + VALIDADE) return null;
    const p = limpaPartida(e);
    return p && Object.assign({ codigo, v: e.v, por: e.por.slice(0, 12) }, p);
  }
  function limpaPartida(e) { // a parte que vale também para a versão online
    if (!['espera', 'jogo'].includes(e.fase) || !CONFIG.modos.some(m => m.id === e.modo) || !CONFIG.niveis.some(n => n.id === e.nivel) || !/^[a-z0-9]{1,16}$/.test(e.semente)) return null;
    if (!inteiro(e.meta, 1, 99) || !inteiro(e.tempo, 0, 60) || !inteiro(e.rodada, 1, 9999) || !Number.isFinite(e.inicio)) return null;
    if (!e.vitorias || !inteiro(e.vitorias.a, 0, 9999) || !inteiro(e.vitorias.b, 0, 9999) || !Array.isArray(e.jogadas) || e.jogadas.length > 400) return null;
    const jogadas = [];
    for (const j of e.jogadas) {
      if (!j) return null;
      if (j.t === 'abre' && inteiro(j.i, 0, 24)) jogadas.push({ t: 'abre', i: j.i });
      else if (j.t === 'passa' || j.t === 'leva') jogadas.push({ t: j.t });
      else if (j.t === 'dica' && typeof j.texto === 'string' && inteiro(j.n, 1, 9)) jogadas.push({ t: 'dica', texto: j.texto.slice(0, 24), n: j.n });
      else return null;
    }
    return { fase: e.fase, modo: e.modo, nivel: e.nivel, meta: e.meta, semente: e.semente, tempo: e.tempo, rodada: e.rodada, inicio: e.inicio, vitorias: { a: e.vitorias.a, b: e.vitorias.b }, jogadas };
  }
  const maisNovo = (a, b) => !b || a.v > b.v || (a.v === b.v && a.por > b.por);
  const nova = codigo => ({ codigo, v: 0, por: eu, fase: 'espera', modo: 'duelo', nivel: 'dificil', meta: CONFIG.metaPadrao, semente: 'x', tempo: 0, rodada: 1, inicio: 0, vitorias: { a: 0, b: 0 }, jogadas: [] });

  // aviso.estado(e): chegou partida mais nova · aviso.conexao(bool) · aviso.vazia(): conectou e não há sala com esse código
  function entra(codigo, guardado, aviso) {
    let atual = limpa(guardado, codigo), fechada = false, ligado = false, avisou = false;
    const con = CONFIG.servidores.map(url => {
      const c = { visto: null, desde: 0 };
      c.liga = liga(url, CONFIG.topico + codigo, {
        pronto: sim => {
          c.desde = sim ? Date.now() : 0; c.visto = null;
          if (sim) { c.liga.envia(OLA, true); for (const ms of [1500, 4000]) setTimeout(() => { if (!atual && !fechada) c.liga.envia(OLA, true); }, ms); } // alguns serviços perdem o primeiro
          const agora = con.some(x => x.desde);
          if (agora !== ligado) { ligado = agora; aviso.conexao(ligado); }
        },
        chegou: txt => {
          if (fechada) return;
          if (txt === OLA) { if (atual && Date.now() - c.desde > 1500) c.visto = null; return; } // a cura abaixo responde
          let e = null;
          try { e = limpa(JSON.parse(txt), codigo); } catch (x) { /* mensagem inválida */ }
          if (!e) return;
          c.visto = e;
          if (maisNovo(e, atual)) { atual = e; aviso.estado(e); }
        },
      });
      return c;
    });
    // Reenvia a partida ao serviço que ficou para trás (caiu, reiniciou ou perdeu a mensagem).
    const cura = setInterval(() => {
      for (const c of con) if (atual && c.desde && Date.now() - c.desde > 1500 && maisNovo(atual, c.visto)) c.liga.envia(JSON.stringify(atual));
      if (!atual && !avisou && con.some(c => c.desde && Date.now() - c.desde > 4000)) { avisou = true; aviso.vazia(); }
    }, 1000);
    const acorda = () => { if (!document.hidden) for (const c of con) c.liga.confere(); };
    document.addEventListener('visibilitychange', acorda);
    addEventListener('online', acorda);
    return {
      publica(muda) {
        atual = Object.assign(nova(codigo), atual, muda);
        atual.v = Math.max(Date.now(), atual.v + 1); atual.por = eu;
        for (const c of con) c.liga.envia(JSON.stringify(atual));
        return atual;
      },
      fecha() {
        fechada = true; clearInterval(cura);
        document.removeEventListener('visibilitychange', acorda); removeEventListener('online', acorda);
        for (const c of con) c.liga.fecha();
      },
    };
  }
  return { entra, limpa, limpaPartida, liga };
})();
