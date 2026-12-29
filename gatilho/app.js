// Telas do Gatilho. O endereço diz onde a pessoa está:
//   #  início · #presencial  modos · #duelo, #tiroteio, #texas  papel · #entrar  digita um código
//   #online e #online-CODIGO  a versão online (telas-online.js)
//   #tv e #xerife  abrem uma sala nova · #tv-CODE  assiste · #xerife-CODE  comanda
// Escrito sem recursos novos do JavaScript (?. ?? replaceChildren), para abrir no navegador de TVs antigas.
{
const $ = id => document.getElementById(id);
const E = CONFIG.equipes;
const GUARDA = 'glab-gatilho';
const SVG = 'http://www.w3.org/2000/svg';

let online = false; // na versão online, quem guarda a sala é telas-online.js
let sala = null, est = null, papel = '', codigo = '', conectado = false, vazia = false, nova = false;
let sel = null, chaveVisivel = true, abertasAntes = null, trava = null, foco = '';
const escolha = { modo: 'duelo', nivel: 'dificil', meta: CONFIG.metaPadrao, tempo: 0 };

const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const troca = (pai, filhos) => { pai.textContent = ''; for (const f of filhos) pai.appendChild(f); };
const icone = id => { const s = document.createElementNS(SVG, 'svg'), u = document.createElementNS(SVG, 'use'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + id); s.appendChild(u); return s; };
const botao = (txt, cls, fn) => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; };
const botaoIcone = (id, rotulo, fn) => { const b = botao(null, 'ic botao', fn); b.appendChild(icone(id)); b.setAttribute('aria-label', rotulo); return b; };
const guarda = () => { try { localStorage.setItem(GUARDA, JSON.stringify(est)); } catch (e) { /* sem armazenamento */ } };
const guardado = () => { try { return JSON.parse(localStorage.getItem(GUARDA)); } catch (e) { return null; } };
const base = () => location.href.split('#')[0];
const modo = id => CONFIG.modos.filter(m => m.id === id)[0];
const nTiros = n => n === 1 ? '1 tiro' : `${n} tiros`;
const aleatorio = () => Math.random().toString(36).slice(2, 10) || 'a';

/* ===== endereço e sala ===== */
function rota() {
  const h = location.hash.slice(1);
  let m;
  if (h === 'tv' || h === 'xerife') return location.replace(`#${h}-${novoCodigo()}`);
  if ((m = /^online-([a-z]{6})$/i.exec(h)) && Regras.valido(m[1].toUpperCase(), 6)) { sai(); online = true; return remota.entra(m[1].toUpperCase()); }
  if ((m = /^(tv|xerife)-([a-z]{4})$/i.exec(h)) && Regras.valido(m[2].toUpperCase())) return entra(m[1].toLowerCase(), m[2].toUpperCase());
  sai();
  if (h === 'online') return remota.inicio();
  if (modo(h)) {
    escolha.modo = h;
    $('pp-nome').textContent = modo(h).nome; $('pp-texto').textContent = modo(h).texto;
    mostra('t-papel');
  } else mostra(h === 'presencial' ? 't-modos' : h === 'entrar' ? 't-codigo' : 't-inicio');
  const f = innerWidth > 900 && document.querySelector('.tela:not([hidden]) [data-foco]');
  if (f) f.focus(); // controle remoto
}
function novoCodigo() { const c = Regras.novoCodigo(); nova = c; return c; }
function sai() {
  if (sala) sala.fecha();
  if (online) remota.fecha();
  online = false;
  sala = null; est = null; papel = ''; codigo = ''; sel = null; abertasAntes = null; conectado = false; vazia = false;
  $('rede').hidden = true;
}
function entra(p, c) {
  sai();
  papel = p; codigo = c; chaveVisivel = true;
  const g = nova === c ? null : Sala.limpa(guardado(), c);
  est = g;
  const desde = Date.now();
  sala = Sala.entra(c, g, {
    estado: e => { est = e; vazia = false; guarda(); desenha(); },
    conexao: sim => { conectado = sim; rede(); desenha(); },
    vazia: () => { vazia = true; desenha(); },
  });
  setTimeout(() => { if (Date.now() - desde > 5000) rede(); }, 6000);
  if (nova === c) publica({ fase: 'espera', modo: escolha.modo });
  nova = false;
  desenha();
}
let caiu = 0;
function rede() {
  if (conectado) { caiu = 0; $('rede').hidden = true; return; }
  if (!caiu) caiu = Date.now();
  // um tropeço curto não precisa de aviso
  setTimeout(() => { $('rede').hidden = !((sala && est || online) && !conectado); }, 3000);
}
function publica(muda) { if (online) return remota.publica(muda); est = sala.publica(muda); guarda(); desenha(); }

