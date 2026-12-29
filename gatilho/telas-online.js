// Telas da versão online: criar ou achar a sala, ficha do jogador, sala de espera, conversa e painel da partida.
// O tabuleiro é o mesmo do presencial (app.js); aqui se diz só quem pode fazer o quê.
//   #online  criar ou entrar · #online-CODIGO  a sala
const TelasOnline = g => {
  const { $, el, troca, icone, botao, mostra } = g, E = CONFIG.equipes, O = CONFIG.online;
  const GUARDA = 'glab-gatilho-online', EU = 'glab-gatilho-eu';
  let sala = null, codigo = '', conectado = false, vazia = false, criar = '', desenho = '', editando = false, vezEntrar = 0, comecou = 0;
  let ficha = { nome: '', avatar: 0, time: '' }, aba = 'todos', aberta = false, escolhido = null;
  const lido = { todos: 0, bando: 0 };
  const le = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const grava = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } };
  const anterior = () => { const a = le(GUARDA); return a && a.eu && Date.now() - a.hora < Online.VALIDADE ? a : null; };
  const avatar = n => { const s = el('span', 'av'); s.innerHTML = Avatares.svg(n); return s; };
  const nome = id => { const j = sala.ficha(id); return j ? j.nome : ''; };
  const eu = () => sala.ficha(sala.eu);
  const dentro = () => sala.jogadores().some(j => j.id === sala.eu);
  const mando = () => sala.dono() === sala.eu;
  function funcao(id) { const p = sala.papeis(); for (const t of ['a', 'b']) { if (p[t].x === id) return 'xerife'; if (p[t].c === id) return 'capitao'; } return 'pistoleiro'; }
  const os = t => E[t].as[0].toLowerCase() + E[t].as.slice(1); // "os Coiotes"
  const NOMES = { xerife: 'Xerife', capitao: 'Capitão', pistoleiro: 'Pistoleiro' };

  /* ===== entrar e sair ===== */
  function inicio() {
    const a = anterior(), f = a && a.docs && a.docs['j-' + a.eu.id];
    $('o-volta').hidden = !(f && !f.d.saiu);
    if (a) { $('o-volta').href = '#online-' + a.codigo; $('o-volta').textContent = `Voltar para a sala ${a.codigo}`; }
    mostra('t-online');
  }
  $('o-criar').onclick = () => { criar = Regras.novoCodigo(6); location.hash = 'online-' + criar; };
  $('f-online').onsubmit = ev => {
    ev.preventDefault();
    const c = Regras.arruma($('o-cod').value), ok = Regras.valido(c, 6);
    $('o-erro').textContent = ok ? '' : 'Esse código não existe. Confira as 6 letras.';
    if (ok) { $('o-cod').value = ''; $('o-cod').blur(); location.hash = 'online-' + c; }
  };
  async function entra(c) {
    const vez = ++vezEntrar, nova = criar === c; criar = '';
    codigo = c; conectado = false; vazia = false; desenho = ''; editando = false; aba = 'todos'; aberta = false; comecou = Date.now();
    lido.todos = lido.bando = 0;
    aviso(`Procurando a sala ${c}`, 'Só um instante.');
    if (!window.crypto || !crypto.subtle) return aviso('Este navegador não serve', 'A versão online precisa de um navegador mais novo, aberto pelo link oficial do jogo.');
    try {
      let a = anterior(); if (!a || a.codigo !== c) a = null;
      const id = a ? a.eu : await Online.novaIdentidade();
      const s = await Online.entra(c, id, a && a.docs, { mudou, conexao: sim => { conectado = sim; g.rede(sim); mudou(); }, vazia: () => { vazia = true; mudou(); } });
      if (vez !== vezEntrar) return s.fecha();
      sala = s; sala.identidade = id;
      if (nova) sala.publica(Online.novoEstado(id.id));
      ficha = Object.assign({ nome: '', avatar: Math.floor(Math.random() * Avatares.total) }, le(EU), { time: '' });
      if (eu()) ficha = { nome: eu().nome, avatar: eu().avatar, time: eu().time };
      for (const m of sala.mensagens()) lido[m.bando ? 'bando' : 'todos'] = m.h;
      $('f-nome').value = ficha.nome;
      mudou();
    } catch (e) { if (vez === vezEntrar) aviso('Não consegui abrir a sala', 'Feche o jogo e abra de novo.'); }
  }
  function fecha() {
    vezEntrar++;
    if (sala) sala.fecha();
    sala = null; codigo = ''; fechaConversa(); $('conversa').hidden = $('barra').hidden = true; document.body.className = '';
    for (const d of ['d-painel', 'd-jogador', 'd-sair']) if ($(d).open) $(d).close();
  }
  function aviso(tit, txt, ir, rotulo) {
    $('a-tit').textContent = tit; $('a-txt').textContent = txt;
    $('a-ir').hidden = !ir; if (ir) { $('a-ir').href = ir; $('a-ir').textContent = rotulo; }
    mostra('t-aviso');
  }

  /* ===== desenho ===== */
  let marcado = false, salvar = 0;
  function mudou() { if (marcado) return; marcado = true; setTimeout(() => { marcado = false; if (sala) desenha(); }, 0); }
  function desenha() {
    clearTimeout(salvar);
    salvar = setTimeout(() => { if (sala) grava(GUARDA, { codigo, eu: sala.identidade, docs: sala.docs(), hora: Date.now() }); }, 200);
    const e = sala.estado(), todos = sala.jogadores(), estou = dentro();
    document.body.className = estou && e && !editando ? 'com-conversa' + (aberta ? ' falando' : '') + (e.fase === 'jogo' ? ' em-jogo' : '') : '';
    $('conversa').hidden = $('barra').hidden = !document.body.className;
    if (!document.body.className) fechaConversa();
    if (!e) {
      if (vazia) return aviso(`Não achei a sala ${codigo}`, 'Confira as 6 letras com quem criou a sala.', '#online', 'Digitar de novo');
      return aviso(`Procurando a sala ${codigo}`, conectado || Date.now() - comecou < 5000 ? 'Só um instante.' : 'Conectando. Se demorar, veja se este aparelho está com internet.');
    }
    if (sala.fora(sala.eu)) return aviso('Você saiu da sala', 'Quem criou a sala tirou você da lista.', '#online', 'Voltar');
    if (eu() && !eu().saiu && !estou) return aviso('A sala está cheia', `Já são ${O.maximo} jogadores. Se alguém sair, você entra sozinho.`, '#online', 'Voltar');
    if (!estou || editando) return desenhaFicha();
    const resumo = JSON.stringify([e, todos.map(j => [j.id, j.nome, j.avatar, j.time, sala.online(j.id)]), sala.papeis(), sala.dono(), conectado]);
    if (resumo !== desenho) {
      desenho = resumo;
      if (e.fase === 'jogo') g.jogo(e, funcao(sala.eu), codigo);
      else desenhaSala(e);
      if ($('d-painel').open) desenhaPainel();
    } else mostra(e.fase === 'jogo' ? 't-jogo' : 't-sala');
    desenhaConversa();
  }

  /* ----- ficha ----- */
  function desenhaFicha() {
    desenho = '';
    const l = sala.jogadores().filter(j => j.id !== sala.eu), cheia = !dentro() && sala.cheia();
    if (!ficha.time) ficha.time = l.filter(j => j.time === 'a').length > l.filter(j => j.time === 'b').length ? 'b' : 'a';
    $('f-cod').textContent = codigo;
    const usados = l.map(j => j.avatar);
    if (usados.includes(ficha.avatar)) for (let i = 0; i < Avatares.total; i++) if (!usados.includes(i)) { ficha.avatar = i; break; }
    troca($('f-avatares'), [...Array(Avatares.total).keys()].map(i => {
      const b = botao(null, 'av', () => { ficha.avatar = i; desenhaFicha(); });
      b.innerHTML = Avatares.svg(i); b.disabled = usados.includes(i);
      b.setAttribute('aria-pressed', ficha.avatar === i); b.setAttribute('aria-label', Avatares.nome(i));
      return b;
    }));
    const travado = editando && sala.estado().fase === 'jogo';
    troca($('f-times'), ['a', 'b'].map(t => {
      const n = l.filter(j => j.time === t).length, b = botao(null, 'time ' + t, () => { ficha.time = t; desenhaFicha(); });
      b.appendChild(icone('i-' + t)); b.appendChild(el('b', '', E[t].nome)); b.appendChild(el('small', '', n === 1 ? '1 jogador' : n ? `${n} jogadores` : 'ninguém ainda'));
      b.setAttribute('aria-pressed', ficha.time === t); b.disabled = travado;
      return b;
    }));
    $('f-ir').textContent = editando ? 'Salvar' : 'Entrar na sala'; $('f-ir').disabled = cheia;
    if (cheia) $('f-erro').textContent = `A sala está cheia, já são ${O.maximo} jogadores.`;
    mostra('t-ficha');
  }
  $('f-ficha').onsubmit = ev => {
    ev.preventDefault();
    const n = $('f-nome').value.trim().replace(/\s+/g, ' ').slice(0, 14);
    const igual = sala.jogadores().some(j => j.id !== sala.eu && j.nome.toLowerCase() === n.toLowerCase());
    $('f-erro').textContent = !n ? 'Escreva o seu nome.' : igual ? `Já tem ${n} na sala. Escolha outro nome.` : '';
    if (!n || igual) return $('f-nome').focus();
    $('f-nome').blur(); ficha.nome = n; editando = false;
    grava(EU, { nome: n, avatar: ficha.avatar });
    sala.apresenta(ficha);
  };

  /* ----- sala de espera ----- */
  function bandos(e, toca) {
    const p = sala.papeis(), l = sala.jogadores();
    return ['a', 'b'].map(t => {
      const d = el('section', 'bando ' + t), h = el('h2'), ul = el('ul');
      h.appendChild(icone('i-' + t)); h.appendChild(document.createTextNode(E[t].nome)); d.appendChild(h);
      if (e.vitorias[t]) h.appendChild(el('small', '', e.vitorias[t] === 1 ? '1 vitória' : `${e.vitorias[t]} vitórias`));
      for (const j of l.filter(x => x.time === t)) {
        const li = el('li'), b = el(toca ? 'button' : 'div', 'jog'), f = p[t].x === j.id ? 'xerife' : p[t].c === j.id ? 'capitao' : '', tx = el('span', 'quem');
        if (toca) { b.type = 'button'; b.onclick = () => abreJogador(j.id); }
        if (!sala.online(j.id)) b.classList.add('longe');
        b.appendChild(avatar(j.avatar));
        tx.appendChild(el('b', '', j.nome));
        tx.appendChild(el('small', '', [f ? NOMES[f] : 'Pistoleiro', j.id === sala.eu ? 'você' : '', sala.online(j.id) ? '' : 'sem conexão'].filter(Boolean).join(', ')));
        b.appendChild(tx); if (f) b.appendChild(icone('i-' + f));
        li.appendChild(b); ul.appendChild(li);
      }
      if (!ul.firstChild) ul.appendChild(el('li', 'ninguem', 'Ninguém ainda'));
      d.appendChild(ul); return d;
    });
  }
  function falta() { // por que ainda não dá para começar
    const l = sala.jogadores(), m = O.minimoPorBando;
    const t = ['a', 'b'].filter(x => l.filter(j => j.time === x).length < m);
    return t.length === 2 ? `Cada bando precisa de pelo menos ${m} jogadores.` : t.length ? `Falta gente: ${os(t[0])} precisam de pelo menos ${m} jogadores.` : '';
  }
  function desenhaSala(e) {
    const manda = mando(), f = falta(), n = sala.jogadores().length;
    $('l-cod').textContent = codigo;
    $('l-qtd').textContent = `${n} de ${O.maximo} jogadores`;
    troca($('l-bandos'), bandos(e, manda));
    $('l-dica').textContent = manda ? 'Toque em um jogador para escolher o Xerife e o Capitão.' : `${nome(sala.dono()) || 'Quem criou a sala'} escolhe o Xerife, o Capitão e o modo.`;
    $('l-ajustes').hidden = !manda; $('l-resumo').hidden = manda;
    const seg = (id, campo, lista) => troca($(id), lista.map(o => {
      const b = botao(o[1], '', () => { const m = {}; m[campo] = o[0]; sala.publica(m); });
      b.setAttribute('aria-pressed', e[campo] === o[0]);
      return b;
    }));
    seg('l-modo', 'modo', CONFIG.modos.map(m => [m.id, m.nome]));
    seg('l-nivel', 'nivel', CONFIG.niveis.map(x => [x.id, x.nome]));
    seg('l-meta', 'meta', CONFIG.metas.map(x => [x, x]));
    seg('l-tempo', 'tempo', CONFIG.tempos.map(t => [t, t ? t + ' min' : 'Livre']));
    const m = CONFIG.modos.filter(x => x.id === e.modo)[0];
    $('l-fs-meta').hidden = e.modo !== 'tiroteio'; $('l-texto').textContent = m.texto;
    $('l-resumo').textContent = `${m.nome}, palavras ${e.nivel === 'facil' ? 'fáceis' : 'difíceis'}${e.modo === 'tiroteio' ? `, meta de ${e.meta}` : ''}, ${e.tempo ? `${e.tempo} min por vez` : 'sem tempo'}.`;
    $('l-falta').textContent = f || (manda ? '' : `Esperando ${nome(sala.dono()) || 'alguém'} começar.`);
    $('l-comecar').hidden = !manda; $('l-comecar').disabled = !!f || !conectado;
    mostra('t-sala');
  }
  $('l-comecar').onclick = () => { if (!falta()) sala.publica({ fase: 'jogo', papeis: sala.papeis(), jogadas: [], inicio: Date.now() }); };
  $('l-trocar').onclick = () => { const f = eu(); sala.apresenta({ nome: f.nome, avatar: f.avatar, time: f.time === 'a' ? 'b' : 'a' }); };
  function edita() { editando = true; ficha = { nome: eu().nome, avatar: eu().avatar, time: eu().time }; $('f-nome').value = ficha.nome; $('f-erro').textContent = ''; $('d-painel').open && $('d-painel').close(); desenha(); }
  $('l-editar').onclick = edita;
  for (const b of document.querySelectorAll('[data-chamar]')) b.onclick = async () => {
    const url = `${g.base()}#online-${codigo}`, msg = b.parentNode.querySelector('.copiado');
    try {
      if (navigator.share) return await navigator.share({ title: 'Gatilho', text: `Entre na sala ${codigo} do Gatilho`, url });
      await navigator.clipboard.writeText(url); msg.textContent = 'Link copiado.';
    } catch (e) { if (e.name !== 'AbortError') msg.textContent = url; }
  };

  /* ----- jogador: Xerife, Capitão, tirar ----- */
  function abreJogador(id) {
    const j = sala.ficha(id), f = funcao(id); escolhido = id;
    troca($('jg-quem'), [avatar(j.avatar), el('h2', '', j.nome)]);
    $('jg-xerife').hidden = f === 'xerife'; $('jg-capitao').hidden = f === 'capitao';
    $('jg-xerife').textContent = `Tornar Xerife ${E[j.time].da}`; $('jg-capitao').textContent = `Tornar Capitão ${E[j.time].da}`;
    $('jg-aviso').textContent = sala.estado().fase === 'jogo' ? 'A partida está em andamento: um Xerife novo passa a ver o segredo.' : '';
    $('jg-tirar').hidden = id === sala.eu;
    $('d-jogador').showModal();
  }
  function nomeia(qual) {
    const j = sala.ficha(escolhido), p = sala.papeis(), q = p[j.time], outro = qual === 'x' ? 'c' : 'x';
    if (q[outro] === j.id) q[outro] = q[qual];
    q[qual] = j.id;
    $('d-jogador').close(); sala.publica({ papeis: p });
  }
  $('jg-xerife').onclick = () => nomeia('x');
  $('jg-capitao').onclick = () => nomeia('c');
  $('jg-tirar').onclick = () => { $('d-jogador').close(); sala.publica({ fora: sala.estado().fora.concat(escolhido) }); };

  /* ----- painel durante a partida ----- */
  function desenhaPainel() {
    const e = sala.estado(), manda = mando();
    $('pn-cod').textContent = codigo;
    troca($('pn-bandos'), bandos(e, manda));
    $('pn-manda').hidden = !manda || e.fase !== 'jogo';
    $('pn-desfazer').disabled = !e.jogadas.length || !conectado;
    $('pn-sala').disabled = !conectado;
  }
  function painel() { desenhaPainel(); $('pn-msg').textContent = ''; $('d-painel').showModal(); }
  $('pn-desfazer').onclick = () => { $('d-painel').close(); sala.publica({ jogadas: sala.estado().jogadas.slice(0, -1), inicio: Date.now() }); };
  $('pn-sala').onclick = () => {
    const e = sala.estado(), v = Regras.partida(e, e.jogadas).vencedor;
    $('d-painel').close(); sala.publica(Object.assign({ fase: 'espera' }, seguinte(e, v)));
  };
  function seguinte(e, v) { // a partida que vem: conta a vitória e segue com palavras novas
    const vit = { a: e.vitorias.a, b: e.vitorias.b }; if (v) vit[v]++;
    return { rodada: e.rodada + 1, jogadas: [], vitorias: vit, inicio: Date.now() };
  }
  for (const a of document.querySelectorAll('[data-sair]')) a.addEventListener('click', ev => {
    if (!sala || !dentro()) return;
    ev.preventDefault(); ev.stopPropagation();
    if ($('d-painel').open) $('d-painel').close();
    $('d-sair').showModal();
  });
  $('sair-sim').onclick = async () => {
    $('d-sair').close();
    const s = sala; if (!s) return;
    try { await s.sai(); } catch (e) { /* sai do mesmo jeito */ }
    clearTimeout(salvar);
    try { localStorage.removeItem(GUARDA); } catch (e) { /* sem armazenamento */ }
    setTimeout(() => { if (sala === s) location.hash = 'online'; }, 300); // tempo de a despedida sair do aparelho
  };

  /* ===== quem pode o quê na partida ===== */
  function pode(s) {
    const f = eu(), k = funcao(sala.eu), vez = f.time === s.vez;
    return { dica: vez && k === 'xerife', tiro: vez && k === 'capitao', passa: vez && (s.dica ? k === 'capitao' : k === 'xerife'), segue: k !== 'pistoleiro' || mando() };
  }
  function textoVez(s) { // complemento da linha da vez
    const p = sala.papeis()[s.vez], quem = s.dica ? p.c : p.x, meu = quem === sala.eu;
    if (!s.dica) return meu ? 'Sua vez, Xerife: dê a dica.' : `${nome(quem) || 'O Xerife'} vai dar a dica ${E[s.vez].da}.`;
    return meu ? 'Você atira.' : `${nome(quem) || 'O Capitão'} atira.`;
  }

  /* ===== conversa ===== */
  const larga = window.matchMedia('(min-width:1000px)');
  const naTela = () => aberta || larga.matches;
  function abreConversa(q) { aberta = true; if (q) aba = q; desenha(); tamanho(); }
  function fechaConversa() { if (aberta) { aberta = false; $('m-txt').blur(); mudou(); setTimeout(g.ajusta, 0); } }
  function novas(q, l) { return l.filter(m => (m.bando ? 'bando' : 'todos') === q && m.de !== sala.eu && m.h > lido[q]).length; }
  function calado() { // durante a partida o Xerife só lê, nas duas abas, para não dar dica extra
    const e = sala.estado();
    return e.fase === 'jogo' && funcao(sala.eu) === 'xerife' && !Regras.partida(e, e.jogadas).vencedor;
  }
  let ultimaLista = '';
  function desenhaConversa() {
    const l = sala.mensagens(), t = eu().time;
    if (naTela()) for (const m of l) if ((m.bando ? 'bando' : 'todos') === aba) lido[aba] = Math.max(lido[aba], m.h);
    for (const q of ['todos', 'bando']) {
      const b = $('aba-' + q), n = novas(q, l);
      troca(b, [document.createTextNode(q === 'todos' ? 'Todos' : `Só ${E[t].nome}`)]);
      if (n) b.appendChild(el('i', '', n));
      b.setAttribute('aria-selected', aba === q); b.className = q === 'bando' ? t : '';
    }
    const vis = l.filter(m => m.bando === (aba === 'bando')), sig = aba + t + vis.map(m => m.id + nome(m.de)).join();
    if (sig !== ultimaLista) {
      ultimaLista = sig;
      const ul = $('m-lista');
      troca(ul, vis.map(m => {
        const j = sala.ficha(m.de), li = el('li', (m.de === sala.eu ? 'minha ' : '') + j.time), d = el('div');
        d.appendChild(el('b', '', j.nome)); d.appendChild(el('p', '', m.texto));
        li.appendChild(avatar(j.avatar)); li.appendChild(d); return li;
      }));
      if (!vis.length) ul.appendChild(el('li', 'ninguem', aba === 'bando' ? `Só ${os(t)} leem o que for escrito aqui.` : 'Todos da sala leem o que for escrito aqui.'));
      ul.scrollTop = ul.scrollHeight;
    }
    const mudo = calado();
    if (mudo && !$('f-msg').hidden) $('m-txt').blur();
    $('f-msg').hidden = mudo; $('m-mudo').hidden = !mudo;
    $('m-txt').placeholder = aba === 'bando' ? `Só para ${os(t)}` : 'Mensagem para todos';
    $('conversa').className = 'conversa ' + (aba === 'bando' ? t : 'geral');
    const u = l[l.length - 1], n = novas('todos', l) + novas('bando', l), b = $('barra');
    troca(b, [el('span', '', u ? `${nome(u.de)}${u.bando ? ' (só bando)' : ''}: ${u.texto}` : mudo ? 'Ler a conversa' : 'Conversar')]);
    if (n) b.appendChild(el('i', '', n));
    b.setAttribute('aria-label', n ? `Abrir a conversa, ${n} novas` : 'Abrir a conversa');
  }
  $('barra').onclick = () => {
    const l = sala.mensagens(), t = novas('todos', l), b = novas('bando', l);
    abreConversa(b && !t ? 'bando' : t && !b ? 'todos' : b && t ? (l[l.length - 1].bando ? 'bando' : 'todos') : null);
  };
  $('m-fechar').onclick = fechaConversa;
  for (const q of ['todos', 'bando']) $('aba-' + q).onclick = () => { aba = q; desenhaConversa(); };
  $('f-msg').onsubmit = ev => {
    ev.preventDefault();
    const x = $('m-txt').value; if (!x.trim() || calado()) return;
    $('m-txt').value = ''; sala.fala(x, aba === 'bando');
  };
  // O teclado do celular cobre a tela: a conversa e o tabuleiro dividem só o que sobra.
  function tamanho() {
    const v = window.visualViewport, h = v ? v.height : innerHeight;
    document.documentElement.style.setProperty('--alto', h + 'px');
    document.documentElement.classList.toggle('teclado', h < 520 && innerWidth < 700);
    if (aberta) { scrollTo(0, 0); const ul = $('m-lista'); ul.scrollTop = ul.scrollHeight; }
    setTimeout(g.ajusta, 0);
  }
  if (window.visualViewport) visualViewport.addEventListener('resize', tamanho); else addEventListener('resize', tamanho);
  tamanho();

  return { inicio, entra, fecha, painel, pode, textoVez, seguinte, publica: m => sala.publica(m), ligado: () => conectado };
};
