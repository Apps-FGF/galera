// Versão online: sala, jogadores e chat, sem nada de tela.
//
// A sala é um conjunto de documentos, e cada um é guardado e repassado pelos mesmos serviços públicos da versão presencial:
//   e       a partida, os papéis e quem foi removido
//   j-ID    a ficha de um jogador (só ele escreve)
//   c-ID    as últimas mensagens de um jogador (só ele escreve)
// Cada documento tem uma versão (v), que só cresce; vale a maior. Assim ninguém apaga o que o outro escreveu, e
// quem ficou sem internet não atropela a partida quando volta.
//
// Tudo sai do aparelho cifrado com uma chave tirada do código da sala: o serviço público não lê nada.
// As mensagens só do bando levam outra camada, que só abre com a chave particular de cada companheiro.
const Online = (() => {
  const VALIDADE = 12 * 3600e3, SUMIU = 35000, BATIDA = 12000, MENSAGENS = 30, LETRAS = 200;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = b => { const v = new Uint8Array(b); let s = ''; for (let i = 0; i < v.length; i++) s += String.fromCharCode(v[i]); return btoa(s); };
  const de64 = s => { const t = atob(s), v = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) v[i] = t.charCodeAt(i); return v; };
  const hex = b => [...new Uint8Array(b)].map(x => ('0' + x.toString(16)).slice(-2)).join('');
  const chaveAES = b => crypto.subtle.importKey('raw', b, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function fecha(chave, dados) {
    const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, dados));
    const t = new Uint8Array(12 + c.length); t.set(iv); t.set(c, 12);
    return b64(t);
  }
  async function abre(chave, s) { const t = de64(s); return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: t.slice(0, 12) }, chave, t.slice(12))); }

  async function daSala(codigo) { // o endereço e a chave da sala saem do código
    const k = await crypto.subtle.importKey('raw', enc.encode(codigo), 'PBKDF2', false, ['deriveBits']);
    const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('glab-galera/gatilho/online'), iterations: 250000 }, k, 384));
    return { endereco: hex(b.slice(0, 16)), chave: await chaveAES(b.slice(16)) };
  }

  // Quem é o jogador nesta sala. O id sai da chave pública, então ninguém troca a chave de um companheiro sem trocar o id.
  const ECDH = { name: 'ECDH', namedCurve: 'P-256' };
  const idDe = async pub => hex(await crypto.subtle.digest('SHA-256', de64(pub))).slice(0, 16);
  async function novaIdentidade() {
    const par = await crypto.subtle.generateKey(ECDH, true, ['deriveKey']);
    const pub = b64(await crypto.subtle.exportKey('raw', par.publicKey));
    return { id: await idDe(pub), pub, priv: await crypto.subtle.exportKey('jwk', par.privateKey) };
  }

  /* ===== conferência do que chega: os serviços são públicos ===== */
  const ID = /^[0-9a-f]{16}$/, inteiro = (n, a, b) => Number.isInteger(n) && n >= a && n <= b;
  const hora = n => Number.isFinite(n) && n > 0;
  const texto = (s, n) => typeof s === 'string' && s.length <= n;
  const bando = t => t === 'a' || t === 'b';
  function confereEstado(d) {
    const p = Sala.limpaPartida(d);
    if (!p || !ID.test(d.criador) || !hora(d.hora) || !d.papeis || !Array.isArray(d.fora) || d.fora.length > 200 || !d.fora.every(i => ID.test(i))) return null;
    const papeis = {};
    for (const t of ['a', 'b']) {
      const q = d.papeis[t] || {};
      papeis[t] = { x: ID.test(q.x) ? q.x : null, c: ID.test(q.c) ? q.c : null };
    }
    return Object.assign(p, { criador: d.criador, hora: d.hora, papeis, fora: d.fora.slice() });
  }
  async function confereFicha(d, id) {
    if (!d || !texto(d.nome, 14) || !d.nome.trim() || !inteiro(d.avatar, 0, 99) || !bando(d.time) || !hora(d.desde) || !texto(d.pub, 100)) return null;
    if (await idDe(d.pub) !== id) return null;
    return { nome: d.nome, avatar: d.avatar, time: d.time, desde: d.desde, saiu: !!d.saiu, pub: d.pub };
  }
  function confereConversa(d) {
    if (!d || !Array.isArray(d.m) || d.m.length > MENSAGENS) return null;
    const m = [];
    for (const x of d.m) {
      if (!x || !inteiro(x.n, 1, 1e9) || !hora(x.h)) return null;
      if (x.b === undefined) { if (!texto(x.x, LETRAS)) return null; m.push({ n: x.n, h: x.h, x: x.x }); continue; }
      if (!bando(x.b) || !texto(x.x, 1400) || !x.p || typeof x.p !== 'object') return null;
      const p = {};
      for (const i of Object.keys(x.p).slice(0, 16)) if (ID.test(i) && texto(x.p[i], 120)) p[i] = x.p[i];
      m.push({ n: x.n, h: x.h, b: x.b, x: x.x, p });
    }
    return { m };
  }
  async function confere(k, d) {
    if (k === 'e') return confereEstado(d);
    if (/^j-/.test(k) && ID.test(k.slice(2))) return confereFicha(d, k.slice(2));
    if (/^c-/.test(k) && ID.test(k.slice(2))) return confereConversa(d);
    return null;
  }

  /* ===== a sala ===== */
  // aviso.mudou(): algo novo para desenhar · aviso.conexao(bool) · aviso.vazia(): conectou e não há sala com esse código
  async function entra(codigo, eu, guardados, aviso) {
    const { endereco, chave } = await daSala(codigo);
    const minha = await crypto.subtle.importKey('jwk', eu.priv, ECDH, false, ['deriveKey']);
    const docs = {}, vistos = {}, pares = {}, abertas = {};
    let fechada = false, ligado = false, ligadoEm = 0, avisou = false;
    const novo = (a, b) => !b || a.v > b.v || (a.v === b.v && a.por > b.por);
    for (const k of Object.keys(guardados || {})) {
      const g = guardados[k], d = g && await confere(k, g.d).catch(() => null);
      if (d && inteiro(g.v, 1, 1e9) && ID.test(g.por)) docs[k] = { v: g.v, por: g.por, d };
    }
    const cifra = o => fecha(chave, enc.encode(JSON.stringify(o)));
    const pacote = k => cifra({ k, v: docs[k].v, por: docs[k].por, d: docs[k].d });

    const con = CONFIG.servidores.map(url => {
      const c = { visto: {}, prazo: {}, desde: 0 };
      c.liga = Sala.liga(url, CONFIG.online.topico + endereco, {
        pronto: sim => {
          c.desde = sim ? Date.now() : 0; c.visto = {}; c.prazo = {};
          // nem todo serviço guarda, e alguns perdem o que sai logo depois de conectar: por isso o OLÁ se repete
          if (sim) for (const ms of [500, 2500, 6000]) setTimeout(() => sinal('ola', c), ms);
          const agora = con.some(x => x.desde);
          if (agora !== ligado) { ligado = agora; if (ligado) ligadoEm = Date.now(); aviso.conexao(ligado); }
        },
        chegou: txt => { recebe(c, txt).catch(() => { /* mensagem inválida ou de outra versão */ }); },
      }, true);
      return c;
    });
    async function recebe(c, txt) {
      if (fechada || !txt) return;
      const o = JSON.parse(dec.decode(await abre(chave, txt)));
      if (o.k === 'ola' || o.k === 'aqui') {
        if (!ID.test(o.id) || o.id === eu.id) return;
        const antes = online(o.id); vistos[o.id] = Date.now();
        // Cada sinal diz que versões a pessoa tem. O que faltar a ela é reenviado (na cura, abaixo).
        const tem = o.t && typeof o.t === 'object' ? o.t : {};
        for (const k of Object.keys(docs)) if (!(tem[k] >= docs[k].v)) delete c.visto[k];
        if (o.k === 'ola') sinal('aqui', c);
        if (!antes) aviso.mudou();
        return;
      }
      if (!inteiro(o.v, 1, 1e9) || !ID.test(o.por)) return;
      const d = await confere(o.k, o.d);
      if (!d || fechada) return;
      const doc = { v: o.v, por: o.por, d };
      if (novo(doc, c.visto[o.k])) c.visto[o.k] = doc;
      if (novo(doc, docs[o.k])) { docs[o.k] = doc; if (o.k[0] === 'c') await decifra(o.k); aviso.mudou(); }
    }
    async function sinal(k, c) { if (fechada) return; const t = {}; for (const x of Object.keys(docs)) t[x] = docs[x].v; const s = await cifra({ k, id: eu.id, t }); for (const x of c ? [c] : con) if (x.desde) x.liga.envia(s, true, 'sinal'); }
    // Reenvia ao serviço o que ele não tem. O dono manda logo; os outros esperam um pouco, para não falarem todos juntos.
    const cura = setInterval(async () => {
      const agora = Date.now();
      for (const c of con) {
        if (!c.desde || agora - c.desde < 1500) continue;
        for (const k of Object.keys(docs)) {
          if (!novo(docs[k], c.visto[k])) { delete c.prazo[k]; continue; }
          if (!c.prazo[k]) c.prazo[k] = agora + (docs[k].por === eu.id ? 300 : 1500 + Math.random() * 4000);
          else if (agora > c.prazo[k]) { c.prazo[k] = agora + 5000; const p = await pacote(k); if (!fechada) c.liga.envia(p, false, k); }
        }
      }
      if (!docs.e && !avisou && con.some(c => c.desde && agora - c.desde > 7000)) { avisou = true; aviso.vazia(); }
    }, 500);
    const batida = setInterval(() => { sinal('aqui'); aviso.mudou(); }, BATIDA);
    const acorda = () => { if (!document.hidden) for (const c of con) c.liga.confere(); };
    document.addEventListener('visibilitychange', acorda);
    addEventListener('online', acorda);

    async function grava(k, d) {
      docs[k] = { v: (docs[k] ? docs[k].v : 0) + 1, por: eu.id, d };
      aviso.mudou();
      const p = await pacote(k);
      for (const c of con) c.liga.envia(p, false, k);
    }

    /* ----- quem está e o que cada um faz ----- */
    const estado = () => docs.e && Date.now() - docs.e.d.hora < VALIDADE ? docs.e.d : null;
    const ficha = id => docs['j-' + id] ? Object.assign({ id }, docs['j-' + id].d) : null;
    const fora = id => !!estado() && estado().fora.includes(id);
    const ativos = () => Object.keys(docs).filter(k => k[0] === 'j').map(k => ficha(k.slice(2))).filter(j => !j.saiu && !fora(j.id)).sort((a, b) => a.desde - b.desde || (a.id < b.id ? -1 : 1));
    const jogadores = () => ativos().slice(0, CONFIG.online.maximo);
    const online = id => id === eu.id ? ligado : Date.now() - Math.max(vistos[id] || 0, ligadoEm) < SUMIU;
    function papeis() { // o que foi escolhido; se a pessoa saiu ou trocou de bando, entra o próximo da lista
      const e = estado(), r = {};
      for (const t of ['a', 'b']) {
        const l = jogadores().filter(j => j.time === t).map(j => j.id), q = e ? e.papeis[t] : {};
        let x = l.includes(q.x) ? q.x : null, c = l.includes(q.c) && q.c !== x ? q.c : null;
        if (!x) x = l.filter(i => i !== c)[0] || null;
        if (!c) c = l.filter(i => i !== x)[0] || null;
        r[t] = { x, c };
      }
      return r;
    }
    function dono() { // quem manda na sala; se quem criou sumiu, o primeiro que estiver conectado
      const l = jogadores(), e = estado(), c = e && l.filter(j => j.id === e.criador && online(j.id))[0];
      const d = c || l.filter(j => online(j.id))[0];
      return d ? d.id : null;
    }

    /* ----- conversa ----- */
    async function par(pub) {
      if (!pares[pub]) pares[pub] = await crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', de64(pub), ECDH, false, []) }, minha, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
      return pares[pub];
    }
    async function decifra(k) {
      const id = k.slice(2), f = ficha(id);
      if (!f || !docs[k]) return;
      for (const m of docs[k].d.m) {
        const n = id + '/' + m.n;
        if (!m.b || abertas[n] !== undefined || !m.p[eu.id]) continue;
        try { abertas[n] = dec.decode(await abre(await chaveAES(await abre(await par(f.pub), m.p[eu.id])), m.x)).slice(0, LETRAS); } catch (e) { abertas[n] = null; }
      }
    }
    function mensagens() {
      const l = [], eus = ficha(eu.id);
      for (const k of Object.keys(docs)) {
        if (k[0] !== 'c') continue;
        const id = k.slice(2);
        if (!ficha(id)) continue;
        for (const m of docs[k].d.m) {
          if (m.b && (!eus || m.b !== eus.time)) continue;
          const x = m.b ? abertas[id + '/' + m.n] : m.x;
          if (x) l.push({ id: id + '/' + m.n, de: id, h: m.h, bando: !!m.b, texto: x });
          else if (m.b && !abertas.hasOwnProperty(id + '/' + m.n) && m.p[eu.id]) decifra(k).then(aviso.mudou);
        }
      }
      return l.sort((a, b) => a.h - b.h || (a.id < b.id ? -1 : 1));
    }
    let fila = Promise.resolve();
    const fala = (txt, soBando) => (fila = fila.then(() => envia(txt, soBando)).catch(() => {}));
    async function envia(txt, soBando) {
      const x = txt.trim().slice(0, LETRAS), k = 'c-' + eu.id, f = ficha(eu.id);
      if (!x || !f) return;
      const antes = docs[k] ? docs[k].d.m : [], ultima = mensagens().slice(-1)[0];
      const m = { n: antes.length ? antes[antes.length - 1].n + 1 : 1, h: Math.max(Date.now(), ultima ? ultima.h + 1 : 0) };
      if (soBando) {
        const bruta = crypto.getRandomValues(new Uint8Array(32));
        m.b = f.time; m.p = {};
        for (const j of jogadores()) if (j.time === f.time) m.p[j.id] = await fecha(await par(j.pub), bruta);
        m.x = await fecha(await chaveAES(bruta), enc.encode(x));
        abertas[eu.id + '/' + m.n] = x;
      } else m.x = x;
      return grava(k, { m: antes.concat(m).slice(-MENSAGENS) });
    }

    for (const k of Object.keys(docs)) if (k[0] === 'c') await decifra(k);
    return {
      eu: eu.id, estado, ficha, jogadores, papeis, dono, online, fora, mensagens, fala,
      cheia: () => ativos().filter(j => j.id !== eu.id).length >= CONFIG.online.maximo,
      ligado: () => ligado,
      docs: () => docs,
      publica: muda => grava('e', Object.assign({}, estado(), muda, { hora: Date.now() })),
      apresenta(f) { // cria ou muda a minha ficha
        const antes = ficha(eu.id), ult = ativos().reduce((m, j) => Math.max(m, j.desde), 0);
        const desde = antes && !antes.saiu ? antes.desde : Math.max(Date.now(), ult + 1);
        return grava('j-' + eu.id, { nome: f.nome, avatar: f.avatar, time: f.time, desde, saiu: false, pub: eu.pub });
      },
      async sai() {
        const f = ficha(eu.id);
        if (!f || f.saiu) return;
        const ultimo = !ativos().some(j => j.id !== eu.id);
        await grava('j-' + eu.id, Object.assign({}, docs['j-' + eu.id].d, { saiu: true }));
        // o último a sair apaga a sala dos serviços
        if (ultimo) { clearInterval(cura); for (const c of con) for (const k of Object.keys(docs)) c.liga.envia('', false, k); }
      },
      fecha() {
        fechada = true; clearInterval(cura); clearInterval(batida);
        document.removeEventListener('visibilitychange', acorda); removeEventListener('online', acorda);
        for (const c of con) c.liga.fecha();
      },
    };
  }
  const novoEstado = criador => ({ criador, hora: Date.now(), papeis: { a: {}, b: {} }, fora: [], fase: 'espera', modo: 'duelo', nivel: 'dificil', meta: CONFIG.metaPadrao, semente: Math.random().toString(36).slice(2, 10) || 'a', tempo: 0, rodada: 1, inicio: 0, vitorias: { a: 0, b: 0 }, jogadas: [] });
  return { entra, novaIdentidade, novoEstado, VALIDADE };
})();