function mostra(id) {
  for (const t of document.querySelectorAll('.tela')) t.hidden = t.id !== id;
  if (foco !== id) { foco = id; scrollTo(0, 0); }
  acorda();
}
async function acorda() { // tela sempre acesa durante a partida, quando o navegador deixa
  try {
    if ((sala || online) && !trava && navigator.wakeLock) { trava = await navigator.wakeLock.request('screen'); trava.addEventListener('release', () => { trava = null; }); }
    else if (!sala && !online && trava) await trava.release();
  } catch (e) { /* sem suporte */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) acorda(); });

/* ===== telas da sala ===== */
function desenha() {
  if (!sala) return;
  if (!est) {
    $('a-tit').textContent = vazia ? `Não achei a sala ${codigo}` : `Procurando a sala ${codigo}`;
    $('a-txt').textContent = vazia ? 'Confira as 4 letras com quem abriu a sala.' : conectado ? 'Só um instante.' : 'Conectando. Se demorar, veja se este aparelho está com internet.';
    $('a-ir').hidden = !vazia;
    $('a-ir').href = '#entrar'; $('a-ir').textContent = 'Digitar de novo';
    return mostra('t-aviso');
  }
  if (est.fase === 'jogo') { mostra('t-jogo'); return desenhaJogo(); }
  sel = null; abertasAntes = null;
  if (papel === 'tv') {
    if ($('e-cod').textContent !== codigo) {
      $('e-cod').textContent = codigo;
      const q = qrcode(0, 'M'); q.addData(base() + '#xerife-' + codigo); q.make();
      $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      const r = $('qr').querySelector('rect'), d = $('qr').querySelector('path');
      if (r) r.setAttribute('fill', '#f3d9a4');
      if (d) d.setAttribute('fill', '#2b120c');
    }
    $('e-txt').textContent = 'Cada Xerife aponta a câmera do celular para o quadrado, ou digita este código. O tabuleiro aparece aqui quando um deles começar.';
    $('e-modo').textContent = `${modo(est.modo).nome}, código da sala`;
    return mostra('t-espera');
  }
  $('p-cod').textContent = codigo;
  if (preparada !== est.v) { preparada = est.v; escolha.modo = est.modo; }
  opcoes();
  mostra('t-preparo');
}
let preparada = 0; // para o modo escolhido na TV já vir marcado
function opcoes() {
  const seg = (id, campo, lista) => troca($(id), lista.map(o => {
    const b = botao(o[1], '', () => { escolha[campo] = o[0]; opcoes(); });
    b.setAttribute('aria-pressed', escolha[campo] === o[0]);
    return b;
  }));
  seg('s-modo', 'modo', CONFIG.modos.map(m => [m.id, m.nome]));
  seg('s-nivel', 'nivel', CONFIG.niveis.map(n => [n.id, n.nome]));
  seg('s-meta', 'meta', CONFIG.metas.map(n => [n, n]));
  seg('s-tempo', 'tempo', CONFIG.tempos.map(t => [t, t ? t + ' min' : 'Livre']));
  $('fs-meta').hidden = escolha.modo !== 'tiroteio';
}
$('comecar').onclick = () => publica({ fase: 'jogo', modo: escolha.modo, nivel: escolha.nivel, meta: escolha.meta, tempo: escolha.tempo, semente: aleatorio(), rodada: 1, jogadas: [], vitorias: { a: 0, b: 0 }, inicio: Date.now() });
let papelDoCodigo = 'xerife';
for (const b of document.querySelectorAll('[data-papel]')) b.onclick = () => { papelDoCodigo = b.dataset.papel; };
$('f-codigo').onsubmit = ev => {
  ev.preventDefault();
  const i = $('cod'), c = Regras.arruma(i.value), ok = Regras.valido(c);
  $('cod-erro').textContent = ok ? '' : 'Esse código não existe. Confira as 4 letras.';
  if (ok) { i.value = ''; i.blur(); location.hash = `${papelDoCodigo}-${c}`; }
  papelDoCodigo = 'xerife';
};

/* ===== jogo ===== */
function joga(j) {
  if (online && !remota.ligado()) return; // sem internet a jogada se perderia
  const antes = Regras.partida(est, est.jogadas), jogadas = est.jogadas.concat(j), depois = Regras.partida(est, jogadas);
  sel = null;
  publica(j.t !== 'abre' || depois.trocas !== antes.trocas ? { jogadas, inicio: Date.now() } : { jogadas });
}
function carta(palavra, cor, tag) {
  const b = el(tag, 'p' + (cor ? ' ' + cor : ''));
  if (tag === 'button') b.type = 'button';
  if (cor && cor !== 'n') b.appendChild(icone('i-' + cor));
  b.appendChild(el('span', '', palavra[0].toUpperCase() + palavra.slice(1)));
  const dono = { a: E.a.nome, b: E.b.nome, n: 'morador', x: 'dinamite' }[cor];
  if (dono) b.setAttribute('aria-label', `${palavra}, ${dono}`);
  return b;
}
function desenhaJogo() {
  const xerife = papel === 'xerife', s = Regras.partida(est, est.jogadas), fim = s.vencedor, tiroteio = est.modo === 'tiroteio';
  // na sala presencial o Xerife comanda tudo; na online cada um tem a sua parte
  const pode = online ? remota.pode(s) : { dica: xerife, tiro: xerife, passa: xerife, segue: xerife };
  const revela = fim || s.fimVolta, livre = pode.tiro && !revela;
  if (sel !== null && (!livre || !s.dica || s.cartas[sel].aberta)) sel = null;
  $('t-jogo').className = 'tela ' + papel + (online ? ' online' : '');
  $('j-cod').textContent = codigo;
  $('j-rod').textContent = `${modo(est.modo).nome}, ${est.modo === 'duelo' ? 'partida ' + est.rodada : 'rodada ' + s.volta}`;
  $('j-conv').style.visibility = xerife || online ? '' : 'hidden';
  $('j-conv').setAttribute('aria-label', online ? 'Jogadores e sala' : 'Chamar a TV e o outro Xerife');
  $('j-conv').firstElementChild.firstElementChild.setAttribute('href', online ? '#i-jogadores' : '#i-convidar');
  troca($('placar'), ['a', 'b'].map(e => {
    const v = est.vitorias[e] + (fim === e ? 1 : 0), n = el('span', '', E[e].nome);
    const d = el('div', `eq ${e}` + ((fim || (s.fimVolta ? '' : s.vez)) === e ? ' vezdela' : ''));
    n.appendChild(el('small', '', tiroteio ? `de ${est.meta} acertos` : s.faltam[e] === 1 ? 'falta' : 'faltam'));
    if (v) n.appendChild(el('small', '', v === 1 ? '1 vitória' : `${v} vitórias`));
    if (s.banco[e] && !fim && !(s.dica && s.vez === e)) n.appendChild(el('small', '', `guardou ${nTiros(s.banco[e])}`));
    d.appendChild(el('strong', '', tiroteio ? s.pontos[e] : s.faltam[e])); d.appendChild(n); d.appendChild(icone('i-' + e));
    return d;
  }));
  const vez = [], placar = `${Math.max(s.pontos.a, s.pontos.b)} a ${Math.min(s.pontos.a, s.pontos.b)}`;
  if (fim) { vez.push(el('b', '', `${E[fim].as} venceram`)); vez.push(el('span', '', { dinamite: 'O outro bando acertou a dinamite.', palavras: 'Acharam todas as palavras.', meta: `Chegaram à meta: ${placar}.` }[s.motivo])); }
  else if (s.fimVolta) { vez.push(el('b', '', 'Fim da rodada')); vez.push(el('span', '', Math.max(s.pontos.a, s.pontos.b) >= est.meta ? 'Empate na meta: mais uma rodada.' : 'As palavras de cada bando vão mudar.')); }
  else {
    if (s.dica) {
      vez.push(el('b', '', s.dica.texto ? `${s.dica.texto}, ${s.dica.n}` : s.dica.n));
      const t = el('span', '', nTiros(s.tiros) + ' '), balas = el('span', 'balas');
      for (let i = 0; i < Math.min(s.tiros, 8); i++) balas.appendChild(icone('i-bala'));
      t.appendChild(balas); vez.push(t);
      if (online) vez.push(el('span', '', remota.textoVez(s)));
    } else if (online) vez.push(el('span', '', remota.textoVez(s)));
    else vez.push(el('span', '', `Vez ${E[s.vez].da}. ${xerife ? 'Dê a dica.' : 'O Xerife vai dar a dica.'}`));
    if (est.tempo) { const c = el('time'); c.id = 'cron'; vez.push(c); }
  }
  troca($('vez'), vez);
  const chave = `${est.semente}/${est.rodada}/${s.mesa}`, abertas = s.ordem.filter(i => s.cartas[i].aberta);
  const novas = abertasAntes && abertasAntes.chave === chave ? abertas.filter(i => !abertasAntes.lista.includes(i)) : [];
  const mexeu = abertasAntes && abertasAntes.chave === chave && abertasAntes.ordem !== s.ordem.join();
  abertasAntes = { chave, lista: abertas, ordem: s.ordem.join() };
  const verChave = xerife && chaveVisivel;
  troca($('grade'), s.ordem.map((i, lugar) => {
    const c = s.cartas[i], marca = livre && s.dica && !c.aberta;
    const mostraDono = c.aberta || fim || verChave || (s.fimVolta && c.dono !== 'n');
    const b = carta(c.palavra, mostraDono ? c.dono : '', marca ? 'button' : 'div');
    if (revela && !c.aberta && mostraDono) b.classList.add('fora');
    if (c.aberta && verChave && !revela) b.classList.add('saiu');
    if (novas.includes(i)) b.classList.add('nova');
    else if (mexeu && !c.aberta) b.classList.add('mexeu');
    if (sel === i) b.classList.add('sel');
    if (marca) { b.setAttribute('aria-pressed', sel === i); b.onclick = () => { sel = sel === i ? null : i; desenhaJogo(); $('grade').children[lugar].focus(); }; }
    return b;
  }));
  if (xerife || online) desenhaAcoes(s, fim, tiroteio, pode);
  ajusta(); tique();
}
function desenhaAcoes(s, fim, tiroteio, pode) {
  const espera = txt => el('p', 'espera', txt), desfaz = botaoIcone('i-desfazer', 'Desfazer a última jogada', () => { sel = null; publica({ jogadas: est.jogadas.slice(0, -1), inicio: Date.now() }); });
  desfaz.disabled = !est.jogadas.length;
  const olho = botaoIcone('i-chave', chaveVisivel ? 'Esconder o segredo' : 'Mostrar o segredo', () => { chaveVisivel = !chaveVisivel; desenhaJogo(); });
  const dica = () => { $('dica').value = s.dica ? s.dica.texto : ''; $('dn').hidden = tiroteio; $('dt').hidden = !tiroteio; $('d-dica').showModal(); };
  let a;
  if (online && (fim || s.fimVolta) && !pode.segue) a = [espera(fim ? 'O Xerife ou o Capitão chama a próxima partida.' : 'O Xerife ou o Capitão chama a próxima rodada.')];
  else if (fim) a = [desfaz, botao('Próxima partida', 'cheio', () => {
    if (!online || remota.ligado()) publica(remota.seguinte(est, fim));
  })];
  else if (s.fimVolta) a = [desfaz, botao('Próxima rodada', 'cheio', () => joga({ t: 'leva' }))];
  else if (sel !== null) a = [botao('Cancelar', 'botao', () => { sel = null; desenhaJogo(); }), botao(`Marcar “${s.cartas[sel].palavra}”`, 'cheio', () => joga({ t: 'abre', i: sel }))];
  else {
    a = online ? papel === 'xerife' ? [olho] : [] : [desfaz, olho];
    if (pode.dica && !s.usados) a.push(botao(s.dica ? 'Trocar dica' : 'Dar a dica', s.dica ? 'botao' : 'cheio', dica));
    if (pode.passa) a.push(botao(s.dica && !tiroteio && s.tiros ? `Passar e guardar ${s.tiros}` : 'Passar a vez', 'botao', () => joga({ t: 'passa' })));
  }
  if (online) { // desfazer fica com quem comanda a sala, no painel dos jogadores
    a = a.filter(x => x !== desfaz);
    if (!a.some(x => x !== olho)) a.push(espera(pode.tiro ? 'Toque na palavra para mirar.' : papel === 'pistoleiro' ? 'Combine o tiro com o bando na conversa.' : 'Aguarde a sua vez.'));
    else if (pode.tiro && sel === null) a.unshift(espera('Toque na palavra para mirar.'));
  }
  troca($('acoes'), a);
}
function ajusta() { // tamanho da letra pela carta e pelo tamanho da palavra
  const g = $('grade'); if (!g.firstChild || $('t-jogo').hidden) return;
  const w = g.firstChild.clientWidth, h = g.firstChild.clientHeight;
  for (const c of g.children) {
    const s = c.lastChild, n = Math.max(5, s.textContent.length);
    s.style.fontSize = Math.max(9, Math.min(w * 1.58 / n, w * .25, h * .42, 72)).toFixed(1) + 'px';
  }
}
addEventListener('resize', ajusta);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajusta);
function tique() {
  const c = $('cron'); if (!c || !est) return;
  const f = Math.min(est.tempo * 60, Math.max(0, Math.ceil(est.tempo * 60 - (Date.now() - est.inicio) / 1000)));
  const txt = f ? `${Math.floor(f / 60)}:${String(f % 60).padStart(2, '0')}` : 'Tempo esgotado';
  if (c.textContent !== txt) c.textContent = txt;
  c.classList.toggle('fim', !f);
}
setInterval(tique, 500);

troca($('nums'), [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => botao(n, '', () => {
  $('d-dica').close(); joga({ t: 'dica', texto: $('dica').value.trim(), n });
})));
$('f-dica').onsubmit = ev => {
  ev.preventDefault();
  if ($('dt').hidden) return $('dica').blur(); // no duelo falta escolher o número
  $('d-dica').close(); joga({ t: 'dica', texto: $('dica').value.trim(), n: 2 });
};

/* ===== convite e janelas ===== */
function convida() {
  if (online) return remota.painel();
  $('c-cod').textContent = codigo;
  $('c-url').textContent = base().replace(/^https?:\/\//, '').replace(/(index\.html|\/)$/, '');
  $('c-msg').textContent = '';
  $('terminar').hidden = est.fase !== 'jogo';
  $('d-convite').showModal();
}
async function manda(p) {
  const url = `${base()}#${p}-${codigo}`, text = p === 'tv' ? 'Assista à partida no Gatilho' : 'Entre como Xerife no Gatilho';
  try {
    if (navigator.share) return await navigator.share({ title: 'Gatilho', text, url });
    await navigator.clipboard.writeText(url);
    $('c-msg').textContent = 'Link copiado.';
  } catch (e) { if (e.name !== 'AbortError') $('c-msg').textContent = url; }
}
$('terminar').onclick = () => { $('d-convite').close(); sel = null; publica({ fase: 'espera', jogadas: [] }); };
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.abre) $(b.dataset.abre).showModal();
  if ('convidar' in b.dataset) convida();
  if (b.dataset.link) manda(b.dataset.link);
  if ('fecha' in b.dataset) b.closest('dialog').close();
});
for (const m of CONFIG.modos) {
  const a = el('a', 'placa'), t = el('span');
  a.href = '#' + m.id; t.appendChild(el('b', '', m.nome)); t.appendChild(document.createTextNode(m.texto)); a.appendChild(t);
  if (!$('modos').firstChild) a.setAttribute('data-foco', '');
  $('modos').appendChild(a);
}
const remota = TelasOnline({
  $, el, troca, icone, botao, mostra, base, ajusta,
  rede: sim => { conectado = sim; rede(); },
  jogo: (e, p, c) => { est = e; papel = p; codigo = c; mostra('t-jogo'); desenhaJogo(); },
});
addEventListener('hashchange', rota);
rota();
}
